import mongoose from 'mongoose';

/**
 * Mongoose Like Schema placeholder for Phase 5 engagement.
 * DO NOT implement database model logic in Phase 1 as per strict instructions.
 */
const likeSchema = new mongoose.Schema(
  {
    // TODO: Phase 5 - Add userId, targetId, targetType
  },
  { timestamps: true }
);

const Like = mongoose.models.Like || mongoose.model('Like', likeSchema);

export default Like;
