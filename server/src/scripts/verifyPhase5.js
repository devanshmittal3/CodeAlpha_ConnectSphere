import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Like from '../models/Like.js';

import * as likeService from '../services/likeService.js';
import * as commentService from '../services/commentService.js';
import * as postService from '../services/postService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/connectsphere';

const runVerification = async () => {
  console.log('====================================================');
  console.log('   CONNECTSPHERE PHASE 5 AUTOMATED VERIFICATION     ');
  console.log('====================================================\n');

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('✓ Connected to MongoDB:', MONGODB_URI);

    // Clean up test data
    await User.deleteMany({ email: { $in: ['p5_usera@test.com', 'p5_userb@test.com'] } });
    await Post.deleteMany({ content: /\[Phase 5 Test Post\]/ });

    // 1. Create Test Users
    const userA = await User.create({
      fullName: 'Phase5 User A',
      username: 'p5_usera',
      email: 'p5_usera@test.com',
      password: 'Password123!',
    });

    const userB = await User.create({
      fullName: 'Phase5 User B',
      username: 'p5_userb',
      email: 'p5_userb@test.com',
      password: 'Password123!',
    });

    console.log('✓ Test users created successfully.');

    // 2. Create Test Post
    const post = await postService.createPost(userA._id, {
      content: '[Phase 5 Test Post] Testing likes and comments engine',
      visibility: 'public',
    });
    console.log(`✓ Test post created with ID: ${post._id}`);

    // TEST 1: Like Post
    console.log('\n--- Test 1: Like Post ---');
    const likeRes = await likeService.likePost(post._id, userB._id);
    if (likeRes.liked === true) {
      console.log('✓ Like post succeeded');
    } else {
      throw new Error('Like post failed');
    }

    const postAfterLike = await postService.getPostById(post._id, userB._id);
    if (postAfterLike.likesCount === 1 && postAfterLike.isLiked === true) {
      console.log('✓ Post likesCount updated to 1 and isLiked is true');
    } else {
      throw new Error(`Post state after like invalid: count=${postAfterLike.likesCount}, isLiked=${postAfterLike.isLiked}`);
    }

    // TEST 2: Duplicate Like Post (Should fail with ALREADY_LIKED)
    console.log('\n--- Test 2: Duplicate Like Post ---');
    try {
      await likeService.likePost(post._id, userB._id);
      throw new Error('Duplicate like should have failed');
    } catch (err) {
      if (err.code === 'ALREADY_LIKED' && err.statusCode === 409) {
        console.log('✓ Duplicate like correctly rejected with 409 ALREADY_LIKED');
      } else {
        throw err;
      }
    }

    // TEST 3: Get Post Likes
    console.log('\n--- Test 3: Get Post Likes ---');
    const likesList = await likeService.getPostLikes(post._id, 1, 10);
    if (likesList.users.length === 1 && likesList.users[0].username === 'p5_userb') {
      console.log('✓ Get post likes retrieved User B successfully');
    } else {
      throw new Error('Get post likes failed');
    }

    // TEST 4: Unlike Post
    console.log('\n--- Test 4: Unlike Post ---');
    const unlikeRes = await likeService.unlikePost(post._id, userB._id);
    if (unlikeRes.liked === false) {
      console.log('✓ Unlike post succeeded');
    } else {
      throw new Error('Unlike post failed');
    }

    const postAfterUnlike = await postService.getPostById(post._id, userB._id);
    if (postAfterUnlike.likesCount === 0 && postAfterUnlike.isLiked === false) {
      console.log('✓ Post likesCount updated to 0 and isLiked is false');
    } else {
      throw new Error('Post state after unlike invalid');
    }

    // TEST 5: Duplicate Unlike Post (Should fail with LIKE_NOT_FOUND)
    console.log('\n--- Test 5: Duplicate Unlike Post ---');
    try {
      await likeService.unlikePost(post._id, userB._id);
      throw new Error('Duplicate unlike should have failed');
    } catch (err) {
      if (err.code === 'LIKE_NOT_FOUND' && err.statusCode === 400) {
        console.log('✓ Duplicate unlike correctly rejected with 400 LIKE_NOT_FOUND');
      } else {
        throw err;
      }
    }

    // TEST 6: Create Root Comment
    console.log('\n--- Test 6: Create Root Comment ---');
    const rootComment = await commentService.createComment(post._id, userB._id, {
      content: 'This is a root comment by User B',
    });
    if (rootComment.content === 'This is a root comment by User B' && !rootComment.parentComment) {
      console.log(`✓ Root comment created with ID: ${rootComment._id}`);
    } else {
      throw new Error('Root comment creation failed');
    }

    const postAfterComment = await postService.getPostById(post._id, userA._id);
    if (postAfterComment.commentsCount === 1) {
      console.log('✓ Post commentsCount updated to 1');
    } else {
      throw new Error(`commentsCount mismatch: expected 1, got ${postAfterComment.commentsCount}`);
    }

    // TEST 7: Create 1-Level Reply
    console.log('\n--- Test 7: Create 1-Level Reply ---');
    const reply1 = await commentService.createComment(post._id, userA._id, {
      content: 'Replying to User B root comment',
      parentComment: rootComment._id.toString(),
    });
    if (reply1.parentComment.toString() === rootComment._id.toString()) {
      console.log('✓ Reply created pointing to root comment ID');
    } else {
      throw new Error('1-Level Reply creation failed');
    }

    // TEST 8: 1-Level Depth Enforcement (Replying to a Reply)
    console.log('\n--- Test 8: 1-Level Depth Enforcement ---');
    const replyToReply = await commentService.createComment(post._id, userB._id, {
      content: 'Attempting deep nested reply to reply1',
      parentComment: reply1._id.toString(),
    });
    if (replyToReply.parentComment.toString() === rootComment._id.toString()) {
      console.log('✓ 1-Level Depth Enforcement verified! Server automatically re-linked parentComment to root comment ID');
    } else {
      throw new Error('1-Level Depth Enforcement failed: reply attached to another reply instead of root!');
    }

    // TEST 9: Hydrate & Fetch Post Comments
    console.log('\n--- Test 9: Get Post Comments Hierarchy ---');
    const commentsData = await commentService.getPostComments(post._id, 1, 10);
    if (commentsData.comments.length === 1 && commentsData.comments[0].replies.length === 2) {
      console.log('✓ 2-Query comment retrieval verified! Hydrated 1 root comment with 2 child replies in memory');
    } else {
      throw new Error('Get post comments hierarchy failed');
    }

    // TEST 10: Edit Comment
    console.log('\n--- Test 10: Edit Comment ---');
    const updatedComment = await commentService.updateComment(rootComment._id, userB._id, {
      content: 'This is an EDITED root comment by User B',
    });
    if (updatedComment.content === 'This is an EDITED root comment by User B') {
      console.log('✓ Comment updated successfully');
    } else {
      throw new Error('Comment update failed');
    }

    // TEST 11: Edit Comment NO_CHANGES Validation
    console.log('\n--- Test 11: Edit Comment NO_CHANGES Validation ---');
    try {
      await commentService.updateComment(rootComment._id, userB._id, {
        content: 'This is an EDITED root comment by User B',
      });
      throw new Error('NO_CHANGES edit should have failed');
    } catch (err) {
      if (err.code === 'NO_CHANGES' && err.statusCode === 400) {
        console.log('✓ Unchanged edit correctly rejected with 400 NO_CHANGES');
      } else {
        throw err;
      }
    }

    // TEST 12: Unauthorized Comment Edit
    console.log('\n--- Test 12: Unauthorized Comment Edit ---');
    try {
      await commentService.updateComment(rootComment._id, userA._id, {
        content: 'Malicious update attempt',
      });
      throw new Error('Unauthorized edit should have failed');
    } catch (err) {
      if (err.code === 'COMMENT_UNAUTHORIZED' && err.statusCode === 403) {
        console.log('✓ Unauthorized edit correctly rejected with 403 COMMENT_UNAUTHORIZED');
      } else {
        throw err;
      }
    }

    // TEST 13: Soft Delete Reply
    console.log('\n--- Test 13: Soft Delete Reply ---');
    const deleteRes = await commentService.deleteComment(reply1._id, userA._id);
    if (deleteRes.deleted === true) {
      console.log('✓ Reply soft-deleted successfully');
    } else {
      throw new Error('Soft delete reply failed');
    }

    const postAfterSoftDelete = await postService.getPostById(post._id, userA._id);
    if (postAfterSoftDelete.commentsCount === 2) {
      console.log('✓ Post commentsCount updated to 2 after soft delete');
    } else {
      throw new Error(`commentsCount mismatch after delete: ${postAfterSoftDelete.commentsCount}`);
    }

    // TEST 14: Duplicate Soft Delete (COMMENT_ALREADY_DELETED)
    console.log('\n--- Test 14: Duplicate Soft Delete ---');
    try {
      await commentService.deleteComment(reply1._id, userA._id);
      throw new Error('Duplicate soft delete should have failed');
    } catch (err) {
      if (err.code === 'COMMENT_ALREADY_DELETED' && err.statusCode === 400) {
        console.log('✓ Duplicate delete correctly rejected with 400 COMMENT_ALREADY_DELETED');
      } else {
        throw err;
      }
    }

    // TEST 15: Edit Deleted Comment (CANNOT_EDIT_DELETED_COMMENT)
    console.log('\n--- Test 15: Edit Soft-Deleted Comment ---');
    try {
      await commentService.updateComment(reply1._id, userA._id, { content: 'New text' });
      throw new Error('Editing deleted comment should have failed');
    } catch (err) {
      if (err.code === 'CANNOT_EDIT_DELETED_COMMENT' && err.statusCode === 400) {
        console.log('✓ Edit deleted comment correctly rejected with 400 CANNOT_EDIT_DELETED_COMMENT');
      } else {
        throw err;
      }
    }

    // TEST 16: Reply to Soft-Deleted Comment (CANNOT_REPLY_TO_DELETED_COMMENT)
    console.log('\n--- Test 16: Reply to Soft-Deleted Comment ---');
    try {
      await commentService.createComment(post._id, userB._id, {
        content: 'Replying to soft deleted comment',
        parentComment: reply1._id.toString(),
      });
      throw new Error('Replying to deleted comment should have failed');
    } catch (err) {
      if (err.code === 'CANNOT_REPLY_TO_DELETED_COMMENT' && err.statusCode === 400) {
        console.log('✓ Reply to deleted comment correctly rejected with 400 CANNOT_REPLY_TO_DELETED_COMMENT');
      } else {
        throw err;
      }
    }

    // TEST 17: Fetch Post Comments after Soft Deletion
    console.log('\n--- Test 17: Fetch Post Comments after Soft Deletion ---');
    const commentsAfterDelete = await commentService.getPostComments(post._id, 1, 10);
    const deletedReplyInResponse = commentsAfterDelete.comments[0].replies.find(
      (r) => r._id.toString() === reply1._id.toString()
    );
    if (
      deletedReplyInResponse &&
      deletedReplyInResponse.isDeleted === true &&
      deletedReplyInResponse.content === 'This comment has been deleted.'
    ) {
      console.log('✓ Soft-delete placeholder verified! Content replaced with "This comment has been deleted."');
    } else {
      throw new Error('Soft-deleted reply formatting invalid');
    }

    // TEST 18: Engagement on Non-Existent Post (POST_NOT_FOUND)
    console.log('\n--- Test 18: Non-Existent Post Engagement ---');
    const fakePostId = new mongoose.Types.ObjectId();
    try {
      await likeService.likePost(fakePostId, userA._id);
      throw new Error('Like on non-existent post should have failed');
    } catch (err) {
      if (err.code === 'POST_NOT_FOUND' && err.statusCode === 404) {
        console.log('✓ Non-existent post engagement correctly rejected with 404 POST_NOT_FOUND');
      } else {
        throw err;
      }
    }

    // Clean up test data
    await User.deleteMany({ email: { $in: ['p5_usera@test.com', 'p5_userb@test.com'] } });
    await Post.deleteMany({ _id: post._id });
    await Comment.deleteMany({ post: post._id });
    await Like.deleteMany({ post: post._id });

    console.log('\n====================================================');
    console.log('✓ ALL 18 PHASE 5 VERIFICATION TESTS PASSED (100%)');
    console.log('====================================================\n');
  } catch (error) {
    console.error('\n❌ VERIFICATION FAILED:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
};

runVerification();
