import React from 'react';

/**
 * Animated spinner loader component for asynchronous UI states.
 */
const Loader = ({ size = 'md', text = 'Loading...' }) => {
  const sizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center py-8 gap-3">
      <div
        className={`${sizes[size] || sizes.md} rounded-full border-brand-500 border-t-transparent animate-spin`}
      />
      {text && <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 animate-pulse">{text}</p>}
    </div>
  );
};

export default Loader;
