import React from 'react';
import PostCard from '../post/PostCard.jsx';
import { Sparkles, MessageSquarePlus } from 'lucide-react';

/**
 * Main feed container displaying mock posts for Phase 1 UI verification.
 */
const FeedContainer = ({ apiStatus }) => {
  // Phase 1 Mock Demonstration Posts to wow the user with visual excellence
  const mockPosts = [
    {
      id: 'post-1',
      author: {
        name: 'Sarah Jenkins',
        handle: '@sarah_dev',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
      },
      timeAgo: '2h ago',
      content: 'Just deployed the foundation for #ConnectSphere! Proud of our clean MERN Stack architecture, responsive Vite + Tailwind design, and MongoDB connection pooling. Excited for Phase 2! 🚀✨',
      mediaUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80',
      likes: 128,
      comments: 34,
      shares: 12,
      isLiked: true,
    },
    {
      id: 'post-2',
      author: {
        name: 'Alex Rivera',
        handle: '@arivera',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
      },
      timeAgo: '4h ago',
      content: 'Design aesthetics matter in modern web applications. Utilizing glassmorphism, HSL tailored color palettes, and micro-animations transforms an MVP into an enterprise-grade experience. What are your favorite Tailwind CSS tricks?',
      likes: 95,
      comments: 18,
      shares: 7,
      isLiked: false,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Create Post Prompt Box Placeholder */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-600 to-brand-accent flex items-center justify-center text-white font-bold text-sm shadow-sm">
          ME
        </div>
        <div className="flex-1 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/70 dark:hover:bg-slate-800 px-4 py-3 rounded-xl text-sm text-slate-400 cursor-pointer transition-colors flex items-center justify-between">
          <span>What is on your mind today?</span>
          <MessageSquarePlus className="w-4 h-4 text-brand-500" />
        </div>
      </div>

      {/* Feed Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2 font-bold text-base text-slate-900 dark:text-white">
          <Sparkles className="w-5 h-5 text-brand-500" />
          <span>For You Feed</span>
        </div>
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Phase 1 Foundation
        </div>
      </div>

      {/* Post Stream */}
      <div className="space-y-6">
        {mockPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
};

export default FeedContainer;
