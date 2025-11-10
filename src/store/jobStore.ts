import { create } from 'zustand';
import { Job, CreateJobDTO, BidDTO } from '../types';
import { JobService } from '../services/jobService';

interface JobState {
  jobs: Job[];
  currentJob: Job | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchJobs: () => void;
  fetchJobsByClient: (clientId: string) => void;
  fetchJobsByHandyman: (handymanId: string) => void;
  fetchOpenJobs: () => void;
  createJob: (clientId: string, clientName: string, jobData: CreateJobDTO) => Promise<boolean>;
  submitBid: (jobId: string, handymanId: string, handymanName: string, bidData: BidDTO) => Promise<boolean>;
  acceptBid: (jobId: string, bidId: string) => Promise<boolean>;
  markComplete: (jobId: string, handymanId: string) => Promise<boolean>;
  confirmCompletion: (jobId: string, clientId: string) => Promise<boolean>;
  reportDispute: (jobId: string, userId: string, reason: string) => Promise<boolean>;
  setCurrentJob: (job: Job | null) => void;
  clearError: () => void;
}

export const useJobStore = create<JobState>((set, get) => ({
  jobs: [],
  currentJob: null,
  isLoading: false,
  error: null,

  fetchJobs: () => {
    set({ isLoading: true });
    const jobs = JobService.getAllJobs();
    set({ jobs, isLoading: false });
  },

  fetchJobsByClient: (clientId: string) => {
    set({ isLoading: true });
    const jobs = JobService.getJobsByClientId(clientId);
    set({ jobs, isLoading: false });
  },

  fetchJobsByHandyman: (handymanId: string) => {
    set({ isLoading: true });
    const jobs = JobService.getJobsByHandymanId(handymanId);
    set({ jobs, isLoading: false });
  },

  fetchOpenJobs: () => {
    set({ isLoading: true });
    const jobs = JobService.getOpenJobs();
    set({ jobs, isLoading: false });
  },

  createJob: async (clientId: string, clientName: string, jobData: CreateJobDTO) => {
    set({ isLoading: true, error: null });
    
    const result = JobService.createJob(clientId, clientName, jobData);
    
    if (result.success && result.job) {
      const jobs = JobService.getAllJobs();
      set({ jobs, isLoading: false });
      return true;
    } else {
      set({ error: result.error || 'Failed to create job', isLoading: false });
      return false;
    }
  },

  submitBid: async (jobId: string, handymanId: string, handymanName: string, bidData: BidDTO) => {
    set({ isLoading: true, error: null });
    
    const result = JobService.submitBid(jobId, handymanId, handymanName, bidData);
    
    if (result.success) {
      const jobs = JobService.getAllJobs();
      set({ jobs, isLoading: false });
      return true;
    } else {
      set({ error: result.error || 'Failed to submit bid', isLoading: false });
      return false;
    }
  },

  acceptBid: async (jobId: string, bidId: string) => {
    set({ isLoading: true, error: null });
    
    const result = JobService.acceptBid(jobId, bidId);
    
    if (result.success) {
      const jobs = JobService.getAllJobs();
      set({ jobs, isLoading: false });
      return true;
    } else {
      set({ error: result.error || 'Failed to accept bid', isLoading: false });
      return false;
    }
  },

  markComplete: async (jobId: string, handymanId: string) => {
    set({ isLoading: true, error: null });
    
    const result = JobService.markComplete(jobId, handymanId);
    
    if (result.success) {
      const jobs = JobService.getAllJobs();
      set({ jobs, isLoading: false });
      return true;
    } else {
      set({ error: result.error || 'Failed to mark job complete', isLoading: false });
      return false;
    }
  },

  confirmCompletion: async (jobId: string, clientId: string) => {
    set({ isLoading: true, error: null });
    
    const result = JobService.confirmCompletion(jobId, clientId);
    
    if (result.success) {
      const jobs = JobService.getAllJobs();
      set({ jobs, isLoading: false });
      return true;
    } else {
      set({ error: result.error || 'Failed to confirm completion', isLoading: false });
      return false;
    }
  },

  reportDispute: async (jobId: string, userId: string, reason: string) => {
    set({ isLoading: true, error: null });
    
    const result = JobService.reportDispute(jobId, userId, reason);
    
    if (result.success) {
      const jobs = JobService.getAllJobs();
      set({ jobs, isLoading: false });
      return true;
    } else {
      set({ error: result.error || 'Failed to report dispute', isLoading: false });
      return false;
    }
  },

  setCurrentJob: (job: Job | null) => {
    set({ currentJob: job });
  },

  clearError: () => {
    set({ error: null });
  },
}));
