import React from 'react';

/**
 * Reusable user Avatar component with fallback initials and online status indicator.
 */
const Avatar = ({ src, alt = 'User Avatar', size = 'md', isOnline = false, className = '' }) => {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-20 h-20 text-2xl',
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <div className={`relative inline-block h-fit shrink-0 ${className}`}>
      {src ? (
        <img
          src={src}
          alt={alt}
          className={`${sizes[size] || sizes.md} rounded-full object-cover border-2 border-white dark:border-slate-800 shadow-sm`}
        />
      ) : (
        <div
          className={`${sizes[size] || sizes.md} rounded-full bg-gradient-to-tr from-brand-600 to-brand-accent flex items-center justify-center font-bold text-white border-2 border-white dark:border-slate-800 shadow-sm`}
        >
          {getInitials(alt)}
        </div>
      )}
      {isOnline && (
        <span className="absolute bottom-0 right-0 block w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
      )}
    </div>
  );
};

export default Avatar;
