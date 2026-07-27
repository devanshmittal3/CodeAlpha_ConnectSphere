import express from 'express';
import * as notificationController from '../controllers/notificationController.js';

const router = express.Router();

// Phase 6 Notification Endpoints Placeholders
router.get('/', notificationController.getNotifications);
router.patch('/:id/read', notificationController.markAsRead);

export default router;
