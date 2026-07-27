import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Edit3, Trash2 } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import AuthContext from '../../context/AuthContext.jsx';
import { formatRelativeTime } from '../../utils/dateFormatter.js';
import CommentForm from './CommentForm.jsx';
import ReplyCard from './ReplyCard.jsx';

const CommentCard = ({
  comment,
  onAddReply,
  onUpdateComment,
  onDeleteComment,
}) => {
  const { user } = useContext(AuthContext);
  const [isReplying, setIsReplying] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const authorName = comment.author?.fullName || 'Anonymous User';
  const authorUsername = comment.author?.username || 'user';
  const authorAvatar = comment.author?.avatar;
  const isOwner = user && (comment.author?._id === user._id || comment.author === user._id);
  const isDeleted = comment.isDeleted || comment.deletedAt !== null;
  const replies = comment.replies || [];

  const handleEditSubmit = async (newContent) => {
    await onUpdateComment(comment._id, newContent);
    setIsEditing(false);
  };

  const handleReplySubmit = async (replyContent) => {
    await onAddReply(comment._id, replyContent);
    setIsReplying(false);
  };

  return (
    <div className="space-y-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm transition-all">
      {/* Header & Body */}
      <div className="flex gap-3">
        <Link to={`/profile/${authorUsername}`} className="shrink-0">
          <Avatar src={authorAvatar} alt={authorName} size="md" />
        </Link>

        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs">
              <Link to={`/profile/${authorUsername}`} className="font-bold text-slate-900 dark:text-white hover:underline">
                {authorName}
              </Link>
              <span className="text-slate-400">•</span>
              <span className="text-slate-400">@{authorUsername}</span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-400">{formatRelativeTime(comment.createdAt)}</span>
            </div>

            {isOwner && !isDeleted && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="p-1 text-slate-400 hover:text-brand-500 rounded transition-colors"
                  title="Edit comment"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDeleteComment(comment._id)}
                  className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors"
                  title="Delete comment"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {isEditing ? (
            <div className="mt-2">
              <CommentForm
                initialValue={comment.content}
                onSubmit={handleEditSubmit}
                onCancel={() => setIsEditing(false)}
                buttonLabel="Save"
              />
            </div>
          ) : (
            <p
              className={`text-sm leading-relaxed ${
                isDeleted
                  ? 'italic text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800/40 p-2 rounded-xl border border-dashed border-slate-200 dark:border-slate-700'
                  : 'text-slate-800 dark:text-slate-200'
              }`}
            >
              {comment.content}
            </p>
          )}

          {/* Action Row */}
          {!isDeleted && (
            <div className="flex items-center gap-4 pt-1">
              <button
                onClick={() => setIsReplying(!isReplying)}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-brand-500 dark:hover:text-brand-400 flex items-center gap-1 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Reply</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Reply Form */}
      {isReplying && (
        <div className="pl-11 pr-2 pt-2">
          <CommentForm
            placeholder={`Reply to @${authorUsername}...`}
            buttonLabel="Reply"
            onSubmit={handleReplySubmit}
            onCancel={() => setIsReplying(false)}
          />
        </div>
      )}

      {/* Child Replies List */}
      {replies.length > 0 && (
        <div className="pl-8 sm:pl-11 space-y-2 border-l-2 border-slate-100 dark:border-slate-800 ml-4 sm:ml-5">
          {replies.map((reply) => (
            <ReplyCard
              key={reply._id}
              reply={reply}
              onUpdateReply={onUpdateComment}
              onDeleteReply={onDeleteComment}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default React.memo(CommentCard);
