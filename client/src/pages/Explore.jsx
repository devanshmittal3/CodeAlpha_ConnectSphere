import React from 'react';
import { Compass } from 'lucide-react';
import PostCard from '../components/post/PostCard.jsx';

/**
 * Explore & Discover page view for trending content and algorithmic feeds.
 */
const Explore = () => {
  const explorePosts = [
    {
      id: 'explore-1',
      author: {
        name: 'TechAlpha Official',
        handle: '@codealpha_tech',
        avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80',
      },
      timeAgo: '6h ago',
      content: 'Welcome to the CodeAlpha Full Stack Development Internship Task 2! ConnectSphere represents an enterprise-level social media platform built from scratch with MERN stack best practices.',
      mediaUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
      likes: 412,
      comments: 89,
      shares: 64,
      isLiked: false,
    },
  ];

  const categories = ['All', 'Technology', 'UI/UX Design', 'Backend API', 'React 18', 'DevOps'];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-tr from-brand-600 via-brand-500 to-indigo-600 text-white shadow-lg space-y-2">
        <div className="flex items-center gap-2 font-black text-xl">
          <Compass className="w-6 h-6 animate-spin-slow" />
          <span>Discover ConnectSphere</span>
        </div>
        <p className="text-sm text-brand-100 max-w-xl">
          Explore trending discussions, developer insights, and community highlights curated by our algorithmic engine.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat, idx) => (
          <button
            key={cat}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
              idx === 0
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-800/60 hover:border-brand-500'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Explore Stream */}
      <div className="space-y-6">
        {explorePosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
};

export default Explore;
