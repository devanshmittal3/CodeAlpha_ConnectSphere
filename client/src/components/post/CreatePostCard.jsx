import React, { useState, useContext, useRef } from 'react';
import { Globe, Lock, Users, Loader2, AlertCircle, Send, Smile, Upload, X } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import Button from '../common/Button.jsx';
import AuthContext from '../../context/AuthContext.jsx';
import { createPost } from '../../services/postService.js';

const QUICK_EMOJIS = ['🚀', '💻', '⚡', '🔥', '✨', '🎨', '🎉'];

const CreatePostCard = ({ onPostCreated }) => {
  const { user } = useContext(AuthContext);
  const [content, setContent] = useState('');
  const [image, setImage] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fileInputRef = useRef(null);

  if (!user) return null;

  const charCount = content.length;
  const maxChars = 280;
  const isOverLimit = charCount > maxChars;
  const isDisabled = isSubmitting || content.trim().length === 0 || isOverLimit;

  // Character counter color states
  const getCharCountColor = () => {
    if (charCount > 270) return 'text-rose-500 font-bold dark:text-rose-400';
    if (charCount > 230) return 'text-amber-500 font-semibold dark:text-amber-400';
    return 'text-slate-400';
  };

  const handleAddEmoji = (emoji) => {
    if (content.length + emoji.length <= maxChars) {
      setContent((prev) => prev + emoji);
    }
  };

  // Convert uploaded image file to Data URL
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMessage('Image size must be less than 5MB');
        return;
      }
      setErrorMessage('');
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isDisabled) return;

    setErrorMessage('');

    // Construct temp post for Optimistic UI
    const tempId = `temp-${Date.now()}`;
    const optimisticPost = {
      _id: tempId,
      content,
      image,
      visibility,
      createdAt: new Date().toISOString(),
      author: {
        _id: user._id,
        fullName: user.fullName,
        username: user.username,
        avatar: user.avatar,
      },
      isOptimistic: true,
    };

    // Trigger optimistic UI
    if (onPostCreated) {
      onPostCreated(optimisticPost, 'ADD_OPTIMISTIC');
    }

    const payload = { content, image, visibility };

    // Reset input form
    setContent('');
    setImage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    setIsSubmitting(true);

    try {
      const response = await createPost(payload);
      const realPost = response.data;
      if (onPostCreated) {
        onPostCreated(realPost, 'REPLACE_OPTIMISTIC', tempId);
      }
    } catch (err) {
      setErrorMessage(err?.response?.data?.message || 'Failed to create post');
      if (onPostCreated) {
        onPostCreated(null, 'REMOVE_OPTIMISTIC', tempId);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-surface-cardDark rounded-3xl border border-slate-200/80 dark:border-surface-borderDark p-5 shadow-sm space-y-4 transition-all hover:shadow-md">
      {errorMessage && (
        <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-2.5 text-xs text-rose-600 dark:text-rose-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-3.5">
          <Avatar src={user.avatar} alt={user.fullName} size="md" className="shrink-0 ring-2 ring-brand-500/30" />
          <div className="flex-1 space-y-2">
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's happening in your sphere?"
              className="w-full bg-transparent text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none resize-none leading-relaxed font-medium"
            />

            {/* Quick Emoji Strip */}
            <div className="flex items-center gap-1.5 pt-1">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 mr-1 flex items-center gap-1">
                <Smile className="w-3.5 h-3.5 text-brand-500" />
              </span>
              {QUICK_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => handleAddEmoji(emoji)}
                  className="w-6.5 h-6.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-xs hover:scale-125 hover:bg-brand-500/10 transition-all flex items-center justify-center"
                >
                  {emoji}
                </button>
              ))}
            </div>

            {/* Image Preview Box if Uploaded */}
            {image && (
              <div className="relative rounded-2xl overflow-hidden max-h-56 border border-slate-200 dark:border-slate-700 group mt-2">
                <img src={image} alt="Upload preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-rose-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Hidden Native File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />

        {/* Toolbar & Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            {/* Direct File Upload Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 font-bold transition-all bg-slate-100 dark:bg-slate-800 hover:bg-brand-500/10 hover:text-brand-500 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60"
            >
              <Upload className="w-4 h-4 text-brand-500" />
              <span>Upload Image File</span>
            </button>

            {/* Visibility Selector */}
            <div className="relative inline-block">
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value)}
                className="appearance-none bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold px-3 py-1.5 pr-7 rounded-xl cursor-pointer focus:outline-none border border-slate-200/60 dark:border-slate-700/60"
              >
                <option value="public">Public</option>
                <option value="followers">Followers</option>
                <option value="private">Private</option>
              </select>
              <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                {visibility === 'public' && <Globe className="w-3 h-3 text-emerald-500" />}
                {visibility === 'followers' && <Users className="w-3 h-3 text-brand-500" />}
                {visibility === 'private' && <Lock className="w-3 h-3 text-amber-500" />}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Dynamic Character Counter */}
            <span className={`text-xs font-mono transition-colors ${getCharCountColor()}`}>
              {charCount}/{maxChars}
            </span>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isDisabled}
              className="min-w-[90px] bg-gradient-to-r from-brand-600 via-brand-500 to-brand-cyan hover:shadow-glow text-white font-bold shadow-sm transition-all"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto text-white" />
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Post</span>
                </>
              )}
            </Button>
          </div>
        </div >
      </form >
    </div >
  );
};

export default CreatePostCard;
