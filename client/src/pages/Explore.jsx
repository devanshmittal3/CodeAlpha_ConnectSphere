import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, Sparkles, Rss, Search, X } from 'lucide-react';
import PostCard from '../components/post/PostCard.jsx';
import { getFeedPosts } from '../services/postService.js';

const ExploreSkeleton = () => (
  <div className="space-y-4">
    {[1, 2, 3].map((n) => (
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

/**
 * Dynamic Explore & Discover page view fetching real MongoDB community posts.
 */
const Explore = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';

  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Technology', 'UI/UX Design', 'Backend API', 'React 18', 'DevOps'];

  const fetchExplorePosts = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getFeedPosts(1, 30);
      setPosts(response.data || []);
    } catch (_err) {
      setPosts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExplorePosts();
  }, [fetchExplorePosts]);

  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) => prev.map((p) => (p._id === updatedPost._id ? updatedPost : p)));
  };

  const handlePostDeleted = (deletedId) => {
    setPosts((prev) => prev.filter((p) => p._id !== deletedId));
  };

  // Filter posts based on search query or active category
  const filteredPosts = posts.filter((post) => {
    const contentText = (post.content || '').toLowerCase();
    const authorName = (post.author?.fullName || '').toLowerCase();
    const authorUser = (post.author?.username || '').toLowerCase();

    // 1. Search Query Filter if active
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim().replace(/^#/, '');
      const matchesSearch =
        contentText.includes(q) || authorName.includes(q) || authorUser.includes(q);
      if (!matchesSearch) return false;
    }

    // 2. Category Filter if active
    if (activeCategory === 'All') return true;
    const cat = activeCategory.toLowerCase();
    return (
      contentText.includes(cat) ||
      (cat === 'technology' && (contentText.includes('tech') || contentText.includes('code') || contentText.includes('developer'))) ||
      (cat === 'ui/ux design' && (contentText.includes('ui') || contentText.includes('ux') || contentText.includes('design') || contentText.includes('figma'))) ||
      (cat === 'backend api' && (contentText.includes('node') || contentText.includes('express') || contentText.includes('mongo') || contentText.includes('api'))) ||
      (cat === 'react 18' && (contentText.includes('react') || contentText.includes('ui') || contentText.includes('frontend'))) ||
      (cat === 'devops' && (contentText.includes('docker') || contentText.includes('cloud') || contentText.includes('ci/cd') || contentText.includes('render')))
    );
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-tr from-brand-600 via-brand-500 to-indigo-600 text-white shadow-lg space-y-2 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center gap-2 font-black text-xl">
          <Compass className="w-6 h-6 animate-spin-slow" />
          <span>Discover ConnectSphere</span>
        </div>
        <p className="text-sm text-brand-100 max-w-xl leading-relaxed">
          Explore trending developer discussions, system architecture insights, and community highlights live from MongoDB.
        </p>
      </div>

      {/* Search Filter Active Banner */}
      {searchQuery && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-brand-500/10 border border-brand-500/30 text-brand-600 dark:text-brand-300 text-xs font-bold animate-fadeIn">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-brand-500" />
            <span>Search Query Active: "{searchQuery}"</span>
          </div>
          <button
            onClick={() => setSearchParams({})}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-rose-500 shadow-sm border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear Filter</span>
          </button>
        </div>
      )}

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 ${
              activeCategory === cat
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm scale-105'
                : 'bg-white dark:bg-surface-cardDark text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-surface-borderDark hover:border-brand-500'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Explore Stream Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2 font-bold text-base text-slate-900 dark:text-white">
          <Sparkles className="w-5 h-5 text-brand-500" />
          <span>
            {searchQuery
              ? `Results for "${searchQuery}"`
              : activeCategory === 'All'
              ? 'Trending Community Feed'
              : `${activeCategory} Feed`}
          </span>
        </div>
        <span className="text-xs font-semibold text-slate-400">
          {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'}
        </span>
      </div>

      {/* Explore Posts Stream */}
      {isLoading ? (
        <ExploreSkeleton />
      ) : filteredPosts.length === 0 ? (
        <div className="p-10 rounded-3xl bg-white dark:bg-surface-cardDark border border-slate-200/80 dark:border-surface-borderDark text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-brand-500/10 text-brand-500 flex items-center justify-center mx-auto">
            <Rss className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No posts found {searchQuery ? `matching "${searchQuery}"` : `in ${activeCategory}`}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            Try clearing your search query or switching category to 'All'!
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredPosts.map((post) => (
            <PostCard
              key={post._id || post.id}
              post={post}
              onPostUpdated={handlePostUpdated}
              onPostDeleted={handlePostDeleted}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Explore;
