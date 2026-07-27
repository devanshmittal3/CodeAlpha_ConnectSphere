import User from '../models/User.js';
import AppError from '../utils/appError.js';
import { verifyToken } from '../utils/jwtHelper.js';

/**
 * JWT Authentication guard middleware. Verifies access token and attaches user to req.
 */
export const authenticateJWT = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required. Please log in.', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new AppError('Access token missing.', 401, 'UNAUTHORIZED');
    }

    const secret = process.env.JWT_ACCESS_SECRET || 'connectsphere_dev_access_secret_key_1234567890abcdef';
    
    let decoded;
    try {
      decoded = verifyToken(token, secret);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        throw new AppError('Access token has expired. Please refresh your token.', 401, 'TOKEN_EXPIRED');
      }
      throw new AppError('Invalid access token.', 401, 'TOKEN_INVALID');
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      throw new AppError('The user belonging to this token no longer exists.', 401, 'UNAUTHORIZED');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export const authorizeRole = (...roles) => {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403, 'UNAUTHORIZED'));
    }
    next();
  };
};

/**
 * Optional Auth middleware. Attaches user to req if valid token present, but does not block if unauthenticated.
 */
export const optionalAuth = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return next();
    }

    const secret = process.env.JWT_ACCESS_SECRET || 'connectsphere_dev_access_secret_key_1234567890abcdef';
    let decoded;
    try {
      decoded = verifyToken(token, secret);
    } catch (_err) {
      return next();
    }

    const user = await User.findById(decoded.id);
    if (user) {
      req.user = user;
    }
    next();
  } catch (_error) {
    next();
  }
};

export default authenticateJWT;
