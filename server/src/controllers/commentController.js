import * as commentService from '../services/commentService.js';
import { sendSuccess, sendPaginatedSuccess } from '../utils/apiResponse.js';

export const createCommentController = async (req, res, next) => {
  try {
    const comment = await commentService.createComment(req.params.id, req.user._id, req.body);
    return sendSuccess(res, 201, 'Comment added successfully', comment);
  } catch (error) {
    return next(error);
  }
};

export const getPostCommentsController = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const result = await commentService.getPostComments(req.params.id, page, limit);
    return sendPaginatedSuccess(res, 200, 'Post comments retrieved successfully', result.comments, result.pagination);
  } catch (error) {
    return next(error);
  }
};

export const updateCommentController = async (req, res, next) => {
  try {
    const updatedComment = await commentService.updateComment(req.params.id, req.user._id, req.body);
    return sendSuccess(res, 200, 'Comment updated successfully', updatedComment);
  } catch (error) {
    return next(error);
  }
};

export const deleteCommentController = async (req, res, next) => {
  try {
    const result = await commentService.deleteComment(req.params.id, req.user._id);
    return sendSuccess(res, 200, 'Comment deleted successfully', result);
  } catch (error) {
    return next(error);
  }
};
