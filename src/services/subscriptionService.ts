import { Subscription, SubscriptionPlan, SUBSCRIPTION_PRICES } from '../types';
import { StorageService, STORAGE_KEYS } from '../utils/storage';
import { WalletService } from './walletService';
import { UserService } from './userService';
import { NotificationService } from './notificationService';

export class SubscriptionService {
  static getAllSubscriptions(): Subscription[] {
    return StorageService.get<Subscription[]>(STORAGE_KEYS.SUBSCRIPTIONS) || [];
  }

  static getSubscription(userId: string): Subscription | null {
    const subscriptions = this.getAllSubscriptions();
    return subscriptions.find((sub) => sub.userId === userId) || null;
  }

  static createSubscription(
    userId: string,
    plan: SubscriptionPlan | string
  ): { success: boolean; subscription?: Subscription; error?: string } {
    const existingSub = this.getSubscription(userId);
    if (existingSub) {
      return { success: false, error: 'User already has an active subscription.' };
    }

    const planEnum = plan as SubscriptionPlan;
    const amount = SUBSCRIPTION_PRICES[planEnum];

    // Deduct from wallet
    const walletResult = WalletService.withdraw(userId, amount);
    if (!walletResult.success) {
      return { success: false, error: walletResult.error };
    }

    // Calculate end date based on plan
    const startDate = new Date();
    const endDate = new Date(startDate);

    switch (planEnum) {
      case SubscriptionPlan.BIWEEKLY:
        endDate.setDate(endDate.getDate() + 14);
        break;
      case SubscriptionPlan.MONTHLY:
        endDate.setMonth(endDate.getMonth() + 1);
        break;
      case SubscriptionPlan.YEARLY:
        endDate.setFullYear(endDate.getFullYear() + 1);
        break;
      default:
        return { success: false, error: 'Invalid subscription plan.' };
    }

    const subscription: Subscription = {
      userId,
      plan: planEnum,
      startDate,
      endDate,
      autoRenew: true,
      amount,
    };

    const subscriptions = this.getAllSubscriptions();
    subscriptions.push(subscription);
    StorageService.set(STORAGE_KEYS.SUBSCRIPTIONS, subscriptions);

    // Update user to premium
    UserService.updateUser(userId, { isPremium: true, verifiedBadge: true });

    // Send subscription confirmation notification
    NotificationService.createNotification(userId, 'subscription_confirmed', {
      plan: planEnum,
      amount,
    });

    return { success: true, subscription };
  }

  static cancelSubscription(userId: string): { success: boolean; error?: string } {
    const subscriptions = this.getAllSubscriptions();
    const index = subscriptions.findIndex((sub) => sub.userId === userId);

    if (index === -1) {
      return { success: false, error: 'No active subscription found.' };
    }

    subscriptions[index].autoRenew = false;
    StorageService.set(STORAGE_KEYS.SUBSCRIPTIONS, subscriptions);

    return { success: true };
  }

  static checkRenewals(): void {
    const subscriptions = this.getAllSubscriptions();
    const now = new Date();

    subscriptions.forEach((sub) => {
      const daysUntilExpiry = Math.ceil((sub.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      // Notify 3 days before expiry
      if (daysUntilExpiry === 3 && sub.autoRenew) {
        NotificationService.createNotification(sub.userId, 'subscription_renewal', {});
      }

      // Auto-renew if expired and autoRenew is true
      if (daysUntilExpiry <= 0 && sub.autoRenew) {
        this.renewSubscription(sub.userId);
      }
    });
  }

  private static renewSubscription(userId: string): void {
    const subscription = this.getSubscription(userId);
    if (!subscription) return;

    const amount = SUBSCRIPTION_PRICES[subscription.plan];
    const walletResult = WalletService.withdraw(userId, amount);

    if (walletResult.success) {
      // Extend subscription
      const newEndDate = new Date(subscription.endDate);
      switch (subscription.plan) {
        case SubscriptionPlan.BIWEEKLY:
          newEndDate.setDate(newEndDate.getDate() + 14);
          break;
        case SubscriptionPlan.MONTHLY:
          newEndDate.setMonth(newEndDate.getMonth() + 1);
          break;
        case SubscriptionPlan.YEARLY:
          newEndDate.setFullYear(newEndDate.getFullYear() + 1);
          break;
      }

      subscription.endDate = newEndDate;
      const subscriptions = this.getAllSubscriptions();
      const index = subscriptions.findIndex((s) => s.userId === userId);
      if (index !== -1) {
        subscriptions[index] = subscription;
        StorageService.set(STORAGE_KEYS.SUBSCRIPTIONS, subscriptions);
      }
    } else {
      // Failed to renew - downgrade to free
      UserService.updateUser(userId, { isPremium: false, verifiedBadge: false });
    }
  }
}
