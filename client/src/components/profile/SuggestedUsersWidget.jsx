import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import FollowButton from './FollowButton.jsx';
import AuthContext from '../../context/AuthContext.jsx';
import { getSuggestedUsers } from '../../services/userService.js';

const SuggestedUsersWidget = ({ limit = 5, className = '' }) => {
  const { isAuthenticated } = useContext(AuthContext);
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      let isMounted = true;
      setIsLoading(true);

      getSuggestedUsers()
        .then((res) => {
          if (isMounted) {
            setSuggestions((res.data || []).slice(0, limit));
          }
        })
        .catch((_err) => {
          if (isMounted) setSuggestions([]);
        })
        .finally(() => {
          if (isMounted) setIsLoading(false);
        });

      return () => {
        isMounted = false;
      };
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated, limit]);

  if (!isAuthenticated) return null;

  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 p-5 shadow-sm space-y-4 ${className}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-500" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-white tracking-tight">
            Suggested for You
          </h3>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between gap-3 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-1.5">
                  <div className="w-24 h-3 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="w-16 h-2.5 bg-slate-200 dark:bg-slate-800 rounded" />
                </div>
              </div>
              <div className="w-16 h-7 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            </div>
          ))}
        </div>
      ) : suggestions.length === 0 ? (
        <div className="py-4 text-center text-xs text-slate-400">
          No user suggestions right now.
        </div>
      ) : (
        <div className="space-y-3.5">
          {suggestions.map((suggestedUser) => (
            <div key={suggestedUser._id} className="flex items-center justify-between gap-2">
              <Link
                to={`/profile/${suggestedUser.username}`}
                className="flex items-center gap-3 min-w-0 group"
              >
                <Avatar src={suggestedUser.avatar} alt={suggestedUser.fullName} size="sm" />
                <div className="truncate">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-500 transition-colors">
                    {suggestedUser.fullName}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    @{suggestedUser.username}
                  </p>
                </div>
              </Link>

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
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SuggestedUsersWidget;
