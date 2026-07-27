import React, { useState } from 'react';
import { User, Image as ImageIcon } from 'lucide-react';

/**
 * Image component supporting lazy loading, smooth fade-in, and automatic fallback.
 */
const ImageWithFallback = ({
  src,
  alt = 'Image',
  className = '',
  isAvatar = false,
  fallbackSrc,
  ...props
}) => {
  const [hasError, setHasError] = useState(!src);
  const [isLoaded, setIsLoaded] = useState(false);

  const handleError = () => {
    setHasError(true);
  };

  const handleLoad = () => {
    setIsLoaded(true);
  };

  if (hasError || !src) {
    if (fallbackSrc) {
      return (
        <img
          src={fallbackSrc}
          alt={alt}
          className={`${className}`}
          loading="lazy"
          {...props}
        />
      );
    }

    if (isAvatar) {
      return (
        <div
          className={`flex items-center justify-center bg-slate-800 text-slate-400 font-medium ${className}`}
          aria-label={alt}
        >
          <User className="w-1/2 h-1/2" />
        </div>
      );
    }

    return (
      <div
        className={`flex items-center justify-center bg-slate-800/60 text-slate-500 rounded-xl p-4 ${className}`}
        aria-label={alt}
      >
        <ImageIcon size={24} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={handleError}
      onLoad={handleLoad}
      className={`transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'} ${className}`}
      {...props}
    />
  );
};

export default React.memo(ImageWithFallback);
