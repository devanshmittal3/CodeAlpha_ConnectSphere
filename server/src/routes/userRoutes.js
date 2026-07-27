import express from 'express';
import * as userController from '../controllers/userController.js';
import validate from '../middlewares/validateMiddleware.js';
import { authenticateJWT, optionalAuth } from '../middlewares/authMiddleware.js';
import {
  updateProfileSchema,
  updateAccountSchema,
  usernameParamSchema,
  userIdParamSchema,
} from '../validations/userValidation.js';
import { feedQuerySchema } from '../validations/postValidation.js';
import { getUserPostsController } from '../controllers/postController.js';

const router = express.Router();

// Specific routes (MUST precede parameterized :username route)
router.get('/suggestions', authenticateJWT, userController.getSuggestedUsers);
router.patch('/profile', authenticateJWT, validate(updateProfileSchema), userController.updateProfile);
router.patch('/account', authenticateJWT, validate(updateAccountSchema), userController.updateAccount);

// Follow / Unfollow endpoints (Require Authentication & Valid ObjectId Param)
router.post('/:id/follow', authenticateJWT, validate(userIdParamSchema), userController.followUser);
router.delete('/:id/follow', authenticateJWT, validate(userIdParamSchema), userController.unfollowUser);

// Profile and Social Graph endpoints (Optional Auth for computes, Valid Username Param)
router.get('/:username', optionalAuth, validate(usernameParamSchema), userController.getProfile);
router.get('/:username/followers', optionalAuth, validate(usernameParamSchema), userController.getFollowers);
router.get('/:username/following', optionalAuth, validate(usernameParamSchema), userController.getFollowing);

// User Posts Endpoint
router.get(
  '/:username/posts',
  optionalAuth,
  validate(usernameParamSchema),
  validate(feedQuerySchema),
  getUserPostsController
);

export default router;
