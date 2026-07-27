import express from 'express';
import * as postController from '../controllers/postController.js';

const router = express.Router();

// Phase 4, 5 & 6 Post Endpoints Placeholders
router.post('/', postController.createPost);
router.get('/feed', postController.getFeed);
router.get('/explore', postController.getExploreFeed);

export default router;
