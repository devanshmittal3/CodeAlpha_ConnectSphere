import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { likePost, unlikePost } from '../../services/likeService.js';

const LikeButton = ({ postId, initialIsLiked = false, initialLikesCount = 0, onLikesModalClick }) => {
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [isPending, setIsPending] = useState(false);

  const handleToggleLike = async () => {
    if (isPending) return;

    // Optimistic Update
    const previousIsLiked = isLiked;
    const previousCount = likesCount;

    const nextIsLiked = !previousIsLiked;
    const nextCount = nextIsLiked ? previousCount + 1 : Math.max(0, previousCount - 1);

    setIsLiked(nextIsLiked);
    setLikesCount(nextCount);
    setIsPending(true);

    try {
      if (nextIsLiked) {
        await likePost(postId);
      } else {
        await unlikePost(postId);
      }
    } catch (_err) {
      // Automatic Rollback on failure
      setIsLiked(previousIsLiked);
      setLikesCount(previousCount);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={handleToggleLike}
        disabled={isPending}
        className={`p-2 rounded-full transition-all duration-200 flex items-center justify-center ${
          isLiked
            ? 'text-pink-600 bg-pink-50 dark:bg-pink-950/40 hover:bg-pink-100 dark:hover:bg-pink-900/60 scale-105'
            : 'text-slate-500 dark:text-slate-400 hover:text-pink-600 hover:bg-slate-100 dark:hover:bg-slate-800'
        } ${isPending ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
        title={isLiked ? 'Unlike' : 'Like'}
      >
        <Heart className={`w-5 h-5 transition-transform duration-200 ${isLiked ? 'fill-current scale-110' : ''}`} />
      </button>

      {likesCount > 0 ? (
        <button
          onClick={onLikesModalClick}
          className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:underline hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          {likesCount} {likesCount === 1 ? 'like' : 'likes'}
        </button>
      ) : (
        <span className="text-xs text-slate-400 font-medium">0</span>
      )}
    </div>
  );
};

export default LikeButton;
