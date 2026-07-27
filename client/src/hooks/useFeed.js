import { useContext } from 'react';
import { FeedContext } from '../context/FeedContext.jsx';

/**
 * Custom hook to access feed posts and pagination state.
 */
export const useFeed = () => {
  const context = useContext(FeedContext);
  if (!context) {
    throw new Error('useFeed must be used within a FeedProvider');
  }
  return context;
};

export default useFeed;
