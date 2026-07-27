import mongoose from 'mongoose';
import Comment from '../models/Comment.js';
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
 * Creates a comment or 1-level nested reply on a post.
 */
export const createComment = async (postId, userId, { content, parentComment }) => {
  const post = await Post.findOne({ _id: postId, deletedAt: null });
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  let finalParentCommentId = null;

  if (parentComment) {
    const parentDoc = await Comment.findById(parentComment);
    if (!parentDoc) {
      throw new AppError('Parent comment not found', 404, 'PARENT_COMMENT_NOT_FOUND');
    }
    if (parentDoc.deletedAt !== null) {
      throw new AppError('Cannot reply to a deleted comment', 400, 'CANNOT_REPLY_TO_DELETED_COMMENT');
    }

    // 1-Level Depth Enforcement:
    // If replying to a reply (which already has a parentComment), attach to its root parent comment.
    finalParentCommentId = parentDoc.parentComment ? parentDoc.parentComment : parentDoc._id;
  }

  const newComment = await runTransactionWithFallback(async (session) => {
    const [created] = await Comment.create(
      [
        {
          post: postId,
          author: userId,
          content,
          parentComment: finalParentCommentId,
        },
      ],
      session ? { session } : {}
    );

    await Post.findByIdAndUpdate(
      postId,
      { $inc: { commentsCount: 1 } },
      session ? { session } : {}
    );

    return created;
  });

  return await Comment.findById(newComment._id).populate('author', 'fullName username avatar');
};

/**
 * Retrieves comments for a post in 2 queries (avoiding N+1) and builds 1-level hierarchy in memory.
 */
export const getPostComments = async (postId, pageParam = 1, limitParam = 10) => {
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

  // Query 1: Fetch paginated root comments
  const rootCommentsQuery = { post: postId, parentComment: null };
  const totalRootComments = await Comment.countDocuments(rootCommentsQuery);

  const rawRootComments = await Comment.find(rootCommentsQuery)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('author', 'fullName username avatar')
    .lean();

  const rootCommentIds = rawRootComments.map((c) => c._id);

  // Query 2: Fetch all child replies for the retrieved root comments
  let rawReplies = [];
  if (rootCommentIds.length > 0) {
    rawReplies = await Comment.find({
      post: postId,
      parentComment: { $in: rootCommentIds },
    })
      .sort({ createdAt: 1 })
      .populate('author', 'fullName username avatar')
      .lean();
  }

  // Format soft-deleted helper
  const formatCommentDoc = (doc) => {
    const isDeleted = doc.deletedAt !== null;
    return {
      ...doc,
      isDeleted,
      content: isDeleted ? 'This comment has been deleted.' : doc.content,
    };
  };

  // Group child replies by root parent ID
  const repliesMap = new Map();
  rawReplies.forEach((replyDoc) => {
    const parentIdStr = replyDoc.parentComment.toString();
    if (!repliesMap.has(parentIdStr)) {
      repliesMap.set(parentIdStr, []);
    }
    repliesMap.get(parentIdStr).push(formatCommentDoc(replyDoc));
  });

  // Assemble root comments with nested replies array
  const formattedComments = rawRootComments.map((rootDoc) => {
    const formattedRoot = formatCommentDoc(rootDoc);
    const childReplies = repliesMap.get(rootDoc._id.toString()) || [];
    return {
      ...formattedRoot,
      replies: childReplies,
    };
  });

  const totalPages = Math.ceil(totalRootComments / limit) || 1;
  const hasNextPage = page < totalPages;

  return {
    comments: formattedComments,
    pagination: {
      totalComments: totalRootComments,
      totalPages,
      currentPage: page,
      limit,
      hasNextPage,
    },
  };
};

/**
 * Updates a comment content with authorization and NO_CHANGES check.
 */
export const updateComment = async (commentId, userId, { content }) => {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new AppError('Comment not found', 404, 'COMMENT_NOT_FOUND');
  }

  if (comment.author.toString() !== userId.toString()) {
    throw new AppError('You are not authorized to edit this comment', 403, 'COMMENT_UNAUTHORIZED');
  }

  if (comment.deletedAt !== null) {
    throw new AppError('Cannot edit a deleted comment', 400, 'CANNOT_EDIT_DELETED_COMMENT');
  }

  if (comment.content === content.trim()) {
    throw new AppError('No changes detected in comment update', 400, 'NO_CHANGES');
  }

  comment.content = content.trim();
  await comment.save();

  const updatedDoc = await Comment.findById(comment._id).populate('author', 'fullName username avatar').lean();
  return {
    ...updatedDoc,
    isDeleted: false,
  };
};

/**
 * Soft deletes a comment and updates post comment count.
 */
export const deleteComment = async (commentId, userId) => {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new AppError('Comment not found', 404, 'COMMENT_NOT_FOUND');
  }

  if (comment.author.toString() !== userId.toString()) {
    throw new AppError('You are not authorized to delete this comment', 403, 'COMMENT_UNAUTHORIZED');
  }

  if (comment.deletedAt !== null) {
    throw new AppError('Comment has already been deleted', 400, 'COMMENT_ALREADY_DELETED');
  }

  await runTransactionWithFallback(async (session) => {
    comment.deletedAt = new Date();
    await comment.save(session ? { session } : {});

    await Post.findByIdAndUpdate(
      comment.post,
      { $inc: { commentsCount: -1 } },
      session ? { session } : {}
    );
  });

  return { id: commentId, deleted: true };
};
