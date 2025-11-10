import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle, Filter, Trash2 } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import { NotificationType } from '../types';

export const Notifications: React.FC = () => {
  const { user } = useAuthStore();
  const { notifications, fetchNotifications, markAsRead, markAllAsRead } = useNotificationStore();
  const [filter, setFilter] = useState<NotificationType | 'all'>('all');

  useEffect(() => {
    if (user) {
      fetchNotifications(user.id);
    }
  }, [user, fetchNotifications]);

  const filteredNotifications =
    filter === 'all'
      ? notifications
      : notifications.filter((n) => n.type === filter);

  const getNotificationIcon = (type: NotificationType) => {
    const iconClass = 'w-5 h-5';
    switch (type) {
      case NotificationType.BID_RECEIVED:
      case NotificationType.BID_ACCEPTED:
        return <Bell className={iconClass} />;
      case NotificationType.ESCROW_LOCKED:
      case NotificationType.PAYMENT_RELEASED:
        return <CheckCircle className={iconClass} />;
      default:
        return <Bell className={iconClass} />;
    }
  };

  const getNotificationColor = (type: NotificationType): 'success' | 'warning' | 'error' | 'info' | 'primary' | 'secondary' => {
    switch (type) {
      case NotificationType.PAYMENT_RELEASED:
      case NotificationType.BID_ACCEPTED:
        return 'success';
      case NotificationType.ESCROW_LOCKED:
      case NotificationType.SUBSCRIPTION_RENEWAL:
        return 'warning';
      case NotificationType.DISPUTE_REPORTED:
        return 'error';
      default:
        return 'info';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-heading font-bold text-gray-800 mb-2">
            Notifications
          </h1>
          <p className="text-gray-600">Stay updated with your activity</p>
        </div>
        {notifications.some((n) => !n.isRead) && (
          <Button variant="outline" size="sm" onClick={() => user && markAllAsRead(user.id)}>
            <CheckCircle className="w-4 h-4 mr-2" />
            Mark All as Read
          </Button>
        )}
      </div>

      {/* Filter Tabs */}
      <Card>
        <div className="flex items-center space-x-2 overflow-x-auto pb-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
              filter === 'all'
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter(NotificationType.BID_RECEIVED)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
              filter === NotificationType.BID_RECEIVED
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Bids
          </button>
          <button
            onClick={() => setFilter(NotificationType.ESCROW_LOCKED)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
              filter === NotificationType.ESCROW_LOCKED
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Escrow
          </button>
          <button
            onClick={() => setFilter(NotificationType.PAYMENT_RELEASED)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
              filter === NotificationType.PAYMENT_RELEASED
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Payments
          </button>
          <button
            onClick={() => setFilter(NotificationType.SUBSCRIPTION_CONFIRMED)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
              filter === NotificationType.SUBSCRIPTION_CONFIRMED
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Subscription
          </button>
        </div>
      </Card>

      {/* Notifications List */}
      <div className="space-y-4">
        {filteredNotifications.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">No notifications</p>
              <p className="text-sm text-gray-500">
                {filter === 'all'
                  ? "You're all caught up!"
                  : 'No notifications in this category'}
              </p>
            </div>
          </Card>
        ) : (
          filteredNotifications.map((notification) => (
            <Card
              key={notification.id}
              className={`transition-all hover:shadow-md ${
                !notification.isRead ? 'border-l-4 border-l-primary' : ''
              }`}
            >
              <div className="flex items-start space-x-4">
                <div
                  className={`p-3 rounded-xl ${
                    !notification.isRead ? 'bg-primary bg-opacity-10' : 'bg-gray-100'
                  }`}
                >
                  <div
                    className={
                      !notification.isRead ? 'text-primary' : 'text-gray-500'
                    }
                  >
                    {getNotificationIcon(notification.type)}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 mb-1">
                        {notification.title}
                      </h3>
                      <Badge
                        variant={getNotificationColor(notification.type)}
                        size="sm"
                      >
                        {notification.type.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    {!notification.isRead && (
                      <button
                        onClick={() => markAsRead(notification.id)}
                        className="ml-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Mark as read"
                      >
                        <CheckCircle className="w-5 h-5 text-gray-400 hover:text-accent" />
                      </button>
                    )}
                  </div>

                  <p className="text-gray-600 mb-3">{notification.message}</p>

                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">
                      {new Date(notification.createdAt).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                    {notification.isRead && (
                      <span className="text-xs text-gray-400 flex items-center">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Read
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
