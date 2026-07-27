import * as likeService from '../services/likeService.js';
import { sendSuccess, sendPaginatedSuccess } from '../utils/apiResponse.js';

export const likePostController = async (req, res, next) => {
  try {
    const result = await likeService.likePost(req.params.id, req.user._id);
    return sendSuccess(res, 200, 'Post liked successfully', result);
  } catch (error) {
    return next(error);
  }
};

export const unlikePostController = async (req, res, next) => {
  try {
    const result = await likeService.unlikePost(req.params.id, req.user._id);
    return sendSuccess(res, 200, 'Post unliked successfully', result);
  } catch (error) {
    return next(error);
  }
};

export const getPostLikesController = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const result = await likeService.getPostLikes(req.params.id, page, limit);
    return sendPaginatedSuccess(res, 200, 'Post likes retrieved successfully', result.users, result.pagination);
  } catch (error) {
    return next(error);
  }
};
