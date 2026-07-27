import apiClient from './apiClient.js';

/**
 * Fetches user profile by username.
 */
export const getProfileByUsername = async (username) => {
  const response = await apiClient.get(`/users/${username}`);
  return response.data;
};

/**
 * Updates current user profile details.
 */
export const updateProfile = async (profileData) => {
  const response = await apiClient.patch('/users/profile', profileData);
  return response.data;
};

/**
 * Fetches suggested users to follow.
 */
export const getSuggestedUsers = async () => {
  const response = await apiClient.get('/users/suggestions');
  return response.data;
};

/**
 * Follows a user by ID.
 */
export const followUser = async (userId) => {
  const response = await apiClient.post(`/users/${userId}/follow`);
  return response.data;
};

/**
 * Unfollows a user by ID.
 */
export const unfollowUser = async (userId) => {
  const response = await apiClient.delete(`/users/${userId}/follow`);
  return response.data;
};

/**
 * Fetches followers list of a specified user.
 */
export const getFollowers = async (username) => {
  const response = await apiClient.get(`/users/${username}/followers`);
  return response.data;
};

/**
 * Fetches following list of a specified user.
 */
export const getFollowing = async (username) => {
  const response = await apiClient.get(`/users/${username}/following`);
  return response.data;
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
