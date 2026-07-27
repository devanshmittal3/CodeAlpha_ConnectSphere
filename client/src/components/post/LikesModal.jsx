import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Heart } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import FollowButton from '../profile/FollowButton.jsx';
import { getPostLikes } from '../../services/likeService.js';

const LikesModal = ({ isOpen, onClose, postId }) => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen && postId) {
      setIsLoading(true);
      getPostLikes(postId)
        .then((res) => {
          setUsers(res.data || []);
        })
        .catch((_err) => {
          setUsers([]);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [isOpen, postId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 px-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-pink-600 fill-current" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Liked by</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Stream */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1">
          {isLoading ? (
            <div className="space-y-3 py-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
                    <div className="space-y-1.5">
                      <div className="w-24 h-3.5 bg-slate-200 dark:bg-slate-800 rounded" />
                      <div className="w-16 h-3 bg-slate-200 dark:bg-slate-800 rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : users.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-sm">No likes yet.</div>
          ) : (
            users.map((targetUser) => (
              <div key={targetUser._id} className="flex items-center justify-between p-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="flex items-center gap-3">
                  <Link to={`/profile/${targetUser.username}`} onClick={onClose}>
                    <Avatar src={targetUser.avatar} alt={targetUser.fullName} size="md" />
                  </Link>
                  <div>
                    <Link
                      to={`/profile/${targetUser.username}`}
                      onClick={onClose}
                      className="font-bold text-sm text-slate-900 dark:text-white hover:underline block leading-snug"
                    >
                      {targetUser.fullName}
                    </Link>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">@{targetUser.username}</span>
                  </div>
                </div>
                <FollowButton userId={targetUser._id} initialIsFollowing={targetUser.isFollowing} size="sm" />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default LikesModal;
