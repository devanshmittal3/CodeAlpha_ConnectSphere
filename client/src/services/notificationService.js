import apiClient from './apiClient.js';
import { API_ENDPOINTS } from '../config/api.js';

/**
 * Notification Service API calls placeholder for Phase 6.
 */
export const getUserNotifications = async () => {
  return apiClient.get(API_ENDPOINTS.NOTIFICATIONS.LIST);
};

export const markNotificationAsRead = async (id) => {
  return apiClient.patch(API_ENDPOINTS.NOTIFICATIONS.MARK_READ(id));
};
