import mongoose from 'mongoose';

/**
 * Mongoose Post Schema placeholder for Phase 4 multimodal content creation.
 * DO NOT implement database model logic in Phase 1 as per strict instructions.
 */
const postSchema = new mongoose.Schema(
  {
    // TODO: Phase 4 - Add authorId, content, mediaUrls, hashtags, counters
  },
  { timestamps: true }
);

const Post = mongoose.models.Post || mongoose.model('Post', postSchema);

export default Post;
