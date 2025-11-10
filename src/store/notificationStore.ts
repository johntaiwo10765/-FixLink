import { create } from 'zustand';
import { Notification } from '../types';
import { NotificationService } from '../services/notificationService';

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;

  // Actions
  fetchNotifications: (userId: string) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: (userId: string) => void;
  deleteNotification: (notificationId: string) => void;
  refreshUnreadCount: (userId: string) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,

  fetchNotifications: (userId: string) => {
    set({ isLoading: true });
    const notifications = NotificationService.getNotificationsByUserId(userId);
    const unreadCount = NotificationService.getUnreadCount(userId);
    set({ notifications, unreadCount, isLoading: false });
  },

  markAsRead: (notificationId: string) => {
    const result = NotificationService.markAsRead(notificationId);
    if (result.success) {
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === notificationId ? { ...n, isRead: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      }));
    }
  },

  markAllAsRead: (userId: string) => {
    const result = NotificationService.markAllAsRead(userId);
    if (result.success) {
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
        unreadCount: 0,
      }));
    }
  },

  deleteNotification: (notificationId: string) => {
    const result = NotificationService.deleteNotification(notificationId);
    if (result.success) {
      set((state) => {
        const notification = state.notifications.find((n) => n.id === notificationId);
        const wasUnread = notification && !notification.isRead;
        
        return {
          notifications: state.notifications.filter((n) => n.id !== notificationId),
          unreadCount: wasUnread ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
        };
      });
    }
  },

  refreshUnreadCount: (userId: string) => {
    const unreadCount = NotificationService.getUnreadCount(userId);
    set({ unreadCount });
  },
}));
