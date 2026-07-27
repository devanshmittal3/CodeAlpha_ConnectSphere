import { sendSuccess } from '../utils/apiResponse.js';
import * as userService from '../services/userService.js';

/**
 * @route   GET /api/v1/users/:username
 * @desc    Retrieves a user profile by username
 * @access  Public (Optional Auth to compute isFollowing)
 */
export const getProfile = async (req, res, next) => {
  try {
    const currentUserId = req.user ? req.user.id : null;
    const profile = await userService.getProfileByUsername(req.params.username, currentUserId);
    return sendSuccess(res, 200, 'User profile retrieved successfully', profile);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/v1/users/profile
 * @desc    Updates profile fields (fullName, bio, location, website, avatar, coverImage)
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const updatedProfile = await userService.updateUserProfile(req.user.id, req.body);
    return sendSuccess(res, 200, 'Profile updated successfully', updatedProfile);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/v1/users/account
 * @desc    Updates account settings
 * @access  Private
 */
export const updateAccount = async (req, res, next) => {
  try {
    const updatedProfile = await userService.updateUserAccount(req.user.id, req.body);
    return sendSuccess(res, 200, 'Account settings updated successfully', updatedProfile);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/v1/users/:id/follow
 * @desc    Follows a user by ID
 * @access  Private
 */
export const followUser = async (req, res, next) => {
  try {
    const result = await userService.followUser(req.user.id, req.params.id);
    return sendSuccess(res, 200, 'User followed successfully', result);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/v1/users/:id/follow
 * @desc    Unfollows a user by ID
 * @access  Private
 */
export const unfollowUser = async (req, res, next) => {
  try {
    const result = await userService.unfollowUser(req.user.id, req.params.id);
    return sendSuccess(res, 200, 'User unfollowed successfully', result);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/users/:username/followers
 * @desc    Retrieves followers list of a specified user
 * @access  Public (Optional Auth to compute isFollowing)
 */
export const getFollowers = async (req, res, next) => {
  try {
    const currentUserId = req.user ? req.user.id : null;
    const followers = await userService.getFollowers(req.params.username, currentUserId);
    return sendSuccess(res, 200, 'Followers retrieved successfully', followers);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/users/:username/following
 * @desc    Retrieves following list of a specified user
 * @access  Public (Optional Auth to compute isFollowing)
 */
export const getFollowing = async (req, res, next) => {
  try {
    const currentUserId = req.user ? req.user.id : null;
    const following = await userService.getFollowing(req.params.username, currentUserId);
    return sendSuccess(res, 200, 'Following list retrieved successfully', following);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/users/suggestions
 * @desc    Retrieves suggested users to follow
 * @access  Private
 */
export const getSuggestedUsers = async (req, res, next) => {
  try {
    const suggestions = await userService.getSuggestedUsers(req.user.id);
    return sendSuccess(res, 200, 'Suggested users retrieved successfully', suggestions);
  } catch (error) {
    next(error);
  }
};
