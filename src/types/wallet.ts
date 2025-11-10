export enum TransactionType {
  DEPOSIT = 'deposit',
  WITHDRAWAL = 'withdrawal',
  ESCROW_LOCK = 'escrow_lock',
  ESCROW_RELEASE = 'escrow_release',
  SERVICE_FEE = 'service_fee',
  INSTANT_PAY_FEE = 'instant_pay_fee',
  SUBSCRIPTION = 'subscription'
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  description: string;
  relatedJobId?: string;
  createdAt: Date;
}

export interface Wallet {
  userId: string;
  balance: number;
  escrowBalance: number;
  transactions: Transaction[];
}
