import mongoose from 'mongoose';

/**
 * Mongoose Comment Schema placeholder for Phase 5 threaded discussions.
 * DO NOT implement database model logic in Phase 1 as per strict instructions.
 */
const commentSchema = new mongoose.Schema(
  {
    // TODO: Phase 5 - Add postId, authorId, parentCommentId, content, counters
  },
  { timestamps: true }
);

const Comment = mongoose.models.Comment || mongoose.model('Comment', commentSchema);

export default Comment;
