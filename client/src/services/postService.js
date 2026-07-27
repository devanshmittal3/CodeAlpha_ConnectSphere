import apiClient from './apiClient.js';

export const createPost = async (postData) => {
  return apiClient.post('/posts', postData);
};

export const getFeedPosts = async (page = 1, limit = 10) => {
  return apiClient.get('/posts/feed', {
    params: { page, limit },
  });
};

export const getPostById = async (postId) => {
  return apiClient.get(`/posts/${postId}`);
};

export const getUserPosts = async (username, page = 1, limit = 10) => {
  return apiClient.get(`/users/${username}/posts`, {
    params: { page, limit },
  });
};

export const updatePost = async (postId, updateData) => {
  return apiClient.patch(`/posts/${postId}`, updateData);
};

export const deletePost = async (postId) => {
  return apiClient.delete(`/posts/${postId}`);
};
