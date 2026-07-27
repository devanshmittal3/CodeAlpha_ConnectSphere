import mongoose from 'mongoose';
import Post from '../models/Post.js';
import User from '../models/User.js';
import Follow from '../models/Follow.js';
import Like from '../models/Like.js';
import AppError from '../utils/appError.js';

/**
 * Creates a new post document.
 */
export const createPost = async (authorId, postData) => {
  const newPost = await Post.create({
    author: authorId,
    content: postData.content,
    image: postData.image || '',
    visibility: postData.visibility || 'public',
  });

  const doc = await Post.findById(newPost._id).populate('author', 'fullName username avatar').lean();
  return {
    ...doc,
    likesCount: doc.likesCount || 0,
    commentsCount: doc.commentsCount || 0,
    isLiked: false,
  };
};

/**
 * High-performance aggregation feed engine.
 * Retrieves posts from the user and followed creators.
 */
export const getFeedPosts = async (userId, pageParam = 1, limitParam = 10) => {
  let page = 1;
  let limit = 10;

  if (typeof pageParam === 'object' && pageParam !== null) {
    page = parseInt(pageParam.page, 10) || 1;
    limit = parseInt(pageParam.limit, 10) || 10;
  } else {
    page = parseInt(pageParam, 10) || 1;
    limit = parseInt(limitParam, 10) || 10;
  }

  const userObjectId = new mongoose.Types.ObjectId(userId);

  // Fetch IDs of users the current user follows
  const followedDocs = await Follow.find({ follower: userId }).select('following');
  const followedObjectIds = followedDocs.map((f) => new mongoose.Types.ObjectId(f.following));

  const matchStage = {
    deletedAt: null,
    $or: [
      { author: userObjectId },
      {
        author: { $in: followedObjectIds },
        visibility: { $in: ['public', 'followers'] },
      },
    ],
  };

  const skip = (page - 1) * limit;

  const result = await Post.aggregate([
    { $match: matchStage },
    { $sort: { createdAt: -1 } },
    {
      $facet: {
        metadata: [{ $count: 'totalPosts' }],
        posts: [
          { $skip: skip },
          { $limit: limit },
          {
            $lookup: {
              from: 'users',
              localField: 'author',
              foreignField: '_id',
              as: 'author',
            },
          },
          { $unwind: '$author' },
          {
            $project: {
              _id: 1,
              content: 1,
              image: 1,
              visibility: 1,
              likesCount: 1,
              commentsCount: 1,
              createdAt: 1,
              updatedAt: 1,
              'author._id': 1,
              'author.fullName': 1,
              'author.username': 1,
              'author.avatar': 1,
            },
          },
        ],
      },
    },
  ]);

  const facetData = result[0] || { metadata: [], posts: [] };
  const rawPosts = facetData.posts || [];
  const totalPosts = facetData.metadata[0] ? facetData.metadata[0].totalPosts : 0;
  const totalPages = Math.ceil(totalPosts / limit) || 1;
  const hasNextPage = page < totalPages;

  // Compute isLiked status for requesting user
  const postIds = rawPosts.map((p) => p._id);
  const userLikes = await Like.find({ user: userId, post: { $in: postIds } }).select('post');
  const likedPostIds = new Set(userLikes.map((l) => l.post.toString()));

  const posts = rawPosts.map((p) => ({
    ...p,
    likesCount: p.likesCount || 0,
    commentsCount: p.commentsCount || 0,
    isLiked: likedPostIds.has(p._id.toString()),
  }));

  return {
    posts,
    pagination: {
      totalPosts,
      totalPages,
      currentPage: page,
      limit,
      hasNextPage,
    },
  };
};

/**
 * Retrieves a single post by ID with strict visibility rules and soft-delete filtering.
 */
