import React, { useState } from 'react';
import { Trash2, Loader2, AlertTriangle } from 'lucide-react';
import Button from '../common/Button.jsx';
import { deletePost } from '../../services/postService.js';

const DeletePostModal = ({ isOpen, onClose, postId, onPostDeleted }) => {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen || !postId) return null;

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      await deletePost(postId);
      if (onPostDeleted) {
        onPostDeleted(postId);
      }
      onClose();
    } catch (_err) {
      // Error handling
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl border border-slate-200/60 dark:border-slate-800 shadow-2xl p-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="space-y-1">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Delete Post?</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            This post will be permanently removed from your feed and profile.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <Button variant="outline" size="sm" onClick={onClose} disabled={isDeleting} className="flex-1">
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={handleDelete}
            disabled={isDeleting}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white"
          >
            {isDeleting ? (
              <Loader2 className="w-4 h-4 animate-spin mx-auto text-white" />
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeletePostModal;
