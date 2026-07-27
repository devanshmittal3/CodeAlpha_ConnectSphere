import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { X, UserCheck, Loader2 } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import FollowButton from './FollowButton.jsx';
import AuthContext from '../../context/AuthContext.jsx';
import { getFollowing } from '../../services/userService.js';

const FollowingModal = ({ isOpen, onClose, username }) => {
  const { user: currentUser } = useContext(AuthContext);
  const [following, setFollowing] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && username) {
      let isMounted = true;
      setIsLoading(true);
      setError(null);

      getFollowing(username)
        .then((res) => {
          if (isMounted) {
            setFollowing(res.data || []);
          }
        })
        .catch((err) => {
          if (isMounted) {
            setError(err?.response?.data?.message || 'Failed to load following list');
          }
        })
        .finally(() => {
          if (isMounted) {
            setIsLoading(false);
          }
        });

      return () => {
        isMounted = false;
      };
    }
  }, [isOpen, username]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl border border-slate-200/60 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-brand-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Following</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-brand-500 mb-2" />
              <span className="text-sm font-medium">Loading following list...</span>
            </div>
          ) : error ? (
            <div className="py-8 text-center text-sm text-red-500 font-medium">{error}</div>
          ) : following.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <UserCheck className="w-12 h-12 stroke-1 mx-auto text-slate-300 dark:text-slate-700" />
              <p className="text-sm font-medium">Not following anyone yet.</p>
            </div>
          ) : (
            following.map((targetUser) => {
              const isSelf = currentUser && currentUser._id === targetUser._id;

              return (
                <div
                  key={targetUser._id}
                  className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <Link
                    to={`/profile/${targetUser.username}`}
                    onClick={onClose}
                    className="flex items-center gap-3 min-w-0"
                  >
                    <Avatar src={targetUser.avatar} alt={targetUser.fullName} size="md" />
                    <div className="truncate">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate hover:underline">
                        {targetUser.fullName}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        @{targetUser.username}
                      </p>
                    </div>
                  </Link>

                  {!isSelf && (
                    <FollowButton
                      userId={targetUser._id}
                      initialIsFollowing={targetUser.isFollowing}
                      size="sm"
                    />
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default FollowingModal;
