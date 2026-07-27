import React, { useState, useContext, useEffect } from 'react';
import { MapPin, Link as LinkIcon, Calendar, Edit3 } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import Button from '../common/Button.jsx';
import FollowButton from './FollowButton.jsx';
import EditProfileModal from './EditProfileModal.jsx';
import FollowersModal from './FollowersModal.jsx';
import FollowingModal from './FollowingModal.jsx';
import AuthContext from '../../context/AuthContext.jsx';

const ProfileHeader = ({ profile, onProfileUpdated }) => {
  const { user: currentUser } = useContext(AuthContext);

  const [followersCount, setFollowersCount] = useState(profile?.followersCount || 0);
  const [followingCount, setFollowingCount] = useState(profile?.followingCount || 0);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isFollowersModalOpen, setIsFollowersModalOpen] = useState(false);
  const [isFollowingModalOpen, setIsFollowingModalOpen] = useState(false);

  useEffect(() => {
    if (profile) {
      setFollowersCount(profile.followersCount || 0);
      setFollowingCount(profile.followingCount || 0);
    }
  }, [profile]);

  if (!profile) return null;

  const isSelf = Boolean(
    profile.isSelf || (currentUser && currentUser._id === profile._id) || (currentUser && currentUser.username === profile.username)
  );

  const joinDate = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      })
    : 'July 2026';

  const handleFollowChange = (_nextIsFollowing, countDelta) => {
    setFollowersCount((prev) => Math.max(0, prev + countDelta));
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm overflow-hidden animate-fadeIn">
      {/* Cover Photo Banner */}
      <div className="h-44 sm:h-52 bg-slate-200 dark:bg-slate-800 relative overflow-hidden">
        {profile.coverImage ? (
          <img
            src={profile.coverImage}
            alt={`${profile.username}'s cover`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-brand-600 via-brand-500 to-indigo-600" />
        )}
      </div>

      {/* Profile Details Container */}
      <div className="px-6 pb-6 relative">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-4">
          <div className="flex items-end gap-4">
            <Avatar
              src={profile.avatar}
              alt={profile.fullName || profile.username}
              size="xl"
              className="border-4 border-white dark:border-slate-900 shadow-xl shrink-0"
            />
            <div className="mb-1">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                {profile.fullName}
              </h1>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                @{profile.username}
              </p>
            </div>
          </div>

          <div className="self-start sm:self-end">
            {isSelf ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditModalOpen(true)}
                className="border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Profile</span>
              </Button>
            ) : (
              <FollowButton
                userId={profile._id}
                initialIsFollowing={profile.isFollowing}
                onFollowChange={handleFollowChange}
                size="md"
              />
            )}
          </div>
        </div>

        {/* Bio */}
        {profile.bio && (
          <p className="text-sm text-slate-700 dark:text-slate-300 max-w-2xl leading-relaxed mb-4 whitespace-pre-line">
            {profile.bio}
          </p>
        )}

        {/* Metadata Links */}
        <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-xs text-slate-500 dark:text-slate-400 mb-6">
          {profile.location && (
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <span>{profile.location}</span>
            </div>
          )}

          {profile.website && (
            <div className="flex items-center gap-1.5">
              <LinkIcon className="w-4 h-4 text-brand-500 shrink-0" />
              <a
                href={profile.website}
                target="_blank"
                rel="noreferrer"
                className="text-brand-500 hover:underline truncate max-w-[200px]"
              >
                {profile.website.replace(/^https?:\/\//i, '')}
              </a>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Joined {joinDate}</span>
          </div>
        </div>

        {/* Counters & Modals Triggers */}
        <div className="flex items-center gap-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-sm">
          <button
            onClick={() => setIsFollowersModalOpen(true)}
            className="group flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <span className="font-bold text-slate-900 dark:text-white group-hover:text-brand-500">
              {followersCount}
            </span>
            <span>Followers</span>
          </button>

          <button
            onClick={() => setIsFollowingModalOpen(true)}
            className="group flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <span className="font-bold text-slate-900 dark:text-white group-hover:text-brand-500">
              {followingCount}
            </span>
            <span>Following</span>
          </button>
        </div>
      </div>

      {/* Modals */}
      {isSelf && (
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onProfileUpdated={onProfileUpdated}
        />
      )}

      <FollowersModal
        isOpen={isFollowersModalOpen}
        onClose={() => setIsFollowersModalOpen(false)}
        username={profile.username}
      />

      <FollowingModal
        isOpen={isFollowingModalOpen}
        onClose={() => setIsFollowingModalOpen(false)}
        username={profile.username}
      />
    </div>
  );
};

export default ProfileHeader;
