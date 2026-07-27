import React, { useState } from 'react';
import { Send } from 'lucide-react';

const MAX_CHARS = 500;

const CommentForm = ({
  onSubmit,
  placeholder = 'Write a comment...',
  buttonLabel = 'Comment',
  initialValue = '',
  onCancel,
}) => {
  const [content, setContent] = useState(initialValue);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const charCount = content.length;
  const isOverLimit = charCount > MAX_CHARS;
  const isNearLimit = charCount >= 450;
  const isValid = content.trim().length > 0 && !isOverLimit;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      await onSubmit(content.trim());
      setContent('');
    } catch (err) {
      const message = err.message || err.response?.data?.message || 'Failed to submit comment.';
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="relative">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={placeholder}
          rows={2}
          maxLength={MAX_CHARS + 50}
          disabled={isSubmitting}
          className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all resize-none"
        />
      </div>

      {errorMsg && <p className="text-xs text-red-500 font-medium px-1">{errorMsg}</p>}

      <div className="flex items-center justify-between px-1">
        {/* Character Counter */}
        <span
          className={`text-xs font-semibold ${
            isOverLimit
              ? 'text-red-500'
              : isNearLimit
              ? 'text-amber-500'
              : 'text-slate-400'
          }`}
        >
          {charCount}/{MAX_CHARS}
        </span>

        <div className="flex items-center gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-3 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="px-4 py-1.5 rounded-full bg-brand-500 text-white text-xs font-bold shadow-md hover:bg-brand-600 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-1.5"
          >
            <span>{buttonLabel}</span>
            <Send className="w-3 h-3" />
          </button>
        </div>
      </div>
    </form>
  );
};

export default CommentForm;
