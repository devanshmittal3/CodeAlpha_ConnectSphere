import * as authService from '../services/authService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { getRefreshCookieOptions, getClearCookieOptions } from '../utils/cookieOptions.js';

export const register = async (req, res, next) => {
  try {
    const { accessToken, refreshToken, user } = await authService.registerUser(req.body);
    res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());
    return sendSuccess(res, 201, 'User registered successfully', { accessToken, user });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { accessToken, refreshToken, user } = await authService.loginUser(req.body);
    res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());
    return sendSuccess(res, 200, 'Logged in successfully', { accessToken, user });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    await authService.logoutUser(req.user?._id);
    res.clearCookie('refreshToken', getClearCookieOptions());
    return sendSuccess(res, 200, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    const { accessToken, refreshToken: newRefreshToken } = await authService.refreshAccessToken(token);
    res.cookie('refreshToken', newRefreshToken, getRefreshCookieOptions());
    return sendSuccess(res, 200, 'Token refreshed successfully', { accessToken });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user._id);
    return sendSuccess(res, 200, 'User profile retrieved successfully', user);
  } catch (error) {
    next(error);
  }
};
