import React, { useState } from 'react';
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';

/**
 * Modern interactive Post Card component with mock engagement actions for Phase 1 verification.
 */
const PostCard = ({ post }) => {
  const [liked, setLiked] = useState(post?.isLiked || false);
  const [likeCount, setLikeCount] = useState(post?.likes || 0);
  const [saved, setSaved] = useState(false);

  const handleLike = () => {
    setLiked(!liked);
    setLikeCount((prev) => (liked ? prev - 1 : prev + 1));
  };

  return (
    <article className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-200 space-y-4">
      {/* Author Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar src={post?.author?.avatar} alt={post?.author?.name} size="md" />
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white hover:underline cursor-pointer">
                {post?.author?.name || 'Anonymous User'}
              </h4>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{post?.timeAgo || 'Just now'}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{post?.author?.handle || '@user'}</p>
          </div>
        </div>
        <button className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Post Content Body */}
      <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
        {post?.content}
      </p>

      {/* Optional Media Attachment */}
      {post?.mediaUrl && (
        <div className="rounded-xl overflow-hidden border border-slate-200/50 dark:border-slate-800/50 max-h-[450px] bg-slate-100 dark:bg-slate-950">
          <img src={post.mediaUrl} alt="Post attachment" className="w-full h-full object-cover hover:scale-[1.01] transition-transform duration-300" />
        </div>
      )}

      {/* Engagement Action Bar */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-6">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 text-xs font-semibold group transition-colors ${
              liked ? 'text-rose-500' : 'hover:text-rose-500'
            }`}
          >
            <div className={`p-2 rounded-full group-hover:bg-rose-500/10 transition-colors ${liked ? 'bg-rose-500/10' : ''}`}>
              <Heart className={`w-4 h-4 ${liked ? 'fill-rose-500 text-rose-500 animate-bounce' : ''}`} />
            </div>
            <span>{likeCount}</span>
          </button>

          <button className="flex items-center gap-1.5 text-xs font-semibold hover:text-brand-500 group transition-colors">
            <div className="p-2 rounded-full group-hover:bg-brand-500/10 transition-colors">
              <MessageCircle className="w-4 h-4" />
            </div>
            <span>{post?.comments || 0}</span>
          </button>

          <button className="flex items-center gap-1.5 text-xs font-semibold hover:text-emerald-500 group transition-colors">
            <div className="p-2 rounded-full group-hover:bg-emerald-500/10 transition-colors">
              <Share2 className="w-4 h-4" />
            </div>
            <span>{post?.shares || 0}</span>
          </button>
        </div>

        <button
          onClick={() => setSaved(!saved)}
          className={`p-2 rounded-full transition-colors ${
            saved ? 'text-brand-500 bg-brand-500/10' : 'hover:text-brand-500 hover:bg-brand-500/10'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${saved ? 'fill-brand-500' : ''}`} />
        </button>
      </div>
    </article>
  );
};

export default PostCard;
