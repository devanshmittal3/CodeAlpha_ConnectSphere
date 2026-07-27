import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, UserPlus } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import FollowButton from './FollowButton.jsx';
import AuthContext from '../../context/AuthContext.jsx';
import { getSuggestedUsers } from '../../services/userService.js';

const FALLBACK_SUGGESTIONS = [
  {
    _id: 'sub-alex-dev',
    fullName: 'Alex Rivera',
    username: 'alex_dev',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    bio: 'Senior Full Stack Engineer',
  },
  {
    _id: 'sub-sarah-design',
    fullName: 'Sarah Chen',
    username: 'sarah_design',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
    bio: 'UI/UX Specialist & Figma Expert',
  },
  {
    _id: 'sub-tech-insider',
    fullName: 'Tech Insider',
    username: 'tech_insider',
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80',
    bio: 'Empowering software developers',
  },
];

const SuggestedUsersWidget = ({ limit = 5, className = '' }) => {
  const { isAuthenticated } = useContext(AuthContext);
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    if (isAuthenticated) {
      getSuggestedUsers()
        .then((res) => {
          if (isMounted) {
            const list = res.data || [];
            setSuggestions(list.length > 0 ? list.slice(0, limit) : FALLBACK_SUGGESTIONS);
          }
        })
        .catch((_err) => {
          if (isMounted) setSuggestions(FALLBACK_SUGGESTIONS);
        })
        .finally(() => {
          if (isMounted) setIsLoading(false);
        });
    } else {
      setSuggestions(FALLBACK_SUGGESTIONS);
      setIsLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, limit]);

  return (
    <div
      className={`bg-white dark:bg-surface-cardDark rounded-3xl border border-slate-200/80 dark:border-surface-borderDark p-5 shadow-sm space-y-4 ${className}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-brand-500/10 text-brand-500 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-tight">
            Who to Follow
          </h3>
        </div>
        <span className="text-[11px] font-bold text-brand-500 uppercase tracking-wider">Recommended</span>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between gap-3 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-1.5">
                  <div className="w-24 h-3 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="w-16 h-2.5 bg-slate-200 dark:bg-slate-800 rounded" />
                </div>
              </div>
              <div className="w-16 h-7 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3.5">
          {suggestions.map((suggestedUser) => (
            <div key={suggestedUser._id} className="flex items-center justify-between gap-2">
              <Link
                to={`/profile/${suggestedUser.username}`}
                className="flex items-center gap-3 min-w-0 group flex-1"
              >
                <Avatar src={suggestedUser.avatar} alt={suggestedUser.fullName} size="sm" />
                <div className="truncate min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-500 transition-colors">
                    {suggestedUser.fullName}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    @{suggestedUser.username}
                  </p>
                </div>
              </Link>

              {isAuthenticated ? (
                <FollowButton
                  userId={suggestedUser._id}
                  initialIsFollowing={false}
                  onFollowChange={(nextState) => {
                    if (nextState) {
                      setSuggestions((prev) => prev.filter((u) => u._id !== suggestedUser._id));
                    }
                  }}
                  size="sm"
                />
              ) : (
                <Link
                  to="/login"
                  className="px-3 py-1 rounded-xl text-xs font-bold text-brand-600 dark:text-brand-400 bg-brand-500/10 hover:bg-brand-500/20 transition-colors flex items-center gap-1"
                >
                  <UserPlus className="w-3 h-3" />
                  <span>Follow</span>
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SuggestedUsersWidget;
