import React from 'react';
import { Heart, MessageCircle, UserPlus, Bell } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';

/**
 * Reusable notification row component for Phase 6 alerts.
 */
const NotificationItem = ({ notification }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'LIKE':
        return <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />;
      case 'COMMENT':
        return <MessageCircle className="w-4 h-4 text-brand-500 fill-brand-500" />;
      case 'FOLLOW':
        return <UserPlus className="w-4 h-4 text-emerald-500" />;
      default:
        return <Bell className="w-4 h-4 text-amber-500" />;
    }
  };

  return (
    <div className={`p-4 rounded-2xl border transition-all duration-200 flex items-start gap-3.5 ${
      notification.isRead 
        ? 'bg-white dark:bg-slate-900 border-slate-200/60 dark:border-slate-800/60 opacity-75' 
        : 'bg-brand-500/5 dark:bg-brand-500/10 border-brand-500/20 shadow-sm'
    }`}>
      <div className="relative shrink-0">
        <Avatar src={notification?.user?.avatar} alt={notification?.user?.name || 'User'} size="md" />
        <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800">
          {getIcon(notification.type)}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-800 dark:text-slate-200 leading-normal">
          <span className="font-bold">{notification?.user?.name || 'Someone'}</span>{' '}
          {notification?.text || 'interacted with your content.'}
        </p>
        <span className="text-[10px] font-medium text-slate-400 mt-1 block">
          {notification?.timeAgo || 'Recent'}
        </span>
      </div>

      {!notification.isRead && (
        <span className="w-2.5 h-2.5 rounded-full bg-brand-500 shrink-0 mt-1" />
      )}
    </div>
  );
};

export default NotificationItem;
