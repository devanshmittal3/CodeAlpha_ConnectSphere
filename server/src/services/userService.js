import mongoose from 'mongoose';
import User from '../models/User.js';
import Follow from '../models/Follow.js';
import AppError from '../utils/appError.js';

/**
 * Sanitizes user object for API responses.
 */
const sanitizeProfile = (user, isFollowing = false, isSelf = false) => {
  const userObj = user.toObject ? user.toObject() : { ...user };
  delete userObj.password;
  delete userObj.refreshTokenHash;
  delete userObj.__v;
  return {
    ...userObj,
    isFollowing: isSelf ? false : Boolean(isFollowing),
    isSelf: Boolean(isSelf),
  };
};

/**
 * Recomputes follower and following counts from the Follow collection for consistency verification.
 * @param {string} userId - The MongoDB User ID
 */
export const recomputeUserCounts = async (userId) => {
  const [followersCount, followingCount] = await Promise.all([
    Follow.countDocuments({ following: userId }),
    Follow.countDocuments({ follower: userId }),
  ]);

  await User.findByIdAndUpdate(userId, {
    followersCount,
    followingCount,
  });

  return { followersCount, followingCount };
};

/**
 * Retrieves a user profile by username.
 */
export const getProfileByUsername = async (username, currentUserId = null) => {
  const user = await User.findOne({ username: username.toLowerCase() });
  if (!user) {
    throw new AppError(`User '@${username}' not found`, 404, 'USER_NOT_FOUND');
  }

  let isFollowing = false;
  let isSelf = false;

  if (currentUserId) {
    isSelf = currentUserId.toString() === user._id.toString();
    if (!isSelf) {
      const followDoc = await Follow.findOne({
        follower: currentUserId,
        following: user._id,
      });
      isFollowing = Boolean(followDoc);
    }
  }

  return sanitizeProfile(user, isFollowing, isSelf);
};

/**
 * Updates editable profile fields for a user.
 */
export const updateUserProfile = async (userId, updateData) => {
  if (updateData.username !== undefined || updateData.email !== undefined) {
    throw new AppError('Username and email are immutable and cannot be modified.', 400, 'IMMUTABLE_FIELD');
  }

  const allowedFields = ['fullName', 'bio', 'location', 'website', 'avatar', 'coverImage'];
  const filteredData = {};

  Object.keys(updateData).forEach((key) => {
    if (allowedFields.includes(key)) {
      filteredData[key] = updateData[key];
    }
  });

  if (filteredData.website && filteredData.website.trim() !== '' && !/^https?:\/\//i.test(filteredData.website.trim())) {
    filteredData.website = `https://${filteredData.website.trim()}`;
  }

  const updatedUser = await User.findByIdAndUpdate(userId, filteredData, {
    new: true,
    runValidators: true,
  });

  if (!updatedUser) {
    throw new AppError('User profile not found.', 404, 'USER_NOT_FOUND');
  }

  return sanitizeProfile(updatedUser, false, true);
};

/**
 * Updates account settings for a user.
 */
export const updateUserAccount = async (userId, updateData) => {
  if (updateData.username !== undefined || updateData.email !== undefined) {
    throw new AppError('Username and email are immutable and cannot be modified.', 400, 'IMMUTABLE_FIELD');
  }

  return updateUserProfile(userId, updateData);
};

/**
 * Follows a user with MongoDB transaction and standalone fallback.
 */
export const followUser = async (followerId, targetUserId) => {
  if (followerId.toString() === targetUserId.toString()) {
    throw new AppError('You cannot follow yourself.', 400, 'SELF_FOLLOW_PROHIBITED');
  }

  const targetUser = await User.findById(targetUserId);
  if (!targetUser) {
    throw new AppError('User to follow not found.', 404, 'USER_NOT_FOUND');
  }

  const existingFollow = await Follow.findOne({
    follower: followerId,
    following: targetUserId,
  });

  if (existingFollow) {
    throw new AppError('You are already following this user.', 409, 'DUPLICATE_FOLLOW');
  }

  // Attempt transaction execution
  let transactionSupported = true;
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    await Follow.create([{ follower: followerId, following: targetUserId }], { session });
    await User.findByIdAndUpdate(followerId, { $inc: { followingCount: 1 } }, { session });
    await User.findByIdAndUpdate(targetUserId, { $inc: { followersCount: 1 } }, { session });

    await session.commitTransaction();
  } catch (txError) {
    await session.abortTransaction();
    // If transactions are not supported on standalone mongo node, fallback to atomic queries
    if (txError.message && (txError.message.includes('Transaction') || txError.message.includes('replica set'))) {
      transactionSupported = false;
    } else {
      throw txError;
    }
  } finally {
    session.endSession();
  }

  if (!transactionSupported) {
    await Follow.create({ follower: followerId, following: targetUserId });
    await User.findByIdAndUpdate(followerId, { $inc: { followingCount: 1 } });
    await User.findByIdAndUpdate(targetUserId, { $inc: { followersCount: 1 } });
  }

  const updatedTargetUser = await User.findById(targetUserId);
  return {
    user: sanitizeProfile(updatedTargetUser, true, false),
    followersCount: updatedTargetUser.followersCount,
    isFollowing: true,
  };
};

