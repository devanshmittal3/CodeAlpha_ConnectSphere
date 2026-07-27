import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, Bell, User, ShieldCheck, Sparkles } from 'lucide-react';

/**
 * Responsive left-sidebar navigation menu with active indicator styling.
 */
const Sidebar = () => {
  const navItems = [
    { label: 'Feed', path: '/', icon: Home },
    { label: 'Explore', path: '/explore', icon: Compass },
    { label: 'Notifications', path: '/notifications', icon: Bell, badge: '3' },
    { label: 'Profile', path: '/profile/demo_user', icon: User },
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
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-brand-500 text-white shadow-sm shadow-brand-500/30">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Phase 1 Architecture Info Card */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-lg space-y-3 relative overflow-hidden">
        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-brand-500/10 rounded-full blur-xl pointer-events-none" />
        <div className="flex items-center gap-2 text-brand-400 font-bold text-xs uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          <span>Phase 1 Verified</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Project foundation established. Clean MERN architecture with MongoDB connection pooling and Vite Tailwind UI.
        </p>
        <div className="pt-2 border-t border-slate-700/50 flex items-center justify-between text-[11px] text-slate-400">
          <span>CodeAlpha Internship</span>
          <span className="text-brand-400 font-medium flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Task 2
          </span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
