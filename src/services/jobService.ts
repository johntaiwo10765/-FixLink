import { Job, JobStatus, Bid, CreateJobDTO, BidDTO } from '../types';
import { StorageService, STORAGE_KEYS } from '../utils/storage';
import { EscrowService } from './escrowService';
import { NotificationService } from './notificationService';
import { v4 as uuidv4 } from 'uuid';

export class JobService {
  static getAllJobs(): Job[] {
    return StorageService.get<Job[]>(STORAGE_KEYS.JOBS) || [];
  }

  static getJobById(id: string): Job | null {
    const jobs = this.getAllJobs();
    return jobs.find((job) => job.id === id) || null;
  }

  static getJobsByClientId(clientId: string): Job[] {
    const jobs = this.getAllJobs();
    return jobs.filter((job) => job.clientId === clientId);
  }

  static getJobsByHandymanId(handymanId: string): Job[] {
    const jobs = this.getAllJobs();
    return jobs.filter((job) => job.handymanId === handymanId);
  }

  static getOpenJobs(): Job[] {
    const jobs = this.getAllJobs();
    return jobs.filter((job) => job.status === JobStatus.OPEN);
  }

  static createJob(clientId: string, clientName: string, jobData: CreateJobDTO): { success: boolean; job?: Job; error?: string } {
    const newJob: Job = {
      id: uuidv4(),
      clientId,
      clientName,
      title: jobData.title,
      description: jobData.description,
      location: jobData.location,
      budget: jobData.budget,
      deadline: jobData.deadline,
      status: JobStatus.OPEN,
      bids: [],
      createdAt: new Date(),
    };

    const jobs = this.getAllJobs();
    jobs.push(newJob);
    StorageService.set(STORAGE_KEYS.JOBS, jobs);

    return { success: true, job: newJob };
  }

  static submitBid(jobId: string, handymanId: string, handymanName: string, bidData: BidDTO): { success: boolean; bid?: Bid; error?: string } {
    const job = this.getJobById(jobId);
    if (!job) {
      return { success: false, error: 'Job not found.' };
    }

    if (job.status !== JobStatus.OPEN) {
      return { success: false, error: 'This job is no longer accepting bids.' };
    }

    // Check if handyman already bid
    const existingBid = job.bids.find((bid) => bid.handymanId === handymanId);
    if (existingBid) {
      return { success: false, error: 'You have already submitted a bid for this job.' };
    }

    const newBid: Bid = {
      id: uuidv4(),
      handymanId,
      handymanName,
      jobId,
      amount: bidData.amount,
      message: bidData.message,
      createdAt: new Date(),
    };

    job.bids.push(newBid);
    job.status = JobStatus.PENDING;
    this.updateJob(job);

    // Notify client
    NotificationService.createNotification(job.clientId, 'bid_received', {
      jobId: job.id,
      jobTitle: job.title,
      handymanName,
    });

    return { success: true, bid: newBid };
  }

  static acceptBid(jobId: string, bidId: string): { success: boolean; job?: Job; error?: string } {
    const job = this.getJobById(jobId);
    if (!job) {
      return { success: false, error: 'Job not found.' };
    }

    const bid = job.bids.find((b) => b.id === bidId);
    if (!bid) {
      return { success: false, error: 'Bid not found.' };
    }

    // Lock funds in escrow
    const escrowResult = EscrowService.lockFunds(jobId, job.clientId, bid.handymanId, job.budget);
    if (!escrowResult.success) {
      return { success: false, error: escrowResult.error };
    }

    // Update job
    job.handymanId = bid.handymanId;
    job.handymanName = bid.handymanName;
    job.status = JobStatus.IN_PROGRESS;
    job.escrowId = escrowResult.escrow?.id;
    this.updateJob(job);

    // Notify handyman
    NotificationService.createNotification(bid.handymanId, 'bid_accepted', {
      jobId: job.id,
      jobTitle: job.title,
    });

    // Notify both about escrow lock
    NotificationService.createNotification(job.clientId, 'escrow_locked', {
      jobId: job.id,
      jobTitle: job.title,
      amount: job.budget,
    });

    NotificationService.createNotification(bid.handymanId, 'escrow_locked', {
      jobId: job.id,
      jobTitle: job.title,
      amount: job.budget,
    });

    return { success: true, job };
  }

  static markComplete(jobId: string, handymanId: string): { success: boolean; job?: Job; error?: string } {
    const job = this.getJobById(jobId);
    if (!job) {
      return { success: false, error: 'Job not found.' };
    }

    if (job.handymanId !== handymanId) {
      return { success: false, error: 'You are not assigned to this job.' };
    }

    if (job.status !== JobStatus.IN_PROGRESS) {
      return { success: false, error: 'Job is not in progress.' };
    }

    job.status = JobStatus.COMPLETED;
    job.completedAt = new Date();
    this.updateJob(job);

    // Notify client for verification
    NotificationService.createNotification(job.clientId, 'job_completed', {
      jobId: job.id,
      jobTitle: job.title,
      handymanName: job.handymanName || 'Handyman',
    });

    return { success: true, job };
  }

  static confirmCompletion(jobId: string, clientId: string): { success: boolean; job?: Job; error?: string } {
    const job = this.getJobById(jobId);
    if (!job) {
      return { success: false, error: 'Job not found.' };
    }

    if (job.clientId !== clientId) {
      return { success: false, error: 'You are not the client for this job.' };
    }

    if (job.status !== JobStatus.COMPLETED) {
      return { success: false, error: 'Job has not been marked as completed by handyman.' };
    }

    if (!job.escrowId) {
      return { success: false, error: 'No escrow found for this job.' };
    }

    // Release escrow funds
    const releaseResult = EscrowService.releaseFunds(job.escrowId);
    if (!releaseResult.success) {
      return { success: false, error: releaseResult.error };
    }

    this.updateJob(job);

    // Notify handyman about payment
    if (job.handymanId) {
      NotificationService.createNotification(job.handymanId, 'payment_released', {
        jobId: job.id,
        jobTitle: job.title,
        amount: releaseResult.handymanAmount,
      });
    }

    return { success: true, job };
  }

  static reportDispute(jobId: string, userId: string, reason: string): { success: boolean; error?: string } {
    const job = this.getJobById(jobId);
    if (!job) {
      return { success: false, error: 'Job not found.' };
    }

    if (!job.escrowId) {
      return { success: false, error: 'No escrow found for this job.' };
    }

    // Dispute escrow
    const disputeResult = EscrowService.disputeEscrow(job.escrowId, userId, reason);
    if (!disputeResult.success) {
      return { success: false, error: disputeResult.error };
    }

    job.status = JobStatus.DISPUTED;
    this.updateJob(job);

    // Notify both parties
    NotificationService.createNotification(job.clientId, 'dispute_reported', {
      jobId: job.id,
      jobTitle: job.title,
    });

    if (job.handymanId) {
      NotificationService.createNotification(job.handymanId, 'dispute_reported', {
        jobId: job.id,
        jobTitle: job.title,
      });
    }

    return { success: true };
  }

  private static updateJob(job: Job): void {
    const jobs = this.getAllJobs();
    const index = jobs.findIndex((j) => j.id === job.id);

    if (index !== -1) {
      jobs[index] = job;
      StorageService.set(STORAGE_KEYS.JOBS, jobs);
    }
  }
}
