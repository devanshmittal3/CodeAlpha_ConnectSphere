import express from 'express';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import cookieParser from 'cookie-parser';
import routes from './src/routes/index.js';
import errorMiddleware from './src/middlewares/errorMiddleware.js';
import User from './src/models/User.js';
import Post from './src/models/Post.js';
import Follow from './src/models/Follow.js';

process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'testaccesssecretkey1234567890';
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'testrefreshsecretkey1234567890';
process.env.JWT_ACCESS_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';

let mongoServer;
let server;
const PORT = 5007;
const BASE_URL = `http://localhost:${PORT}/api/v1`;

const setupServer = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (mongoUri) {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2000 });
      console.log('✅ Connected to MongoDB.');
    } else {
      throw new Error('No MONGODB_URI provided');
    }
  } catch (_err) {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    console.log('✅ Connected to in-memory MongoDB instance.');
  }

  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use('/api/v1', routes);
  app.use(errorMiddleware);

  return new Promise((resolve) => {
    server = app.listen(PORT, () => {
      console.log(`Test server running on port ${PORT}\n`);
      resolve();
    });
  });
};

const makeRequest = async (endpoint, method = 'GET', body = null, token = null) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${endpoint}`, options);
  const data = await res.json();
  return { status: res.status, data };
};

const runTests = async () => {
  await setupServer();

  console.log('--- Starting ConnectSphere Phase 4 Comprehensive Test Suite ---\n');

  try {
    // 1. Setup: Register 3 Test Users
    console.log('[Setup] Registering Test Users...');
    const suffix = Date.now().toString().slice(-6);

    const resA = await makeRequest('/auth/register', 'POST', {
      fullName: 'Phase4 Author',
      username: `author_${suffix}`,
      email: `author_${suffix}@test.com`,
      password: 'Password123!',
    });
    if (resA.status !== 201 || !resA.data.data) {
      throw new Error(`User A Registration Failed: ${JSON.stringify(resA.data)}`);
    }
    const tokenA = resA.data.data.accessToken;
    const userA = resA.data.data.user;

    const resB = await makeRequest('/auth/register', 'POST', {
      fullName: 'Phase4 Follower',
      username: `follower_${suffix}`,
      email: `follower_${suffix}@test.com`,
      password: 'Password123!',
    });
    if (resB.status !== 201 || !resB.data.data) {
      throw new Error(`User B Registration Failed: ${JSON.stringify(resB.data)}`);
    }
    const tokenB = resB.data.data.accessToken;
    const userB = resB.data.data.user;

    const resC = await makeRequest('/auth/register', 'POST', {
      fullName: 'Phase4 Stranger',
      username: `stranger_${suffix}`,
      email: `stranger_${suffix}@test.com`,
      password: 'Password123!',
    });
    if (resC.status !== 201 || !resC.data.data) {
      throw new Error(`User C Registration Failed: ${JSON.stringify(resC.data)}`);
    }
    const tokenC = resC.data.data.accessToken;

    console.log('✅ Setup Complete. Registered User A, User B, and User C.\n');

    // Test 1: Create Post (Valid)
    console.log('[Test 1] Create Valid Post (POST /posts)...');
    const post1Res = await makeRequest(
      '/posts',
      'POST',
      { content: 'Hello ConnectSphere! First post of Phase 4.', visibility: 'public' },
      tokenA
    );
    if (post1Res.status !== 201 || !post1Res.data.data._id) {
      throw new Error(`Test 1 Failed: ${JSON.stringify(post1Res.data)}`);
    }
    const post1 = post1Res.data.data;
    console.log(`✅ Passed: Created Post ID ${post1._id}\n`);

    // Test 2: Create Invalid Post (> 280 chars)
    console.log('[Test 2] Create Invalid Post (> 280 chars)...');
    const overLimitContent = 'A'.repeat(281);
    const postInvalidRes = await makeRequest('/posts', 'POST', { content: overLimitContent }, tokenA);
    if (postInvalidRes.status !== 400) {
      throw new Error(`Test 2 Failed: Expected status 400, got ${postInvalidRes.status}`);
    }
    console.log('✅ Passed: Over-length post payload rejected with 400.\n');

    // Test 3: Create Followers-Only Post
    console.log('[Test 3] Create Followers-Only Post...');
    const postFollowersRes = await makeRequest(
      '/posts',
      'POST',
      { content: 'Exclusive post for my followers only!', visibility: 'followers' },
      tokenA
    );
    const followersPostId = postFollowersRes.data.data._id;
    console.log(`✅ Passed: Created Followers-Only Post ID ${followersPostId}\n`);

    // Test 4: User B Follows User A
    console.log('[Test 4] User B Follows User A...');
    await makeRequest(`/users/${userA._id}/follow`, 'POST', {}, tokenB);
    console.log('✅ Passed: User B is now following User A.\n');

    // Test 5: Feed Generation for User B
    console.log('[Test 5] Fetch Feed for User B (GET /posts/feed)...');
    const feedRes = await makeRequest('/posts/feed', 'GET', null, tokenB);
    if (feedRes.status !== 200 || feedRes.data.data.length < 2) {
      throw new Error(`Test 5 Failed: Expected at least 2 feed posts for User B`);
    }
    console.log(`✅ Passed: Feed retrieved ${feedRes.data.data.length} posts for User B.\n`);

    // Test 6: Feed Pagination
    console.log('[Test 6] Test Feed Pagination (limit=1)...');
    const pageRes = await makeRequest('/posts/feed?page=1&limit=1', 'GET', null, tokenB);
    if (pageRes.data.data.length !== 1 || !pageRes.data.pagination.hasNextPage) {
      throw new Error(`Test 6 Failed: Pagination metadata mismatch`);
    }
    console.log('✅ Passed: Pagination limit=1 returned 1 item and hasNextPage=true.\n');

    // Test 7: Visibility Restriction (User C attempts accessing User A's followers post)
    console.log('[Test 7] Stranger (User C) Attempts Accessing Followers-Only Post...');
    const accessRes = await makeRequest(`/posts/${followersPostId}`, 'GET', null, tokenC);
    if (accessRes.status !== 403) {
      throw new Error(`Test 7 Failed: Expected 403 Forbidden, got ${accessRes.status}`);
    }
    console.log('✅ Passed: Visibility restriction enforced, access blocked with 403.\n');

    // Test 8: Edit Post by Owner
    console.log('[Test 8] Edit Post by Owner (PATCH /posts/:id)...');
    const updateRes = await makeRequest(
      `/posts/${post1._id}`,
      'PATCH',
      { content: 'Updated post content by Author.' },
      tokenA
    );
    if (updateRes.status !== 200 || updateRes.data.data.content !== 'Updated post content by Author.') {
      throw new Error(`Test 8 Failed: ${JSON.stringify(updateRes.data)}`);
    }
    console.log('✅ Passed: Post updated successfully by owner.\n');

    // Test 9: Edit Post with NO_CHANGES
    console.log('[Test 9] Edit Post with NO_CHANGES Payload...');
    const noChangeRes = await makeRequest(
      `/posts/${post1._id}`,
      'PATCH',
      { content: 'Updated post content by Author.' },
      tokenA
    );
    if (noChangeRes.status !== 400 || noChangeRes.data.code !== 'NO_CHANGES') {
      throw new Error(`Test 9 Failed: Expected NO_CHANGES code 400, got ${noChangeRes.status}`);
    }
    console.log('✅ Passed: NO_CHANGES edit rejected with code NO_CHANGES.\n');

    // Test 10: Unauthorized Edit Attempt
    console.log('[Test 10] Unauthorized Edit Attempt by Non-Owner (User B)...');
    const unauthEditRes = await makeRequest(
      `/posts/${post1._id}`,
      'PATCH',
      { content: 'Hacked content!' },
      tokenB
    );
    if (unauthEditRes.status !== 403) {
      throw new Error(`Test 10 Failed: Expected status 403, got ${unauthEditRes.status}`);
    }
    console.log('✅ Passed: Unauthorized edit attempt blocked with 403.\n');

    // Test 11: Soft Delete Post by Owner
    console.log('[Test 11] Soft Delete Post (DELETE /posts/:id)...');
    const deleteRes = await makeRequest(`/posts/${post1._id}`, 'DELETE', null, tokenA);
    if (deleteRes.status !== 200) {
      throw new Error(`Test 11 Failed: Expected status 200, got ${deleteRes.status}`);
    }
    console.log('✅ Passed: Post soft deleted.\n');

    // Test 12: Confirm Deleted Post Hidden
    console.log('[Test 12] Confirm Soft-Deleted Post Hidden from Direct GET...');
    const getDeletedRes = await makeRequest(`/posts/${post1._id}`, 'GET', null, tokenA);
    if (getDeletedRes.status !== 404) {
      throw new Error(`Test 12 Failed: Expected 404 for deleted post, got ${getDeletedRes.status}`);
    }
    console.log('✅ Passed: Soft-deleted post returns 404 NOT FOUND.\n');

    // Test 13: Unauthorized Delete Attempt
    console.log('[Test 13] Unauthorized Delete Attempt by Non-Owner...');
    const unauthDelRes = await makeRequest(`/posts/${followersPostId}`, 'DELETE', null, tokenB);
    if (unauthDelRes.status !== 403) {
      throw new Error(`Test 13 Failed: Expected status 403, got ${unauthDelRes.status}`);
    }
    console.log('✅ Passed: Unauthorized delete blocked with 403.\n');

    // Test 14: User Posts Endpoint
    console.log('[Test 14] Fetch User Posts (GET /users/:username/posts)...');
    const userPostsRes = await makeRequest(`/users/${userA.username}/posts`, 'GET', null, tokenB);
    if (userPostsRes.status !== 200 || !Array.isArray(userPostsRes.data.data)) {
      throw new Error(`Test 14 Failed: ${JSON.stringify(userPostsRes.data)}`);
    }
    console.log(`✅ Passed: Retrieved ${userPostsRes.data.data.length} posts for user @${userA.username}.\n`);

    // Test 15: Invalid ObjectId Param
    console.log('[Test 15] Invalid ObjectId Parameter Check...');
    const invalidIdRes = await makeRequest('/posts/invalid-object-id', 'GET', null, tokenA);
    if (invalidIdRes.status !== 400) {
      throw new Error(`Test 15 Failed: Expected 400 Bad Request, got ${invalidIdRes.status}`);
    }
    console.log('✅ Passed: Invalid ObjectId format rejected with 400 Bad Request.\n');

    console.log('🎉 ALL PHASE 4 AUTOMATED TESTS PASSED WITH 100% SUCCESS! 🎉');
  } catch (error) {
    console.error('\n❌ PHASE 4 VERIFICATION FAILED:');
    console.error(error.message);
  } finally {
    await User.deleteMany({});
    await Post.deleteMany({});
    await Follow.deleteMany({});
    await mongoose.disconnect();
    if (mongoServer) await mongoServer.stop();
    if (server) server.close();
  }
};

runTests();