export const getPostById = async (postId, requestingUserId = null) => {
  const post = await Post.findOne({ _id: postId, deletedAt: null }).populate(
    'author',
    'fullName username avatar'
  );

  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  const isOwner = requestingUserId && post.author._id.toString() === requestingUserId.toString();

  if (post.visibility === 'private' && !isOwner) {
    throw new AppError('You do not have permission to view this post', 403, 'POST_UNAUTHORIZED');
  }

  if (post.visibility === 'followers' && !isOwner) {
    let isFollowing = false;
    if (requestingUserId) {
      const follow = await Follow.findOne({ follower: requestingUserId, following: post.author._id });
      isFollowing = Boolean(follow);
    }
    if (!isFollowing) {
      throw new AppError('This post is only visible to followers', 403, 'POST_UNAUTHORIZED');
    }
  }

  let isLiked = false;
  if (requestingUserId) {
    const existingLike = await Like.findOne({ post: postId, user: requestingUserId });
    isLiked = Boolean(existingLike);
  }

  const postDoc = post.toObject();
  return {
    ...postDoc,
    likesCount: postDoc.likesCount || 0,
    commentsCount: postDoc.commentsCount || 0,
    isLiked,
  };
};

/**
 * Retrieves posts for a specific user profile considering visibility rules.
 */
export const getUserPosts = async (username, requestingUserId = null, page = 1, limit = 10) => {
  const targetUser = await User.findOne({ username }).select('_id username fullName avatar');

  if (!targetUser) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  const isOwner = requestingUserId && targetUser._id.toString() === requestingUserId.toString();
  let isFollowing = false;

  if (requestingUserId && !isOwner) {
    const followRecord = await Follow.findOne({ follower: requestingUserId, following: targetUser._id });
    isFollowing = Boolean(followRecord);
  }

  let allowedVisibilities = ['public'];
  if (isOwner) {
    allowedVisibilities = ['public', 'followers', 'private'];
  } else if (isFollowing) {
    allowedVisibilities = ['public', 'followers'];
  }

  const query = {
    author: targetUser._id,
    deletedAt: null,
    visibility: { $in: allowedVisibilities },
  };

  const skip = (page - 1) * limit;
  const totalPosts = await Post.countDocuments(query);
  const rawPosts = await Post.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('author', 'fullName username avatar')
    .lean();

  const totalPages = Math.ceil(totalPosts / limit) || 1;
  const hasNextPage = page < totalPages;

  let likedPostIds = new Set();
  if (requestingUserId && rawPosts.length > 0) {
    const postIds = rawPosts.map((p) => p._id);
    const userLikes = await Like.find({ user: requestingUserId, post: { $in: postIds } }).select('post');
    likedPostIds = new Set(userLikes.map((l) => l.post.toString()));
  }

  const posts = rawPosts.map((p) => ({
    ...p,
    likesCount: p.likesCount || 0,
    commentsCount: p.commentsCount || 0,
    isLiked: likedPostIds.has(p._id.toString()),
  }));

  return {
    posts,
    pagination: {
      totalPosts,
      totalPages,
      currentPage: page,
      limit,
      hasNextPage,
    },
  };
};

/**
 * Updates an existing post with NO_CHANGES detection and authorization checks.
 */
export const updatePost = async (postId, userId, updateData) => {
  const post = await Post.findOne({ _id: postId, deletedAt: null });

  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  if (post.author.toString() !== userId.toString()) {
    throw new AppError('You are not authorized to update this post', 403, 'POST_UNAUTHORIZED');
  }

  // Check if any actual field change is present
  const isContentSame = updateData.content === undefined || updateData.content === post.content;
  const isImageSame = updateData.image === undefined || updateData.image === post.image;
  const isVisibilitySame = updateData.visibility === undefined || updateData.visibility === post.visibility;

  if (isContentSame && isImageSame && isVisibilitySame) {
    throw new AppError('No changes detected in post update', 400, 'NO_CHANGES');
  }

  if (updateData.content !== undefined) {
    post.content = updateData.content;
  }
  if (updateData.image !== undefined) {
    post.image = updateData.image;
  }
  if (updateData.visibility !== undefined) {
    post.visibility = updateData.visibility;
  }

  await post.save();

  return await Post.findById(post._id).populate('author', 'fullName username avatar');
};

/**
 * Soft deletes a post by setting deletedAt timestamp.
 */
export const deletePost = async (postId, userId) => {
  const post = await Post.findOne({ _id: postId, deletedAt: null });

  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  if (post.author.toString() !== userId.toString()) {
    throw new AppError('You are not authorized to delete this post', 403, 'POST_UNAUTHORIZED');
  }

  post.deletedAt = new Date();
  await post.save();

  return { id: postId, deleted: true };
};
