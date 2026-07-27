import React from 'react';
import { Heart, MessageCircle, UserPlus, Bell, AtSign, Check } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';

/**
 * Reusable notification row component for alerts.
 */
const NotificationItem = ({ notification, onToggleRead }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'LIKE':
        return <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />;
      case 'COMMENT':
        return <MessageCircle className="w-3.5 h-3.5 text-brand-500 fill-brand-500" />;
      case 'FOLLOW':
        return <UserPlus className="w-3.5 h-3.5 text-emerald-500" />;
      case 'MENTION':
        return <AtSign className="w-3.5 h-3.5 text-brand-cyan" />;
      default:
        return <Bell className="w-3.5 h-3.5 text-amber-500" />;
    }
  };

  return (
    <div
      onClick={() => onToggleRead && onToggleRead(notification.id)}
      className={`p-4 rounded-2xl border transition-all duration-200 flex items-start justify-between gap-3.5 cursor-pointer ${
        notification.isRead
          ? 'bg-white dark:bg-surface-cardDark border-slate-200/60 dark:border-surface-borderDark opacity-75 hover:opacity-100'
          : 'bg-brand-500/10 dark:bg-brand-500/15 border-brand-500/30 shadow-sm hover:border-brand-500'
      }`}
    >
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <div className="relative shrink-0">
          <Avatar src={notification?.user?.avatar} alt={notification?.user?.name || 'User'} size="md" />
          <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800">
            {getIcon(notification.type)}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-800 dark:text-slate-100 leading-normal">
            <span className="font-extrabold text-slate-900 dark:text-white">{notification?.user?.name || 'Someone'}</span>{' '}
            {notification?.text || 'interacted with your content.'}
          </p>
          <span className="text-[10px] font-semibold text-slate-400 mt-1 block">
            {notification?.timeAgo || 'Recent'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {!notification.isRead ? (
          <span
            title="Unread - Click to mark read"
            className="w-3 h-3 rounded-full bg-brand-500 animate-pulse shadow-sm shadow-brand-500/50"
          />
        ) : (
          <span title="Read notification" className="text-slate-300 dark:text-slate-600">
            <Check className="w-4 h-4" />
          </span>
        )}
      </div>
    </div>
  );
};

export default NotificationItem;
