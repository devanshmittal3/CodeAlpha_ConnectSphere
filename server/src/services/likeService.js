import mongoose from 'mongoose';
import Like from '../models/Like.js';
import Post from '../models/Post.js';
import AppError from '../utils/appError.js';

/**
 * Helper to run operations within a MongoDB transaction with fallback for standalone instances.
 */
const runTransactionWithFallback = async (operation) => {
  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
    const result = await operation(session);
    await session.commitTransaction();
    session.endSession();
    return result;
  } catch (error) {
    if (session) {
      await session.abortTransaction().catch(() => {});
      session.endSession().catch(() => {});
    }
    // Fallback if standalone MongoDB instance or transaction unsupported
    return await operation(null);
  }
};

/**
 * Likes a post atomically and increments post likesCount.
 */
export const likePost = async (postId, userId) => {
  const post = await Post.findOne({ _id: postId, deletedAt: null });
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  const existingLike = await Like.findOne({ post: postId, user: userId });
  if (existingLike) {
    throw new AppError('You have already liked this post', 409, 'ALREADY_LIKED');
  }

  await runTransactionWithFallback(async (session) => {
    await Like.create(
      [
        {
          post: postId,
          user: userId,
        },
      ],
      session ? { session } : {}
    );

    await Post.findByIdAndUpdate(
      postId,
      { $inc: { likesCount: 1 } },
      session ? { session } : {}
    );
  });

  return { liked: true, postId };
};

/**
 * Unlikes a post atomically and decrements post likesCount.
 */
export const unlikePost = async (postId, userId) => {
  const post = await Post.findOne({ _id: postId, deletedAt: null });
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  const existingLike = await Like.findOne({ post: postId, user: userId });
  if (!existingLike) {
    throw new AppError('You have not liked this post', 400, 'LIKE_NOT_FOUND');
  }

  await runTransactionWithFallback(async (session) => {
    await Like.deleteOne({ _id: existingLike._id }, session ? { session } : {});

    await Post.findByIdAndUpdate(
      postId,
      { $inc: { likesCount: -1 } },
      session ? { session } : {}
    );
  });

  return { liked: false, postId };
};

/**
 * Retrieves paginated list of users who liked a post.
 */
export const getPostLikes = async (postId, pageParam = 1, limitParam = 10) => {
  let page = 1;
  let limit = 10;

  if (typeof pageParam === 'object' && pageParam !== null) {
    page = parseInt(pageParam.page, 10) || 1;
    limit = parseInt(pageParam.limit, 10) || 10;
  } else {
    page = parseInt(pageParam, 10) || 1;
    limit = parseInt(limitParam, 10) || 10;
  }

  const post = await Post.findOne({ _id: postId, deletedAt: null });
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  const skip = (page - 1) * limit;
  const totalLikes = await Like.countDocuments({ post: postId });

  const likesDocs = await Like.find({ post: postId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('user', 'fullName username avatar bio')
    .lean();

  const users = likesDocs.map((doc) => doc.user);
  const totalPages = Math.ceil(totalLikes / limit) || 1;
  const hasNextPage = page < totalPages;

  return {
    users,
    pagination: {
      totalLikes,
      totalPages,
      currentPage: page,
      limit,
      hasNextPage,
    },
  };
};
