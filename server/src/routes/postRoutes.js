import express from 'express';
import { authenticateJWT, optionalAuth } from '../middlewares/authMiddleware.js';
import validateRequest from '../middlewares/validateMiddleware.js';
import {
  createPostSchema,
  updatePostSchema,
  postIdParamSchema,
  feedQuerySchema,
} from '../validations/postValidation.js';
import {
  createCommentSchema,
  engagementQuerySchema,
} from '../validations/engagementValidation.js';
import {
  createPostController,
  getFeedController,
  getPostByIdController,
  updatePostController,
  deletePostController,
} from '../controllers/postController.js';
import {
  createCommentController,
  getPostCommentsController,
} from '../controllers/commentController.js';
import {
  likePostController,
  unlikePostController,
  getPostLikesController,
} from '../controllers/likeController.js';

const router = express.Router();

// Create new post
router.post('/', authenticateJWT, validateRequest(createPostSchema), createPostController);

// Get paginated feed posts
router.get('/feed', authenticateJWT, validateRequest(feedQuerySchema), getFeedController);

// Get single post by ID
router.get('/:id', optionalAuth, validateRequest(postIdParamSchema), getPostByIdController);

// Update post
router.patch(
  '/:id',
  authenticateJWT,
  validateRequest(postIdParamSchema),
  validateRequest(updatePostSchema),
  updatePostController
);

// Soft delete post
router.delete('/:id', authenticateJWT, validateRequest(postIdParamSchema), deletePostController);

// Comments endpoints
router.post(
  '/:id/comments',
  authenticateJWT,
  validateRequest(postIdParamSchema),
  validateRequest(createCommentSchema),
  createCommentController
);

router.get(
  '/:id/comments',
  optionalAuth,
  validateRequest(postIdParamSchema),
  validateRequest(engagementQuerySchema),
  getPostCommentsController
);

// Likes endpoints
router.post('/:id/like', authenticateJWT, validateRequest(postIdParamSchema), likePostController);
router.delete('/:id/like', authenticateJWT, validateRequest(postIdParamSchema), unlikePostController);
router.get(
  '/:id/likes',
  optionalAuth,
  validateRequest(postIdParamSchema),
  validateRequest(engagementQuerySchema),
  getPostLikesController
);

export default router;
