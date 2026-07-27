import React from 'react';

/**
 * Standardized Card wrapper component with sleek border and glassmorphism support.
 */
const Card = ({ children, className = '', hover = false }) => {
  return (
    <div
      className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 shadow-sm transition-all duration-200 ${
        hover ? 'hover:shadow-md hover:border-brand-500/30' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
