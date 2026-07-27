import express from 'express';
import { getDBStatus } from '../config/db.js';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import postRoutes from './postRoutes.js';
import commentRoutes from './commentRoutes.js';
import notificationRoutes from './notificationRoutes.js';

const router = express.Router();

/**
 * @route   GET /api/v1/health
 * @desc    API and Database Health Check Endpoint (Phase 1 Functional Verification)
 * @access  Public
 */
router.get('/health', (_req, res) => {
  const dbStatus = getDBStatus();
  return res.status(200).json({
    status: dbStatus === 'Connected' ? 'ok' : 'degraded',
    database: dbStatus.toLowerCase(),
    uptime: `${Math.floor(process.uptime())}s`,
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

// Mount domain route modules
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/posts', postRoutes);
router.use('/comments', commentRoutes);
router.use('/notifications', notificationRoutes);

export default router;
