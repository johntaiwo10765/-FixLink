export enum EscrowStatus {
  LOCKED = 'locked',
  RELEASED = 'released',
  DISPUTED = 'disputed',
  REFUNDED = 'refunded'
}

export interface Escrow {
  id: string;
  jobId: string;
  clientId: string;
  handymanId: string;
  amount: number;
  status: EscrowStatus;
  lockedAt: Date;
  releasedAt?: Date;
  disputeReason?: string;
  disputedBy?: string;
}
