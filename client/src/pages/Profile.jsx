import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Grid, Bookmark, Heart, UserX, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import ProfileHeader from '../components/profile/ProfileHeader.jsx';
import PostCard from '../components/post/PostCard.jsx';
import Button from '../components/common/Button.jsx';
import AuthContext from '../context/AuthContext.jsx';
import { getProfileByUsername } from '../services/userService.js';
import { getUserPosts } from '../services/postService.js';

const Profile = () => {
  const { username: paramUsername } = useParams();
  const { user: currentUser } = useContext(AuthContext);

  const targetUsername = paramUsername || currentUser?.username;

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, hasNextPage: false });
  const [isLoading, setIsLoading] = useState(true);
  const [isPostsLoading, setIsPostsLoading] = useState(true);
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

  const fetchUserPosts = useCallback((pageToLoad = 1) => {
    if (!targetUsername) return;
    setIsPostsLoading(true);

    getUserPosts(targetUsername, pageToLoad, 10)
      .then((res) => {
        setPosts(res.data || []);
        setPagination(res.pagination || { page: pageToLoad, totalPages: 1, hasNextPage: false });
      })
      .catch((_err) => {
        setPosts([]);
      })
      .finally(() => {
        setIsPostsLoading(false);
      });
  }, [targetUsername]);

  useEffect(() => {
    if (profile) {
      fetchUserPosts(1);
    }
  }, [profile, fetchUserPosts]);

  const handleProfileUpdated = (updatedProfile) => {
    setProfile(updatedProfile);
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) => prev.map((p) => (p._id === updatedPost._id ? updatedPost : p)));
  };

  const handlePostDeleted = (deletedId) => {
    setPosts((prev) => prev.filter((p) => p._id !== deletedId));
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fadeIn">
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

  return (
    <div className="space-y-6 animate-fadeIn">
      <ProfileHeader profile={profile} onProfileUpdated={handleProfileUpdated} />

      {/* Navigation Tabs */}
      <div className="flex items-center justify-around border-b border-slate-200/60 dark:border-slate-800/60 bg-white dark:bg-slate-900 rounded-2xl p-1 shadow-sm">
        <button className="flex-1 py-2.5 flex items-center justify-center gap-2 font-bold text-sm text-brand-500 border-b-2 border-brand-500">
          <Grid className="w-4 h-4" />
          <span>Posts</span>
        </button>
        <button className="flex-1 py-2.5 flex items-center justify-center gap-2 font-medium text-sm text-slate-400 cursor-not-allowed opacity-60">
          <Heart className="w-4 h-4" />
          <span>Likes</span>
        </button>
        <button className="flex-1 py-2.5 flex items-center justify-center gap-2 font-medium text-sm text-slate-400 cursor-not-allowed opacity-60">
          <Bookmark className="w-4 h-4" />
          <span>Saved</span>
        </button>
      </div>

      {/* User Posts Stream */}
      {isPostsLoading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-4 animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-2 flex-1">
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                  <div className="h-2.5 bg-slate-100 dark:bg-slate-800/60 rounded w-1/4" />
                </div>
              </div>
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="p-10 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No Posts Yet</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            @{profile.username} has not published any posts yet.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onPostUpdated={handlePostUpdated}
              onPostDeleted={handlePostDeleted}
            />
          ))}

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-200/60 dark:border-slate-800/60">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.currentPage <= 1 || isPostsLoading}
                onClick={() => fetchUserPosts(pagination.currentPage - 1)}
                className="flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </Button>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={!pagination.hasNextPage || isPostsLoading}
                onClick={() => fetchUserPosts(pagination.currentPage + 1)}
                className="flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Profile;
