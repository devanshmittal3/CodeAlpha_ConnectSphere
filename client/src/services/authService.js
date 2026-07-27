import apiClient from './apiClient.js';
import { API_ENDPOINTS } from '../config/api.js';

/**
 * Authentication Service API calls for Phase 2.
 */
export const registerUser = async (userData) => {
  return apiClient.post(API_ENDPOINTS.AUTH.REGISTER, userData);
};

export const loginUser = async (credentials) => {
  return apiClient.post(API_ENDPOINTS.AUTH.LOGIN, credentials);
};

export const logoutUser = async () => {
  return apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
};

export const refreshAccessToken = async () => {
  return apiClient.post(API_ENDPOINTS.AUTH.REFRESH);
};

export const getCurrentUser = async () => {
  return apiClient.get(API_ENDPOINTS.AUTH.ME);
};
