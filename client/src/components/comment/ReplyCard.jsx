import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Trash2 } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import AuthContext from '../../context/AuthContext.jsx';
import { formatRelativeTime } from '../../utils/dateFormatter.js';
import CommentForm from './CommentForm.jsx';

const ReplyCard = ({ reply, onUpdateReply, onDeleteReply }) => {
  const { user } = useContext(AuthContext);
  const [isEditing, setIsEditing] = useState(false);

  const authorName = reply.author?.fullName || 'Anonymous User';
  const authorUsername = reply.author?.username || 'user';
  const authorAvatar = reply.author?.avatar;
  const isOwner = user && (reply.author?._id === user._id || reply.author === user._id);
  const isDeleted = reply.isDeleted || reply.deletedAt !== null;

  const handleEditSubmit = async (newContent) => {
    await onUpdateReply(reply._id, newContent);
    setIsEditing(false);
  };

  return (
    <div className="flex gap-3 p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60">
      <Link to={`/profile/${authorUsername}`} className="shrink-0">
        <Avatar src={authorAvatar} alt={authorName} size="sm" />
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
            <span className="text-slate-400">{formatRelativeTime(reply.createdAt)}</span>
          </div>

          {isOwner && !isDeleted && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="p-1 text-slate-400 hover:text-brand-500 rounded transition-colors"
                title="Edit reply"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onDeleteReply(reply._id)}
                className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors"
                title="Delete reply"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {isEditing ? (
          <div className="mt-2">
            <CommentForm
              initialValue={reply.content}
              onSubmit={handleEditSubmit}
              onCancel={() => setIsEditing(false)}
              buttonLabel="Save"
            />
          </div>
        ) : (
          <p
            className={`text-xs leading-relaxed ${
              isDeleted
                ? 'italic text-slate-400 dark:text-slate-500 bg-slate-100/50 dark:bg-slate-800/30 px-2.5 py-1.5 rounded-lg border border-dashed border-slate-200 dark:border-slate-800'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            {reply.content}
          </p>
        )}
      </div>
    </div>
  );
};

export default ReplyCard;
