import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquare, ChevronLeft, ChevronRight } from 'lucide-react';
import CommentForm from './CommentForm.jsx';
import CommentCard from './CommentCard.jsx';
import {
  getPostComments,
  createComment,
  updateComment,
  deleteComment,
} from '../../services/commentService.js';

const CommentSection = ({ postId, onCommentCountChange }) => {
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, hasNextPage: false });

  const fetchComments = useCallback(
    (pageToLoad = 1) => {
      if (!postId) return;
      setIsLoading(true);
      getPostComments(postId, pageToLoad, 5)
        .then((res) => {
          setComments(res.data || []);
          if (res.pagination) {
            setPagination(res.pagination);
          }
        })
        .catch((_err) => {
          setComments([]);
        })
        .finally(() => {
          setIsLoading(false);
        });
    },
    [postId]
  );

  useEffect(() => {
    fetchComments(1);
  }, [fetchComments]);

  // Handle adding top-level comment
  const handleAddTopComment = async (content) => {
    const res = await createComment(postId, { content });
    const newComment = { ...res.data, replies: [] };
    setComments((prev) => [newComment, ...prev]);
    if (onCommentCountChange) onCommentCountChange(1);
  };

  // Handle adding a reply
  const handleAddReply = async (parentCommentId, replyContent) => {
    const res = await createComment(postId, { content: replyContent, parentComment: parentCommentId });
    const createdReply = res.data;

    setComments((prev) =>
      prev.map((c) => {
        if (c._id === parentCommentId) {
          return {
            ...c,
            replies: [...(c.replies || []), createdReply],
          };
        }
        return c;
      })
    );
    if (onCommentCountChange) onCommentCountChange(1);
  };

  // Handle updating comment or reply
  const handleUpdate = async (commentId, newContent) => {
    const res = await updateComment(commentId, newContent);
    const updatedDoc = res.data;

    setComments((prev) =>
      prev.map((c) => {
        if (c._id === commentId) {
          return { ...c, ...updatedDoc, replies: c.replies };
        }
        if (c.replies && c.replies.some((r) => r._id === commentId)) {
          return {
            ...c,
            replies: c.replies.map((r) => (r._id === commentId ? { ...r, ...updatedDoc } : r)),
          };
        }
        return c;
      })
    );
  };

  // Handle deleting comment or reply
  const handleDelete = async (commentId) => {
    await deleteComment(commentId);

    setComments((prev) =>
      prev.map((c) => {
        if (c._id === commentId) {
          return {
            ...c,
            isDeleted: true,
            content: 'This comment has been deleted.',
          };
        }
        if (c.replies && c.replies.some((r) => r._id === commentId)) {
          return {
            ...c,
            replies: c.replies.map((r) =>
              r._id === commentId
                ? { ...r, isDeleted: true, content: 'This comment has been deleted.' }
                : r
            ),
          };
        }
        return c;
      })
    );
    if (onCommentCountChange) onCommentCountChange(-1);
  };

  return (
    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4 animate-fadeIn">
      {/* New Comment Input */}
      <CommentForm onSubmit={handleAddTopComment} placeholder="Write a comment..." buttonLabel="Comment" />

      {/* Comments List Stream */}
      {isLoading ? (
        <div className="space-y-3 py-2">
          {[1, 2].map((i) => (
            <div key={i} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 space-y-2 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700" />
                <div className="w-24 h-3 bg-slate-200 dark:bg-slate-700 rounded" />
              </div>
              <div className="w-3/4 h-3 bg-slate-200 dark:bg-slate-700 rounded" />
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="py-6 text-center text-slate-400 dark:text-slate-500 text-xs flex flex-col items-center gap-1.5">
          <MessageSquare className="w-5 h-5 stroke-1 opacity-60" />
          <span>No comments yet. Be the first to comment!</span>
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <CommentCard
              key={comment._id}
              comment={comment}
              onAddReply={handleAddReply}
              onUpdateComment={handleUpdate}
              onDeleteComment={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => fetchComments(pagination.currentPage - 1)}
            disabled={pagination.currentPage <= 1 || isLoading}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs font-semibold flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>
          <span className="text-xs text-slate-400 font-medium">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button
            onClick={() => fetchComments(pagination.currentPage + 1)}
            disabled={!pagination.hasNextPage || isLoading}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs font-semibold flex items-center gap-1"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default CommentSection;
