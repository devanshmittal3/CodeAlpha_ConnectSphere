import apiClient from './apiClient.js';

export const likePost = async (postId) => {
  return apiClient.post(`/posts/${postId}/like`);
};

export const unlikePost = async (postId) => {
  return apiClient.delete(`/posts/${postId}/like`);
};

export const getPostLikes = async (postId, page = 1, limit = 10) => {
  return apiClient.get(`/posts/${postId}/likes`, {
    params: { page, limit },
  });
};
