import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Notification Controller placeholder for Phase 6 alerts and read-state toggles.
 */
export const getNotifications = async (_req, res, _next) => {
  // TODO: Phase 6 - Implement notification list retrieval
  return sendSuccess(res, 501, 'Notification getNotifications endpoint placeholder - Phase 6');
};

export const markAsRead = async (_req, res, _next) => {
  // TODO: Phase 6 - Implement mark notification as read
  return sendSuccess(res, 501, 'Notification markAsRead endpoint placeholder - Phase 6');
};
