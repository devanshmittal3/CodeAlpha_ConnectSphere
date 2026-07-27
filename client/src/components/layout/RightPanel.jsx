import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Flame } from 'lucide-react';
import SuggestedUsersWidget from '../profile/SuggestedUsersWidget.jsx';

/**
 * Right-side panel highlighting trending topics and live suggested user accounts.
 */
const RightPanel = () => {
  const navigate = useNavigate();

  const trendingTopics = [
    { tag: '#MERNStack', posts: '14.2K posts', category: 'Technology', query: 'MERN' },
    { tag: '#WebDev', posts: '22.4K posts', category: 'Development', query: 'Web' },
    { tag: '#React18', posts: '28.9K posts', category: 'Frontend', query: 'React' },
    { tag: '#TailwindCSS', posts: '19.4K posts', category: 'Design', query: 'Design' },
    { tag: '#MongoDB', posts: '11.6K posts', category: 'Database', query: 'MongoDB' },
  ];

  const handleTopicClick = (query) => {
    navigate(`/explore?q=${encodeURIComponent(query)}`);
  };

  return (
    <aside className="sticky top-24 space-y-6">
      {/* Trending Topics Card */}
      <div className="p-5 rounded-3xl bg-white dark:bg-surface-cardDark border border-slate-200/80 dark:border-surface-borderDark shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 font-black text-sm text-slate-900 dark:text-white">
            <div className="w-6 h-6 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center">
              <Flame className="w-3.5 h-3.5" />
            </div>
            <span>Trending Topics</span>
          </div>
          <button
            onClick={() => navigate('/explore')}
            className="text-xs text-brand-500 hover:text-brand-600 font-bold hover:underline cursor-pointer"
          >
            Explore all
          </button>
        </div>

        <div className="space-y-3">
          {trendingTopics.map((item) => (
            <div
              key={item.tag}
              onClick={() => handleTopicClick(item.query)}
              className="group p-2.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition-all duration-200"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  {item.category}
                </span>
                <TrendingUp className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-brand-500 transition-colors" />
              </div>
              <div className="font-extrabold text-sm text-slate-800 dark:text-slate-100 group-hover:text-brand-500 transition-colors mt-0.5">
                {item.tag}
              </div>
              <div className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
                {item.posts}
              </div>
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
