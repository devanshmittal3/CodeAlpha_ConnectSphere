import React from 'react';
import { Code2, Heart } from 'lucide-react';

/**
 * Application footer with copyright and internship project attribution.
 */
const Footer = () => {
  return (
    <footer className="mt-auto py-6 border-t border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm text-center">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5 font-medium">
          <span>Built with</span>
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" />
          <span>for</span>
          <span className="font-bold text-slate-800 dark:text-slate-200">CodeAlpha Internship Task 2</span>
        </div>

        <div className="flex items-center gap-6">
          <a href="#privacy" className="hover:text-brand-500 transition-colors">Privacy Policy</a>
          <a href="#terms" className="hover:text-brand-500 transition-colors">Terms of Service</a>
          <a href="#api" className="hover:text-brand-500 transition-colors">API Docs</a>
        </div>

        <div className="flex items-center gap-2 text-slate-400">
          <Code2 className="w-4 h-4 text-brand-500" />
          <span>ConnectSphere v1.0.0</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
