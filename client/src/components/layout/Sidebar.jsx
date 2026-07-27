import React, { useState, useEffect, useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, Bell, User, Activity, Sparkles } from 'lucide-react';
import AuthContext from '../../context/AuthContext.jsx';

const STORAGE_KEY = 'connectsphere_read_notifications';
const DEFAULT_UNREAD_IDS = ['notif-1', 'notif-2', 'notif-3'];

const calculateUnreadNotifications = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return DEFAULT_UNREAD_IDS.length;
    const readIds = JSON.parse(saved);
    return DEFAULT_UNREAD_IDS.filter((id) => !readIds.includes(id)).length;
  } catch (_e) {
    return 0;
  }
};

/**
 * Responsive left-sidebar navigation menu with dynamic profile routing and live unread notification badge.
 */
const Sidebar = () => {
  const { user } = useContext(AuthContext);
  const [unreadCount, setUnreadCount] = useState(() => calculateUnreadNotifications());

  useEffect(() => {
    const handleUpdate = () => {
      setUnreadCount(calculateUnreadNotifications());
    };

    window.addEventListener('connectsphere_notifications_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('connectsphere_notifications_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const navItems = [
    { label: 'Feed', path: '/', icon: Home },
    { label: 'Explore', path: '/explore', icon: Compass },
    {
      label: 'Notifications',
      path: '/notifications',
      icon: Bell,
      badge: unreadCount > 0 ? String(unreadCount) : null,
    },
    { label: 'Profile', path: user?.username ? `/profile/${user.username}` : '/profile/demo_user', icon: User },
  ];

  return (
    <aside className="sticky top-24 space-y-6">
      {/* Primary Navigation Card */}
      <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-brand-500/10 to-transparent text-brand-600 dark:text-brand-400 font-semibold border-l-4 border-brand-500 pl-2.5'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <Icon className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-brand-500 text-white shadow-sm shadow-brand-500/30 animate-fadeIn">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* ConnectSphere Platform Info Card */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-lg space-y-3 relative overflow-hidden">
        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-brand-500/10 rounded-full blur-xl pointer-events-none" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-brand-400 font-bold text-xs uppercase tracking-wider">
            <Activity className="w-4 h-4" />
            <span>ConnectSphere Hub</span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Operational
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Full-stack social platform powered by Node.js, Express, React & MongoDB with real-time feeds, likes, and comments.
        </p>
        <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>MERN Enterprise Platform</span>
          <span className="text-brand-400 font-medium flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> v1.0.0
          </span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
