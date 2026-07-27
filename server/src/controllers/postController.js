import * as postService from '../services/postService.js';
import { sendSuccess, sendPaginatedSuccess } from '../utils/apiResponse.js';

export const createPostController = async (req, res, next) => {
  try {
    const post = await postService.createPost(req.user._id, req.body);
    return sendSuccess(res, 201, 'Post created successfully', post);
  } catch (error) {
    return next(error);
  }
};

export const getFeedController = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const feedData = await postService.getFeedPosts(req.user._id, page, limit);
    return sendPaginatedSuccess(res, 200, 'Feed posts retrieved successfully', feedData.posts, feedData.pagination);
  } catch (error) {
    return next(error);
  }
};

export const getPostByIdController = async (req, res, next) => {
  try {
    const requestingUserId = req.user ? req.user._id : null;
    const post = await postService.getPostById(req.params.id, requestingUserId);
    return sendSuccess(res, 200, 'Post retrieved successfully', post);
  } catch (error) {
    return next(error);
  }
};

export const getUserPostsController = async (req, res, next) => {
  try {
    const requestingUserId = req.user ? req.user._id : null;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const userPostsData = await postService.getUserPosts(req.params.username, requestingUserId, page, limit);
    return sendPaginatedSuccess(res, 200, 'User posts retrieved successfully', userPostsData.posts, userPostsData.pagination);
  } catch (error) {
    return next(error);
  }
};

export const updatePostController = async (req, res, next) => {
  try {
    const updatedPost = await postService.updatePost(req.params.id, req.user._id, req.body);
    return sendSuccess(res, 200, 'Post updated successfully', updatedPost);
  } catch (error) {
    return next(error);
  }
};

export const deletePostController = async (req, res, next) => {
  try {
    const result = await postService.deletePost(req.params.id, req.user._id);
    return sendSuccess(res, 200, 'Post deleted successfully', result);
  } catch (error) {
    return next(error);
  }
};
