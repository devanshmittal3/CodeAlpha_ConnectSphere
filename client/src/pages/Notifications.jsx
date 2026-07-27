import React from 'react';
import { Bell, CheckCircle2, SlidersHorizontal } from 'lucide-react';
import NotificationItem from '../components/notification/NotificationItem.jsx';
import Button from '../components/common/Button.jsx';

/**
 * Notifications page view for Phase 6 alert timeline.
 */
const Notifications = () => {
  const mockNotifications = [
    {
      id: 'notif-1',
      type: 'LIKE',
      user: {
        name: 'Sarah Jenkins',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
      },
      text: 'liked your post about ConnectSphere MERN Stack architecture.',
      timeAgo: '15m ago',
      isRead: false,
    },
    {
      id: 'notif-2',
      type: 'COMMENT',
      user: {
        name: 'Alex Rivera',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
      },
      text: 'commented: "The UI design and glassmorphism look absolutely stunning! Great work on Phase 1."',
      timeAgo: '1h ago',
      isRead: false,
    },
    {
      id: 'notif-3',
      type: 'FOLLOW',
      user: {
        name: 'David Chen',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
      },
      text: 'started following your developer account.',
      timeAgo: '1d ago',
      isRead: true,
    },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 shadow-sm">
        <div className="flex items-center gap-2.5 font-bold text-lg text-slate-900 dark:text-white">
          <Bell className="w-5 h-5 text-brand-500" />
          <span>Notifications</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-brand-500 text-white font-bold">2 New</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm">
            <CheckCircle2 className="w-3.5 h-3.5 text-brand-500" />
            <span>Mark all as read</span>
          </Button>
          <button className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {mockNotifications.map((notif) => (
          <NotificationItem key={notif.id} notification={notif} />
        ))}
      </div>
    </div>
  );
};

export default Notifications;
