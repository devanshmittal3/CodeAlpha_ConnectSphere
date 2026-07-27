import jwt from 'jsonwebtoken';
import crypto from 'crypto';

/**
 * Generates a short-lived JWT Access Token (default: 15m).
 * @param {string} userId - The MongoDB User ID
 * @returns {string} Signed access token string
 */
export const generateAccessToken = (userId) => {
  const secret = process.env.JWT_ACCESS_SECRET || 'connectsphere_dev_access_secret_key_1234567890abcdef';
  const expiresIn = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
  return jwt.sign({ id: userId, jti: crypto.randomUUID() }, secret, { expiresIn });
};

/**
 * Generates a long-lived JWT Refresh Token (default: 7d).
 * @param {string} userId - The MongoDB User ID
 * @returns {string} Signed refresh token string
 */
export const generateRefreshToken = (userId) => {
  const secret = process.env.JWT_REFRESH_SECRET || 'connectsphere_dev_refresh_secret_key_0987654321fedcba';
  const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
  return jwt.sign({ id: userId, jti: crypto.randomUUID() }, secret, { expiresIn });
};

/**
 * Verifies a JWT token against a specified secret.
 * @param {string} token - The JWT string to verify
 * @param {string} secret - The secret key used for verification
 * @returns {object} The decoded token payload
 * @throws {Error} If token is expired or invalid
 */
export const verifyToken = (token, secret) => {
  return jwt.verify(token, secret);
};
