import apiClient from './apiClient.js';

/**
 * Fetches user profile by username.
 */
export const getProfileByUsername = async (username) => {
  return apiClient.get(`/users/${username}`);
};

/**
 * Updates current user profile details.
 */
export const updateProfile = async (profileData) => {
  return apiClient.patch('/users/profile', profileData);
};

/**
 * Fetches suggested users to follow.
 */
export const getSuggestedUsers = async () => {
  return apiClient.get('/users/suggestions');
};

/**
 * Follows a user by ID.
 */
export const followUser = async (userId) => {
  return apiClient.post(`/users/${userId}/follow`);
};

/**
 * Unfollows a user by ID.
 */
export const unfollowUser = async (userId) => {
  return apiClient.delete(`/users/${userId}/follow`);
};

/**
 * Fetches followers list of a specified user.
 */
export const getFollowers = async (username) => {
  return apiClient.get(`/users/${username}/followers`);
};

/**
 * Fetches following list of a specified user.
 */
export const getFollowing = async (username) => {
  return apiClient.get(`/users/${username}/following`);
};

const userService = {
  getProfileByUsername,
  updateProfile,
  getSuggestedUsers,
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
};

export default userService;
