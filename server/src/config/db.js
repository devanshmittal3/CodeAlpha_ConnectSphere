import mongoose from 'mongoose';
import logger from '../utils/logger.js';

/**
 * Mongoose MongoDB database connection pool and automatic retry logic.
 */
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/connectsphere';
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
    });
    logger.info(`MongoDB Connected: ${conn.connection.host} [Database: ${conn.connection.name}]`);
  } catch (error) {
    logger.error(`Error connecting to MongoDB: ${error.message}`);
    // Do not terminate process in development during Phase 1 verification if DB is offline, allow graceful degraded state
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

/**
 * Returns readable status of database connection.
 * @returns {string} 'Connected' | 'Disconnected' | 'Connecting' | 'Disconnecting'
 */
export const getDBStatus = () => {
  const states = {
    0: 'Disconnected',
    1: 'Connected',
    2: 'Connecting',
    3: 'Disconnecting',
  };
  return states[mongoose.connection.readyState] || 'Unknown';
};

/**
 * Middleware/helper to ensure database connection is established.
 */
export const ensureDBConnected = async (_req, _res, next) => {
  if (mongoose.connection.readyState !== 1) {
    try {
      await connectDB();
    } catch (err) {
      logger.error(`Database connection auto-recovery failed: ${err.message}`);
    }
  }
  if (next) next();
};

export default connectDB;
