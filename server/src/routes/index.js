import express from 'express';
import { getDBStatus } from '../config/db.js';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import postRoutes from './postRoutes.js';
import notificationRoutes from './notificationRoutes.js';

const router = express.Router();

/**
 * @route   GET /api/v1/health
 * @desc    API and Database Health Check Endpoint (Phase 1 Functional Verification)
 * @access  Public
 */
router.get('/health', (_req, res) => {
  return res.status(200).json({
    success: true,
    message: 'ConnectSphere API Running',
    database: getDBStatus(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// Mount domain route modules
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/posts', postRoutes);
router.use('/notifications', notificationRoutes);

export default router;
