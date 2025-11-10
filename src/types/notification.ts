export enum NotificationType {
  BID_RECEIVED = 'bid_received',
  BID_ACCEPTED = 'bid_accepted',
  ESCROW_LOCKED = 'escrow_locked',
  JOB_COMPLETED = 'job_completed',
  PAYMENT_RELEASED = 'payment_released',
  SUBSCRIPTION_RENEWAL = 'subscription_renewal',
  SUBSCRIPTION_CONFIRMED = 'subscription_confirmed',
  COMPANY_BILLING = 'company_billing',
  DISPUTE_REPORTED = 'dispute_reported'
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedJobId?: string;
  isRead: boolean;
  createdAt: Date;
}
