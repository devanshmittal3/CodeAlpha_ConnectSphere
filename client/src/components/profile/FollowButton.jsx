import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, UserCheck, Loader2 } from 'lucide-react';
import Button from '../common/Button.jsx';
import AuthContext from '../../context/AuthContext.jsx';
import { followUser, unfollowUser } from '../../services/userService.js';

/**
 * Reusable Follow/Unfollow Button with Optimistic UI updates and rollback handling.
 */
const FollowButton = ({
  userId,
  initialIsFollowing = false,
  onFollowChange,
  size = 'sm',
  className = '',
}) => {
  const { isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isLoading, setIsLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    setIsFollowing(initialIsFollowing);
  }, [initialIsFollowing]);

  const handleToggleFollow = async (e) => {
    e.stopPropagation();
    e.preventDefault();

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (isLoading || !userId) return;

    // Optimistic UI state update
    const previousState = isFollowing;
    const nextState = !previousState;
    const countDelta = nextState ? 1 : -1;

    setIsFollowing(nextState);
    if (onFollowChange) {
      onFollowChange(nextState, countDelta);
    }

    setIsLoading(true);

    try {
      if (nextState) {
        await followUser(userId);
      } else {
        await unfollowUser(userId);
      }
    } catch (err) {
      // Rollback on failure
      setIsFollowing(previousState);
      if (onFollowChange) {
        onFollowChange(previousState, -countDelta);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <Button
        variant="outline"
        size={size}
        disabled
        className={`min-w-[100px] ${className}`}
      >
        <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
      </Button>
    );
  }

  if (isFollowing) {
    return (
      <Button
        variant={isHovered ? 'secondary' : 'outline'}
        size={size}
        onClick={handleToggleFollow}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`min-w-[100px] border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-red-500 hover:text-red-600 dark:hover:text-red-400 dark:hover:border-red-500 transition-colors ${className}`}
      >
        {isHovered ? (
          <span>Unfollow</span>
        ) : (
          <>
            <UserCheck className="w-4 h-4 text-brand-500" />
            <span>Following</span>
          </>
        )}
      </Button>
    );
  }

  return (
    <Button
      variant="primary"
      size={size}
      onClick={handleToggleFollow}
      className={`min-w-[100px] bg-brand-600 hover:bg-brand-700 text-white font-medium shadow-sm transition-colors ${className}`}
    >
      <UserPlus className="w-4 h-4" />
      <span>Follow</span>
    </Button>
  );
};

export default FollowButton;