/**
 * Unfollows a user with MongoDB transaction and standalone fallback.
 */
export const unfollowUser = async (followerId, targetUserId) => {
  if (followerId.toString() === targetUserId.toString()) {
    throw new AppError('You cannot unfollow yourself.', 400, 'INVALID_OPERATION');
  }

  const existingFollow = await Follow.findOne({
    follower: followerId,
    following: targetUserId,
  });

  if (!existingFollow) {
    throw new AppError('You are not following this user.', 400, 'NOT_FOLLOWING');
  }

  let transactionSupported = true;
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    await Follow.deleteOne({ _id: existingFollow._id }, { session });
    await User.findByIdAndUpdate(followerId, { $inc: { followingCount: -1 } }, { session });
    await User.findByIdAndUpdate(targetUserId, { $inc: { followersCount: -1 } }, { session });

    await session.commitTransaction();
  } catch (txError) {
    await session.abortTransaction();
    if (txError.message && (txError.message.includes('Transaction') || txError.message.includes('replica set'))) {
      transactionSupported = false;
    } else {
      throw txError;
    }
  } finally {
    session.endSession();
  }

  if (!transactionSupported) {
    await Follow.deleteOne({ _id: existingFollow._id });
    await User.findByIdAndUpdate(followerId, { $inc: { followingCount: -1 } });
    await User.findByIdAndUpdate(targetUserId, { $inc: { followersCount: -1 } });
  }

  const updatedTargetUser = await User.findById(targetUserId);
  return {
    user: sanitizeProfile(updatedTargetUser, false, false),
    followersCount: updatedTargetUser ? updatedTargetUser.followersCount : 0,
    isFollowing: false,
  };
};

/**
 * Retrieves the followers list of a specified user.
 */
export const getFollowers = async (username, currentUserId = null) => {
  const user = await User.findOne({ username: username.toLowerCase() });
  if (!user) {
    throw new AppError(`User '@${username}' not found`, 404, 'USER_NOT_FOUND');
  }

  const followDocs = await Follow.find({ following: user._id })
    .populate('follower', 'fullName username avatar bio followersCount followingCount')
    .sort({ createdAt: -1 });

  let currentUserFollowingIds = new Set();
  if (currentUserId) {
    const userFollowing = await Follow.find({ follower: currentUserId }).select('following');
    currentUserFollowingIds = new Set(userFollowing.map((f) => f.following.toString()));
  }

  const followersList = followDocs
    .filter((doc) => Boolean(doc.follower))
    .map((doc) => {
      const followerObj = doc.follower.toObject();
      const isFollowing = currentUserId
        ? currentUserFollowingIds.has(followerObj._id.toString())
        : false;
      const isSelf = currentUserId ? currentUserId.toString() === followerObj._id.toString() : false;
      return {
        ...followerObj,
        isFollowing,
        isSelf,
      };
    });

  return followersList;
};

/**
 * Retrieves the following list of a specified user.
 */
export const getFollowing = async (username, currentUserId = null) => {
  const user = await User.findOne({ username: username.toLowerCase() });
  if (!user) {
    throw new AppError(`User '@${username}' not found`, 404, 'USER_NOT_FOUND');
  }

  const followDocs = await Follow.find({ follower: user._id })
    .populate('following', 'fullName username avatar bio followersCount followingCount')
    .sort({ createdAt: -1 });

  let currentUserFollowingIds = new Set();
  if (currentUserId) {
    const userFollowing = await Follow.find({ follower: currentUserId }).select('following');
    currentUserFollowingIds = new Set(userFollowing.map((f) => f.following.toString()));
  }

  const followingList = followDocs
    .filter((doc) => Boolean(doc.following))
    .map((doc) => {
      const followingObj = doc.following.toObject();
      const isFollowing = currentUserId
        ? currentUserFollowingIds.has(followingObj._id.toString())
        : false;
      const isSelf = currentUserId ? currentUserId.toString() === followingObj._id.toString() : false;
      return {
        ...followingObj,
        isFollowing,
        isSelf,
      };
    });

  return followingList;
};

/**
 * Retrieves suggested users to follow.
 */
export const getSuggestedUsers = async (currentUserId) => {
  const userFollowings = await Follow.find({ follower: currentUserId }).select('following');
  const followedUserIds = userFollowings.map((f) => f.following);

  const excludedIds = [currentUserId, ...followedUserIds];

  const suggestedUsers = await User.find({
    _id: { $nin: excludedIds },
  })
    .select('fullName username avatar bio location followersCount followingCount')
    .sort({ followersCount: -1 })
    .limit(10);

  return suggestedUsers.map((user) => ({
    ...user.toObject(),
    isFollowing: false,
    isSelf: false,
  }));
};
