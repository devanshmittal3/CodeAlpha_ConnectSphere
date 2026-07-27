import mongoose from 'mongoose';

/**
 * Like Schema for ConnectSphere social platform.
 * Enforces one like per user per post via compound unique index.
 */
const likeSchema = new mongoose.Schema({
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: [true, 'Post reference is required'],
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required'],
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Compound Unique Index to prevent duplicate likes
likeSchema.index({ post: 1, user: 1 }, { unique: true });

const Like = mongoose.model('Like', likeSchema);

export default Like;
