import React from 'react';
import { TrendingUp } from 'lucide-react';
import SuggestedUsersWidget from '../profile/SuggestedUsersWidget.jsx';

/**
 * Right-side panel highlighting trending topics and live suggested user accounts.
 */
const RightPanel = () => {
  const trendingTopics = [
    { tag: '#MERNStack', posts: '14.2K posts', category: 'Technology' },
    { tag: '#CodeAlpha', posts: '5.8K posts', category: 'Internship' },
    { tag: '#React18', posts: '28.9K posts', category: 'Frontend' },
    { tag: '#TailwindCSS', posts: '19.4K posts', category: 'Design' },
  ];

  return (
    <aside className="sticky top-24 space-y-6">
      {/* Trending Topics Card */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
            <TrendingUp className="w-4 h-4 text-brand-500" />
            <span>Trending in Tech</span>
          </div>
          <span className="text-xs text-brand-500 hover:underline cursor-pointer font-medium">View all</span>
        </div>
        <div className="space-y-3.5">
          {trendingTopics.map((item) => (
            <div key={item.tag} className="group cursor-pointer">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{item.category}</div>
              <div className="font-bold text-sm text-slate-800 dark:text-slate-200 group-hover:text-brand-500 transition-colors">
                {item.tag}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{item.posts}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Suggested Users Widget */}
      <SuggestedUsersWidget limit={5} />
    </aside>
  );
};

export default RightPanel;
