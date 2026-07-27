import express from 'express';
import { authenticateJWT } from '../middlewares/authMiddleware.js';
import validateRequest from '../middlewares/validateMiddleware.js';
import {
  updateCommentSchema,
  commentIdParamSchema,
} from '../validations/engagementValidation.js';
import {
  updateCommentController,
  deleteCommentController,
} from '../controllers/commentController.js';

const router = express.Router();

// Edit comment
router.patch(
  '/:id',
  authenticateJWT,
  validateRequest(commentIdParamSchema),
  validateRequest(updateCommentSchema),
  updateCommentController
);

// Soft delete comment
router.delete(
  '/:id',
  authenticateJWT,
  validateRequest(commentIdParamSchema),
  deleteCommentController
);

export default router;
