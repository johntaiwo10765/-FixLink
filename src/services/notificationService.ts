import { Notification, NotificationType } from '../types';
import { StorageService, STORAGE_KEYS } from '../utils/storage';
import { v4 as uuidv4 } from 'uuid';

interface NotificationData {
  jobId?: string;
  jobTitle?: string;
  handymanName?: string;
  amount?: number;
  [key: string]: any;
}

export class NotificationService {
  static getAllNotifications(): Notification[] {
    return StorageService.get<Notification[]>(STORAGE_KEYS.NOTIFICATIONS) || [];
  }

  static getNotificationsByUserId(userId: string): Notification[] {
    const notifications = this.getAllNotifications();
    return notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  static getUnreadCount(userId: string): number {
    const notifications = this.getNotificationsByUserId(userId);
    return notifications.filter((n) => !n.isRead).length;
  }

  static createNotification(
    userId: string,
    type: NotificationType | string,
    data: NotificationData
  ): Notification {
    const { title, message } = this.getNotificationContent(type as NotificationType, data);

    const notification: Notification = {
      id: uuidv4(),
      userId,
      type: type as NotificationType,
      title,
      message,
      relatedJobId: data.jobId,
      isRead: false,
      createdAt: new Date(),
    };

    const notifications = this.getAllNotifications();
    notifications.push(notification);
    StorageService.set(STORAGE_KEYS.NOTIFICATIONS, notifications);

    return notification;
  }

  static markAsRead(notificationId: string): { success: boolean; error?: string } {
    const notifications = this.getAllNotifications();
    const notification = notifications.find((n) => n.id === notificationId);

    if (!notification) {
      return { success: false, error: 'Notification not found.' };
    }

    notification.isRead = true;
    StorageService.set(STORAGE_KEYS.NOTIFICATIONS, notifications);

    return { success: true };
  }

  static markAllAsRead(userId: string): { success: boolean } {
    const notifications = this.getAllNotifications();
    const updated = notifications.map((n) => {
      if (n.userId === userId && !n.isRead) {
        return { ...n, isRead: true };
      }
      return n;
    });

    StorageService.set(STORAGE_KEYS.NOTIFICATIONS, updated);
    return { success: true };
  }

  static deleteNotification(notificationId: string): { success: boolean; error?: string } {
    const notifications = this.getAllNotifications();
    const filtered = notifications.filter((n) => n.id !== notificationId);

    if (filtered.length === notifications.length) {
      return { success: false, error: 'Notification not found.' };
    }

    StorageService.set(STORAGE_KEYS.NOTIFICATIONS, filtered);
    return { success: true };
  }

  private static getNotificationContent(
    type: NotificationType,
    data: NotificationData
  ): { title: string; message: string } {
    switch (type) {
      case NotificationType.BID_RECEIVED:
        return {
          title: 'New Bid Received',
          message: `${data.handymanName} has submitted a bid for "${data.jobTitle}". Review and accept to proceed.`,
        };

      case NotificationType.BID_ACCEPTED:
        return {
          title: 'Bid Accepted!',
          message: `Great news! Your bid for "${data.jobTitle}" has been accepted. The payment is secured in escrow.`,
        };

      case NotificationType.ESCROW_LOCKED:
        return {
          title: 'Payment Secured',
          message: `₦${data.amount?.toLocaleString()} has been safely locked in escrow for "${data.jobTitle}".`,
        };

      case NotificationType.JOB_COMPLETED:
        return {
          title: 'Job Completed',
          message: `${data.handymanName} has marked "${data.jobTitle}" as completed. Please review and confirm to release payment.`,
        };

      case NotificationType.PAYMENT_RELEASED:
        return {
          title: 'Payment Received!',
          message: `Work verified! ₦${data.amount?.toLocaleString()} has been transferred to your wallet for "${data.jobTitle}".`,
        };

      case NotificationType.SUBSCRIPTION_RENEWAL:
        return {
          title: 'Subscription Renewal Due',
          message: 'Your premium subscription will renew in 3 days. Ensure you have sufficient funds in your wallet.',
        };

      case NotificationType.SUBSCRIPTION_CONFIRMED:
        return {
          title: 'Premium Activated!',
          message: `Welcome to Premium! Your ${data.plan} subscription is now active. Enjoy Instant Pay, top search visibility, and verified badge.`,
        };

      case NotificationType.COMPANY_BILLING:
        return {
          title: 'Company Premium Account',
          message: `Your company account has been activated with Premium features. Monthly subscription fees will be billed to ${data.companyName}.`,
        };

      case NotificationType.DISPUTE_REPORTED:
        return {
          title: 'Dispute Reported',
          message: `A dispute has been reported for "${data.jobTitle}". Our team will review and resolve this shortly.`,
        };

      default:
        return {
          title: 'Notification',
          message: 'You have a new notification.',
        };
    }
  }
}
