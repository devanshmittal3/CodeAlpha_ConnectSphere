import bcrypt from 'bcryptjs';
import crypto from 'crypto';

/**
 * Hashes a plain text password using bcrypt with 12 salt rounds.
 * @param {string} password - The plain text password
 * @returns {Promise<string>} The bcrypt hashed password
 */
export const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
};

/**
 * Compares a candidate plain text password with a stored bcrypt hash.
 * @param {string} plainPassword - The plain text password to check
 * @param {string} hashedPassword - The stored bcrypt hash
 * @returns {Promise<boolean>} True if password matches, false otherwise
 */
export const comparePassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

/**
 * Hashes a refresh token using SHA-256 for secure database storage.
 * @param {string} token - The raw JWT refresh token string
 * @returns {string} The SHA-256 hexadecimal hash
 */
export const hashRefreshToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};
