import apiClient from './apiClient.js';

export const createComment = async (postId, { content, parentComment }) => {
  return apiClient.post(`/posts/${postId}/comments`, { content, parentComment });
};

export const getPostComments = async (postId, page = 1, limit = 10) => {
  return apiClient.get(`/posts/${postId}/comments`, {
    params: { page, limit },
  });
};

export const updateComment = async (commentId, content) => {
  return apiClient.patch(`/comments/${commentId}`, { content });
};

export const deleteComment = async (commentId) => {
  return apiClient.delete(`/comments/${commentId}`);
};
