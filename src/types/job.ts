import { Location } from './user';

export enum JobStatus {
  OPEN = 'open',
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  DISPUTED = 'disputed',
  CANCELLED = 'cancelled'
}

export interface Bid {
  id: string;
  handymanId: string;
  handymanName: string;
  jobId: string;
  amount: number;
  message: string;
  createdAt: Date;
}

export interface Job {
  id: string;
  clientId: string;
  clientName: string;
  handymanId?: string;
  handymanName?: string;
  title: string;
  description: string;
  location: Location;
  budget: number;
  deadline: Date;
  status: JobStatus;
  bids: Bid[];
  escrowId?: string;
  createdAt: Date;
  completedAt?: Date;
}

export interface CreateJobDTO {
  title: string;
  description: string;
  location: Location;
  budget: number;
  deadline: Date;
}

export interface BidDTO {
  amount: number;
  message: string;
}
