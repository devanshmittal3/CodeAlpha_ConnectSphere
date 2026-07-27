import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Share2, Bell, Search, Sun, Moon, LogIn, UserPlus, LogOut } from 'lucide-react';
import useTheme from '../../hooks/useTheme.js';
import { THEMES } from '../../config/constants.js';
import AuthContext from '../../context/AuthContext.jsx';

/**
 * Top Navigation Bar reflecting real-time authentication state and user profile actions.
 */
const Navbar = ({ apiStatus }) => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useContext(AuthContext);

  const getStatusColor = () => {
    if (apiStatus.status === 'online') {
      return 'bg-emerald-500 animate-pulse';
    }
    if (apiStatus.status === 'offline') {
      return 'bg-rose-500';
    }
    return 'bg-amber-500 animate-spin';
  };

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to log out of ConnectSphere?')) {
      await logout();
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800/60 transition-colors duration-200">
      <div className="max-w-7xl mx-auto h-full px-4 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-500 to-brand-accent flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform duration-200">
            <Share2 className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-slate-900 via-brand-600 to-brand-accent dark:from-white dark:via-brand-400 dark:to-brand-accent bg-clip-text text-transparent">
              ConnectSphere
            </span>
            <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider -mt-1">
              Enterprise Social
            </span>
          </div>
        </Link>

        {/* Global Search Bar Trigger (Placeholder for Phase 6) */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
          <div className="w-full relative group">
            <input
              type="text"
              readOnly
              placeholder="Search ConnectSphere..."
              className="w-full bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 pl-10 pr-4 py-2 rounded-full text-sm border border-transparent focus:border-brand-500/50 focus:outline-none cursor-pointer transition-all duration-200"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 group-hover:text-brand-500 transition-colors" />
          </div>
        </div>

        {/* Right Action Icons & API Status Indicator */}
        <div className="flex items-center gap-3">
          {/* Phase 1 Health Status Badge */}
          <div 
            title={`API Status: ${apiStatus.status.toUpperCase()}`}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200/50 dark:border-slate-700/50 text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            <span className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
            <span className="capitalize">{apiStatus.status}</span>
          </div>

          {/* Theme Mode Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === THEMES.DARK ? (
              <Sun className="w-5 h-5 text-amber-400 hover:rotate-45 transition-transform duration-300" />
            ) : (
              <Moon className="w-5 h-5 text-slate-600 hover:-rotate-12 transition-transform duration-300" />
            )}
          </button>

          {/* Notifications Trigger Placeholder */}
          <Link
            to="/notifications"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 relative transition-colors"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-500" />
          </Link>

          {/* Auth Actions Reflecting Live State */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={`/profile/${user.username}`}
                  className="flex items-center gap-2 p-1 pl-2 pr-3 rounded-full bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/70 dark:hover:bg-slate-700/80 transition-all duration-200 border border-slate-200/60 dark:border-slate-700/60"
                  title="View Profile"
                >
                  <img
                    src={user.avatar}
                    alt={user.fullName}
                    className="w-7 h-7 rounded-full object-cover bg-slate-200 dark:bg-slate-700"
                  />
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 max-w-[100px] truncate">
                    {user.username}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  title="Log Out"
                  aria-label="Log out of ConnectSphere"
                  className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <>
                {location.pathname !== '/login' && (
                  <Link
                    to="/login"
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200"
                  >
                    <LogIn className="w-4 h-4 text-brand-500" />
                    <span className="hidden sm:inline">Log In</span>
                  </Link>
                )}
                {location.pathname !== '/register' && (
                  <Link
                    to="/register"
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-600 shadow-sm shadow-brand-500/20 hover:shadow-md hover:shadow-brand-500/30 transition-all duration-200"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span className="hidden sm:inline">Join</span>
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
