import mongoose from 'mongoose';

/**
 * Mongoose Notification Schema placeholder for Phase 6 event alerts.
 * DO NOT implement database model logic in Phase 1 as per strict instructions.
 */
const notificationSchema = new mongoose.Schema(
  {
    // TODO: Phase 6 - Add recipientId, senderId, type, targetId, isRead
  },
  { timestamps: true }
);

const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);

export default Notification;
