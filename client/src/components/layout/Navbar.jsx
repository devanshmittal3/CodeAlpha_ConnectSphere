import React, { useState, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Share2, Bell, Search, Sun, Moon, LogIn, UserPlus, LogOut, X } from 'lucide-react';
import useTheme from '../../hooks/useTheme.js';
import { THEMES } from '../../config/constants.js';
import AuthContext from '../../context/AuthContext.jsx';

/**
 * Top Navigation Bar reflecting real-time authentication state, search, and user profile actions.
 */
const Navbar = ({ apiStatus }) => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useContext(AuthContext);

  const [searchQuery, setSearchQuery] = useState('');

  const getStatusColor = () => {
    if (apiStatus.status === 'online') {
      return 'bg-emerald-400 animate-pulse';
    }
    if (apiStatus.status === 'offline') {
      return 'bg-rose-500';
    }
    return 'bg-amber-400 animate-spin';
  };

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to log out of ConnectSphere?')) {
      await logout();
      navigate('/login');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white/90 dark:bg-surface-cardDark/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-surface-borderDark shadow-sm transition-colors duration-200">
      <div className="max-w-7xl mx-auto h-full px-4 flex items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 via-brand-500 to-brand-cyan flex items-center justify-center text-white shadow-glow group-hover:scale-105 transition-all duration-300">
            <Share2 className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-xl tracking-tight bg-gradient-to-r from-slate-900 via-brand-600 to-brand-cyan dark:from-white dark:via-brand-300 dark:to-brand-cyan bg-clip-text text-transparent">
              ConnectSphere
            </span>
            <span className="text-[10px] uppercase font-bold text-brand-500 dark:text-brand-400 tracking-wider -mt-1">
              Enterprise Social
            </span>
          </div>
        </Link>

        {/* Global Live Search Bar */}
        <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center flex-1 max-w-md">
          <div className="w-full relative group">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search users, posts, or #hashtags..."
              className="w-full bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 pl-10 pr-9 py-2 rounded-full text-sm border border-slate-200/80 dark:border-slate-700/60 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none transition-all duration-200 placeholder:text-slate-400"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 group-focus-within:text-brand-500 transition-colors" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>

        {/* Right Actions & Status */}
        <div className="flex items-center gap-2.5">
          {/* Real-time Health Status Indicator */}
          <div 
            title={`API Service Status: ${apiStatus.status.toUpperCase()}`}
            className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            <span className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
            <span className="capitalize text-[11px]">{apiStatus.status}</span>
          </div>

          {/* Theme Mode Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2.5 rounded-2xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50 transition-all"
          >
            {theme === THEMES.DARK ? (
              <Sun className="w-4 h-4 text-amber-400 hover:rotate-45 transition-transform duration-300" />
            ) : (
              <Moon className="w-4 h-4 text-brand-600 hover:-rotate-12 transition-transform duration-300" />
            )}
          </button>

          {/* Notifications Trigger */}
          <Link
            to="/notifications"
            className="p-2.5 rounded-2xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50 relative transition-all"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-cyan shadow-sm shadow-brand-cyan" />
          </Link>

          {/* Auth State & User Menu */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200/80 dark:border-slate-800/80">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={`/profile/${user.username}`}
                  className="flex items-center gap-2 p-1 pl-2 pr-3.5 rounded-full bg-gradient-to-r from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-800/90 hover:shadow-sm border border-slate-200/80 dark:border-slate-700/70 transition-all duration-200"
                  title="View Profile"
                >
                  <img
                    src={user.avatar}
                    alt={user.fullName}
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-brand-500/50"
                  />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 max-w-[100px] truncate">
                    @{user.username}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  title="Log Out"
                  aria-label="Log out of ConnectSphere"
                  className="p-2.5 rounded-2xl text-slate-500 dark:text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                {location.pathname !== '/login' && (
                  <Link
                    to="/login"
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                  >
                    <LogIn className="w-4 h-4 text-brand-500" />
                    <span className="hidden sm:inline">Log In</span>
                  </Link>
                )}
                {location.pathname !== '/register' && (
                  <Link
                    to="/register"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-600 via-brand-500 to-brand-cyan hover:shadow-glow transition-all duration-300"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span className="hidden sm:inline">Join Free</span>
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
