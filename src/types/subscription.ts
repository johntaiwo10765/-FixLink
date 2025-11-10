export enum SubscriptionPlan {
  FREE = 'free',
  BIWEEKLY = 'biweekly',
  MONTHLY = 'monthly',
  YEARLY = 'yearly'
}

export interface Subscription {
  userId: string;
  plan: SubscriptionPlan;
  startDate: Date;
  endDate: Date;
  autoRenew: boolean;
  amount: number;
}

export const SUBSCRIPTION_PRICES = {
  [SubscriptionPlan.FREE]: 0,
  [SubscriptionPlan.BIWEEKLY]: 2000,
  [SubscriptionPlan.MONTHLY]: 5000,
  [SubscriptionPlan.YEARLY]: 50000,
};
