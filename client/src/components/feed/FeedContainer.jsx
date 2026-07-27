import React, { useState, useEffect, useCallback } from 'react';
import { Sparkles, ChevronLeft, ChevronRight, Rss } from 'lucide-react';
import CreatePostCard from '../post/CreatePostCard.jsx';
import PostCard from '../post/PostCard.jsx';
import Button from '../common/Button.jsx';
import { getFeedPosts } from '../../services/postService.js';

const FeedSkeleton = () => (
  <div className="space-y-4">
    {[1, 2].map((n) => (
      <div
        key={n}
        className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-4 animate-pulse"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-2 flex-1">
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
            <div className="h-2.5 bg-slate-100 dark:bg-slate-800/60 rounded w-1/4" />
          </div>
        </div>
        <div className="space-y-2">
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full" />
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-4/5" />
        </div>
      </div>
    ))}
  </div>
);

const FeedContainer = () => {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, hasNextPage: false });
  const [isLoading, setIsLoading] = useState(true);

  const fetchFeed = useCallback(async (pageToLoad = 1) => {
    setIsLoading(true);
    try {
      const response = await getFeedPosts(pageToLoad, 10);
      setPosts(response.data || []);
      setPagination(response.pagination || { page: pageToLoad, totalPages: 1, hasNextPage: false });
    } catch (_err) {
      setPosts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeed(1);
  }, [fetchFeed]);

  const handlePostCreated = (postData, actionType, tempId) => {
    if (actionType === 'ADD_OPTIMISTIC') {
      setPosts((prev) => [postData, ...prev]);
    } else if (actionType === 'REPLACE_OPTIMISTIC') {
      setPosts((prev) => prev.map((p) => (p._id === tempId ? postData : p)));
    } else if (actionType === 'REMOVE_OPTIMISTIC') {
      setPosts((prev) => prev.filter((p) => p._id !== tempId));
    }
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) => prev.map((p) => (p._id === updatedPost._id ? updatedPost : p)));
  };

  const handlePostDeleted = (deletedId) => {
    setPosts((prev) => prev.filter((p) => p._id !== deletedId));
  };

  return (
    <div className="space-y-6">
      {/* Create Post Form */}
      <CreatePostCard onPostCreated={handlePostCreated} />

      {/* Feed Stream Header */}
      <div className="flex items-center justify-between px-1 pt-2">
        <div className="flex items-center gap-2 font-bold text-base text-slate-900 dark:text-white">
          <Sparkles className="w-5 h-5 text-brand-500" />
          <span>Sphere Feed</span>
        </div>
        {pagination.totalPages > 1 && (
          <div className="text-xs font-semibold text-slate-400">
            Page {pagination.currentPage} of {pagination.totalPages}
          </div>
        )}
      </div>

      {/* Main Stream */}
      {isLoading ? (
        <FeedSkeleton />
      ) : posts.length === 0 ? (
        <div className="p-10 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-brand-500/10 text-brand-500 flex items-center justify-center mx-auto">
            <Rss className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Your Feed is Empty</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            Follow creators or share your first post to start connecting with your sphere!
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onPostUpdated={handlePostUpdated}
              onPostDeleted={handlePostDeleted}
            />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-200/60 dark:border-slate-800/60">
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.currentPage <= 1 || isLoading}
            onClick={() => fetchFeed(pagination.currentPage - 1)}
            className="flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </Button>

          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>

          <Button
            variant="outline"
            size="sm"
            disabled={!pagination.hasNextPage || isLoading}
            onClick={() => fetchFeed(pagination.currentPage + 1)}
            className="flex items-center gap-1"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default FeedContainer;
