import User from '../models/User.js';
import AppError from '../utils/appError.js';
import { generateAccessToken, generateRefreshToken, verifyToken } from '../utils/jwtHelper.js';
import { hashRefreshToken } from '../utils/hashHelper.js';

/**
 * Helper to sanitize user object by removing sensitive properties.
 */
const sanitizeUser = (user) => {
  const userObj = user.toObject ? user.toObject() : { ...user };
  delete userObj.password;
  delete userObj.refreshTokenHash;
  return userObj;
};

export const registerUser = async ({ fullName, username, email, password }) => {
  const existingEmail = await User.findOne({ email: email.toLowerCase() });
  if (existingEmail) {
    throw new AppError('An account with this email address already exists.', 409, 'EMAIL_EXISTS');
  }

  const existingUsername = await User.findOne({ username: username.toLowerCase() });
  if (existingUsername) {
    throw new AppError('This username is already taken. Please choose another.', 409, 'USERNAME_EXISTS');
  }

  const user = await User.create({
    fullName,
    username: username.toLowerCase(),
    email: email.toLowerCase(),
    password,
  });

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshTokenHash = hashRefreshToken(refreshToken);
  await user.save({ validateBeforeSave: false });

  return {
    accessToken,
    refreshToken,
    user: sanitizeUser(user),
  };
};

export const loginUser = async ({ emailOrUsername, password }) => {
  const identifier = emailOrUsername.toLowerCase();
  const user = await User.findOne({
    $or: [{ email: identifier }, { username: identifier }],
  }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email/username or password.', 401, 'INVALID_CREDENTIALS');
  }

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshTokenHash = hashRefreshToken(refreshToken);
  await user.save({ validateBeforeSave: false });

  return {
    accessToken,
    refreshToken,
    user: sanitizeUser(user),
  };
};

export const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError('Refresh token is missing. Please log in.', 401, 'UNAUTHORIZED');
  }

  const secret = process.env.JWT_REFRESH_SECRET || 'connectsphere_dev_refresh_secret_key_0987654321fedcba';
  let decoded;
  try {
    decoded = verifyToken(refreshToken, secret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Refresh token has expired. Please log in again.', 401, 'TOKEN_EXPIRED');
    }
    throw new AppError('Invalid refresh token. Please log in again.', 401, 'TOKEN_INVALID');
  }

  const user = await User.findById(decoded.id).select('+refreshTokenHash');
  if (!user) {
    throw new AppError('The user belonging to this refresh token no longer exists.', 401, 'UNAUTHORIZED');
  }

  const incomingHash = hashRefreshToken(refreshToken);
  if (user.refreshTokenHash !== incomingHash) {
    // REUSE DETECTED! Potential security compromise. Invalidate token family by clearing hash in DB.
    user.refreshTokenHash = undefined;
    await user.save({ validateBeforeSave: false });
    throw new AppError('Refresh token reuse detected. For security, all sessions have been logged out.', 401, 'REFRESH_TOKEN_REUSE');
  }

  const newAccessToken = generateAccessToken(user._id);
  const newRefreshToken = generateRefreshToken(user._id);

  user.refreshTokenHash = hashRefreshToken(newRefreshToken);
  await user.save({ validateBeforeSave: false });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

export const logoutUser = async (userId) => {
  if (!userId) {
    return true;
  }
  await User.findByIdAndUpdate(userId, { $unset: { refreshTokenHash: 1 } });
  return true;
};

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404, 'UNAUTHORIZED');
  }
  return sanitizeUser(user);
};
