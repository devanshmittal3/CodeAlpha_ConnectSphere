/**
 * Central API Configuration and endpoint base URL resolution.
 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const API_ENDPOINTS = {
  HEALTH: '/health',
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
  },
  USERS: {
    PROFILE: (username) => `/users/profile/${username}`,
    UPDATE: '/users/profile',
    SEARCH: '/users/search',
  },
  POSTS: {
    CREATE: '/posts',
    FEED: '/posts/feed',
    EXPLORE: '/posts/explore',
  },
  NOTIFICATIONS: {
    LIST: '/notifications',
    MARK_READ: (id) => `/notifications/${id}/read`,
  },
};

export default API_BASE_URL;
