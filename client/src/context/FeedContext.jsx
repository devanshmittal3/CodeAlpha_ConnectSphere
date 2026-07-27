import React, { createContext, useState, useMemo } from 'react';

export const FeedContext = createContext(null);

/**
 * Feed Context Provider placeholder for Phase 5 infinite scroll feed state management.
 */
export const FeedProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // TODO: Phase 5 - Implement feed fetch, optimistic like toggling, and new post prepend
  const value = useMemo(() => ({
    posts,
    loading,
    error,
    setPosts,
    setLoading,
    setError,
  }), [posts, loading, error]);

  return (
    <FeedContext.Provider value={value}>
      {children}
    </FeedContext.Provider>
  );
};

export default FeedContext;
