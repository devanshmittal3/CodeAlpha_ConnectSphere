import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Grid, Bookmark, Heart, UserX } from 'lucide-react';
import ProfileHeader from '../components/profile/ProfileHeader.jsx';
import PostCard from '../components/post/PostCard.jsx';
import AuthContext from '../context/AuthContext.jsx';
import { getProfileByUsername } from '../services/userService.js';

const Profile = () => {
  const { username: paramUsername } = useParams();
  const { user: currentUser } = useContext(AuthContext);

  const targetUsername = paramUsername || currentUser?.username;

  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!targetUsername) {
      setIsLoading(false);
      setError('User not found');
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setError(null);

    getProfileByUsername(targetUsername)
      .then((res) => {
        if (isMounted) {
          setProfile(res.data);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err?.response?.data?.message || `User '@${targetUsername}' not found`);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [targetUsername]);

  const handleProfileUpdated = (updatedProfile) => {
    setProfile(updatedProfile);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fadeIn">
        {/* Header Skeleton */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 p-6 space-y-4 animate-pulse">
          <div className="h-44 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="space-y-2">
              <div className="w-40 h-5 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="w-24 h-4 bg-slate-200 dark:bg-slate-800 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 p-12 text-center space-y-4 animate-fadeIn">
        <UserX className="w-16 h-16 stroke-1 mx-auto text-slate-300 dark:text-slate-700" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">User Profile Not Found</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
          The user <span className="font-semibold text-slate-700 dark:text-slate-300">@{targetUsername}</span> does not exist or has been removed.
        </p>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium transition-colors"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const mockUserPost = {
    id: 'user-post-1',
    author: {
      name: profile.fullName,
      handle: `@${profile.username}`,
      avatar: profile.avatar,
    },
    timeAgo: '1d ago',
    content: profile.bio || 'Building scalable social graphs and modern web application UI!',
    likes: 42,
    comments: 7,
    shares: 3,
    isLiked: false,
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <ProfileHeader profile={profile} onProfileUpdated={handleProfileUpdated} />

      {/* Tab Navigation Bar */}
      <div className="flex items-center justify-around border-b border-slate-200/60 dark:border-slate-800/60 bg-white dark:bg-slate-900 rounded-2xl p-1 shadow-sm">
        <button className="flex-1 py-2.5 flex items-center justify-center gap-2 font-bold text-sm text-brand-500 border-b-2 border-brand-500">
          <Grid className="w-4 h-4" />
          <span>Posts</span>
        </button>
        <button className="flex-1 py-2.5 flex items-center justify-center gap-2 font-medium text-sm text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
          <Heart className="w-4 h-4" />
          <span>Likes</span>
        </button>
        <button className="flex-1 py-2.5 flex items-center justify-center gap-2 font-medium text-sm text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
          <Bookmark className="w-4 h-4" />
          <span>Saved</span>
        </button>
      </div>

      {/* User Posts Stream */}
      <div className="space-y-6">
        <PostCard post={mockUserPost} />
      </div>
    </div>
  );
};

export default Profile;
