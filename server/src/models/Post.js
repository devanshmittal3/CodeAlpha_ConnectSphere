import mongoose from 'mongoose';

/**
 * Post Schema for ConnectSphere social platform.
 */
const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Post author is required'],
      index: true,
    },
    content: {
      type: String,
      required: [true, 'Post content cannot be empty'],
      trim: true,
      maxlength: [280, 'Post content cannot exceed 280 characters'],
    },
    image: {
      type: String,
      default: '',
      trim: true,
    },
    visibility: {
      type: String,
      enum: {
        values: ['public', 'followers', 'private'],
        message: '{VALUE} is not a valid visibility setting',
      },
      default: 'public',
      index: true,
    },
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound Indexes for optimized feed and query performance
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ visibility: 1, createdAt: -1 });
postSchema.index({ deletedAt: 1, createdAt: -1 });

const Post = mongoose.model('Post', postSchema);

export default Post;
