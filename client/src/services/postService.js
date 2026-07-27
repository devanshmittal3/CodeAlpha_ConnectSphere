import apiClient from './apiClient.js';
import { API_ENDPOINTS } from '../config/api.js';

/**
 * Post Service API calls placeholder for Phase 4/5.
 */
export const fetchFeed = async (page = 1) => {
  return apiClient.get(`${API_ENDPOINTS.POSTS.FEED}?page=${page}`);
};

export const fetchExploreFeed = async () => {
  return apiClient.get(API_ENDPOINTS.POSTS.EXPLORE);
};

export const createPost = async (postData) => {
  return apiClient.post(API_ENDPOINTS.POSTS.CREATE, postData);
};
