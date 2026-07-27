import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle2, Sparkles, Trash2 } from 'lucide-react';
import NotificationItem from '../components/notification/NotificationItem.jsx';
import Button from '../components/common/Button.jsx';

const STORAGE_KEY = 'connectsphere_read_notifications';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    type: 'LIKE',
    user: {
      name: 'Sarah Chen',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
    },
    text: 'liked your post about MongoDB feed aggregation performance.',
    timeAgo: '10m ago',
    isRead: false,
  },
  {
    id: 'notif-2',
    type: 'COMMENT',
    user: {
      name: 'Alex Rivera',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    },
    text: 'commented: "The optimism in React 18 updates makes this feel so smooth and responsive!"',
    timeAgo: '45m ago',
    isRead: false,
  },
  {
    id: 'notif-3',
    type: 'FOLLOW',
    user: {
      name: 'MERN Architect',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    },
    text: 'started following your developer profile.',
    timeAgo: '2h ago',
    isRead: false,
  },
  {
    id: 'notif-4',
    type: 'MENTION',
    user: {
      name: 'Tech Insider',
      avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80',
    },
    text: 'mentioned you in Developer Showcase: "ConnectSphere is fully ready for deployment!"',
    timeAgo: '1d ago',
    isRead: true,
  },
];

const Notifications = () => {
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const readIds = JSON.parse(saved);
        return INITIAL_NOTIFICATIONS.map((n) => ({
          ...n,
          isRead: readIds.includes(n.id) ? true : n.isRead,
        }));
      }
    } catch (_e) {
      // fallback
    }
    return INITIAL_NOTIFICATIONS;
  });

  const [activeFilter, setActiveFilter] = useState('All');

  // Save read state to localStorage whenever notifications change
  useEffect(() => {
    try {
      const readIds = notifications.filter((n) => n.isRead).map((n) => n.id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readIds));
      window.dispatchEvent(new Event('connectsphere_notifications_updated'));
    } catch (_e) {
      // ignore write errors
    }
  }, [notifications]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleToggleSingleRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: !n.isRead } : n))
    );
  };

  const handleClearAll = () => {
    setNotifications([]);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_NOTIFICATIONS.map((n) => n.id)));
    } catch (_e) {
      // Storage write error fallback
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Unread') return !n.isRead;
    if (activeFilter === 'Likes') return n.type === 'LIKE';
    if (activeFilter === 'Comments') return n.type === 'COMMENT';
    if (activeFilter === 'Follows') return n.type === 'FOLLOW';
    return true;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-5 rounded-3xl bg-white dark:bg-surface-cardDark border border-slate-200/80 dark:border-surface-borderDark shadow-sm gap-4">
        <div className="flex items-center gap-3 font-extrabold text-lg text-slate-900 dark:text-white">
          <div className="w-10 h-10 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center shadow-sm">
            <Bell className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span>Activity & Notifications</span>
              {unreadCount > 0 ? (
                <span className="px-2.5 py-0.5 rounded-full text-xs bg-brand-500 text-white font-bold animate-pulse">
                  {unreadCount} New
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-xs bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 font-bold border border-emerald-500/20">
                  All Read
                </span>
              )}
            </div>
            <span className="text-xs text-slate-400 font-normal">Real-time alerts across your sphere</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleMarkAllRead}
              className="text-xs font-bold bg-brand-500/10 hover:bg-brand-500/20 text-brand-600 dark:text-brand-400 border border-brand-500/30"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-500" />
              <span>Mark all read</span>
            </Button>
          )}
          {notifications.length > 0 && (
            <button
              onClick={handleClearAll}
              className="p-2 rounded-xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 transition-colors"
              title="Clear all notifications"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {['All', 'Unread', 'Likes', 'Comments', 'Follows'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveFilter(tab)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
              activeFilter === tab
                ? 'bg-brand-500 text-white shadow-sm shadow-brand-500/30'
                : 'bg-white dark:bg-surface-cardDark text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-800/60 hover:border-brand-500'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white dark:bg-surface-cardDark border border-slate-200/80 dark:border-surface-borderDark text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-brand-500/10 text-brand-500 flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">All caught up!</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            No notifications matching '{activeFilter}'. When creators engage with your content, you'll see alerts here!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notif) => (
            <NotificationItem
              key={notif.id}
              notification={notif}
              onToggleRead={handleToggleSingleRead}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
