import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { MoreHorizontal, Edit3, Trash2, Globe, Users, Lock, MessageSquare, Share2, Bookmark, Check } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import ImageWithFallback from '../common/ImageWithFallback.jsx';
import AuthContext from '../../context/AuthContext.jsx';
import { formatRelativeTime } from '../../utils/dateFormatter.js';
import EditPostModal from './EditPostModal.jsx';
import DeletePostModal from './DeletePostModal.jsx';
import LikeButton from './LikeButton.jsx';
import LikesModal from './LikesModal.jsx';
import CommentSection from '../comment/CommentSection.jsx';

/**
 * Modern interactive Post Card component for ConnectSphere.
 */
const PostCard = ({ post, onPostUpdated, onPostDeleted }) => {
  const { user } = useContext(AuthContext);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [showComments, setShowComments] = useState(false);
  const [isLikesModalOpen, setIsLikesModalOpen] = useState(false);
  const [commentsCount, setCommentsCount] = useState(post?.commentsCount || 0);

  const [isBookmarked, setIsBookmarked] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!post) return null;

  const authorName = post.author?.fullName || 'Anonymous User';
  const authorUsername = post.author?.username || 'user';
  const authorAvatar = post.author?.avatar;
  const isOwner = user && post.author?._id === user._id;
  const imageUrl = post.image || post.mediaUrl;

  const getVisibilityIcon = () => {
    if (post.visibility === 'followers') return <Users className="w-3 h-3 text-brand-500" title="Followers only" />;
    if (post.visibility === 'private') return <Lock className="w-3 h-3 text-amber-500" title="Private" />;
    return <Globe className="w-3 h-3 text-emerald-500" title="Public" />;
  };

  const handleCommentCountDelta = (delta) => {
    setCommentsCount((prev) => Math.max(0, prev + delta));
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <article
      className={`p-5 rounded-3xl bg-white dark:bg-surface-cardDark border border-slate-200/80 dark:border-surface-borderDark shadow-sm hover:shadow-md transition-all duration-200 space-y-4 ${
        post.isOptimistic ? 'opacity-70 pointer-events-none' : ''
      }`}
    >
      {/* Author Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to={`/profile/${authorUsername}`} aria-label={`View ${authorName}'s profile`}>
            <Avatar src={authorAvatar} alt={authorName} size="md" className="ring-2 ring-brand-500/20" />
          </Link>
          <div>
            <div className="flex items-center gap-1.5">
              <Link
                to={`/profile/${authorUsername}`}
                className="font-extrabold text-sm text-slate-900 dark:text-white hover:text-brand-500 transition-colors cursor-pointer"
              >
                {authorName}
              </Link>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {formatRelativeTime(post.createdAt)}
              </span>
              <span className="text-xs text-slate-400 ml-1">{getVisibilityIcon()}</span>
            </div>
            <Link to={`/profile/${authorUsername}`} className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline">
              @{authorUsername}
            </Link>
          </div>
        </div>

        {/* Owner Action Options Menu */}
        {isOwner && (
          <div className="relative">
            <button
              onClick={() => setShowMenu((prev) => !prev)}
              aria-label="Post actions menu"
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            {showMenu && (
              <div
                className="absolute right-0 mt-1 w-36 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 py-1.5 z-20 animate-fadeIn"
                onMouseLeave={() => setShowMenu(false)}
              >
                <button
                  onClick={() => {
                    setShowMenu(false);
                    setIsEditOpen(true);
                  }}
                  className="w-full px-3 py-2 text-xs text-left font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60 flex items-center gap-2"
                >
                  <Edit3 className="w-3.5 h-3.5 text-brand-500" />
                  <span>Edit Post</span>
                </button>
                <button
                  onClick={() => {
                    setShowMenu(false);
                    setIsDeleteOpen(true);
                  }}
                  className="w-full px-3 py-2 text-xs text-left font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Post</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Post Content Body */}
      <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-normal">
        {post.content}
      </p>

      {/* Media Attachment */}
      {imageUrl && (
        <div className="rounded-2xl overflow-hidden border border-slate-200/60 dark:border-slate-800/60 max-h-[450px] bg-slate-100 dark:bg-slate-950">
          <ImageWithFallback
            src={imageUrl}
            alt="Post attachment"
            className="w-full h-full object-cover hover:scale-[1.01] transition-transform duration-300"
          />
        </div>
      )}

      {/* Interactive Engagement Bar */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-6">
          <LikeButton
            postId={post._id}
            initialIsLiked={post.isLiked}
            initialLikesCount={post.likesCount || 0}
            onLikesModalClick={() => setIsLikesModalOpen(true)}
          />

          <button
            onClick={() => setShowComments(!showComments)}
            aria-label="View comments"
            className="flex items-center gap-1.5 p-2 rounded-full text-slate-500 dark:text-slate-400 hover:text-brand-500 hover:bg-brand-500/10 transition-all cursor-pointer focus:outline-none"
          >
            <MessageSquare className="w-4 h-4" />
            <span className="text-xs font-bold">{commentsCount}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Bookmark Button */}
          <button
            onClick={() => setIsBookmarked((prev) => !prev)}
            title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Post'}
            className={`p-2 rounded-full transition-all ${
              isBookmarked
                ? 'text-brand-500 bg-brand-500/10'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className="w-4 h-4 fill-current" />
          </button>

          {/* Share / Copy Link Button */}
          <button
            onClick={handleCopyLink}
            title="Share post"
            className="p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all relative"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Comment Section */}
      {showComments && (
        <CommentSection postId={post._id} onCommentCountChange={handleCommentCountDelta} />
      )}

      {/* Modals for Edit, Delete & Likes */}
      {isLikesModalOpen && (
        <LikesModal
          isOpen={isLikesModalOpen}
          onClose={() => setIsLikesModalOpen(false)}
          postId={post._id}
        />
      )}

      {isOwner && (
        <>
          <EditPostModal
            isOpen={isEditOpen}
            onClose={() => setIsEditOpen(false)}
            post={post}
            onPostUpdated={onPostUpdated}
          />
          <DeletePostModal
            isOpen={isDeleteOpen}
            onClose={() => setIsDeleteOpen(false)}
            postId={post._id}
            onPostDeleted={onPostDeleted}
          />
        </>
      )}
    </article>
  );
};

export default React.memo(PostCard);
