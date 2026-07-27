/* eslint-disable no-console */
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from root server .env file
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Validates essential environment variables and fails fast if critical configuration is missing.
 */
export const validateEnv = () => {
  const required = [
    'PORT',
    'MONGODB_URI',
    'CLIENT_URL',
    'JWT_ACCESS_SECRET',
    'JWT_REFRESH_SECRET',
    'JWT_ACCESS_EXPIRES_IN',
    'JWT_REFRESH_EXPIRES_IN',
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    const errorMsg = `CRITICAL CONFIGURATION ERROR: Missing required environment variables: ${missing.join(', ')}`;
    if (process.env.NODE_ENV === 'production') {
      console.error(`❌ ${errorMsg}`);
      throw new Error(errorMsg);
    } else {
      console.warn(`⚠️ [DEV WARNING] ${errorMsg}. Fallback values will be used for missing variables.`);
    }
  }

  // Supply safe default fallbacks for local dev if missing
  process.env.PORT = process.env.PORT || '5000';
  process.env.NODE_ENV = process.env.NODE_ENV || 'development';
  process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/connectsphere';
  process.env.CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
  process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'connectsphere_dev_access_secret_key_1234567890abcdef';
  process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'connectsphere_dev_refresh_secret_key_0987654321fedcba';
  process.env.JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
  process.env.JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
};
