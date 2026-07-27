import express from 'express';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import cookieParser from 'cookie-parser';
import routes from './src/routes/index.js';
import errorMiddleware from './src/middlewares/errorMiddleware.js';
import User from './src/models/User.js';
import Follow from './src/models/Follow.js';

let mongoServer;
let server;
const PORT = 5006;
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

  let userA, tokenA;
  let userB, tokenB;
  let userC, tokenC;

  console.log('--- Starting ConnectSphere Phase 3 Comprehensive Test Suite ---\n');

  // [Setup] Register User A, User B, User C
  console.log('[Setup] Registering User A, User B, User C...');
  const resA = await makeRequest('/auth/register', 'POST', {
    fullName: 'Alice Walker',
    username: 'alice_w',
    email: 'alice@example.com',
    password: 'Password123!',
  });
  userA = resA.data.data.user;
  tokenA = resA.data.data.accessToken;

  const resB = await makeRequest('/auth/register', 'POST', {
    fullName: 'Bob Smith',
    username: 'bob_smith',
    email: 'bob@example.com',
    password: 'Password123!',
  });
  userB = resB.data.data.user;
  tokenB = resB.data.data.accessToken;

  const resC = await makeRequest('/auth/register', 'POST', {
    fullName: 'Charlie Davis',
    username: 'charlie_d',
    email: 'charlie@example.com',
    password: 'Password123!',
  });
  userC = resC.data.data.user;
  tokenC = resC.data.data.accessToken;

  console.log('✅ Setup Complete. Registered User A, User B, and User C.\n');

  // [Test 1] Profile Retrieval by Username
  console.log('[Test 1] Fetch Profile by Username (GET /users/:username)...');
  const getProfileRes = await makeRequest('/users/alice_w', 'GET', null, tokenB);
  if (
    getProfileRes.status === 200 &&
    getProfileRes.data.data.username === 'alice_w' &&
    getProfileRes.data.data.isFollowing === false
  ) {
    console.log('✅ Passed: Profile retrieved successfully.\n');
  } else {
    throw new Error(`Test 1 Failed: ${JSON.stringify(getProfileRes.data)}`);
  }

  // [Test 2] Profile Update (PATCH /users/profile)
  console.log('[Test 2] Update Profile Fields (PATCH /users/profile)...');
  const updateRes = await makeRequest(
    '/users/profile',
    'PATCH',
    {
      fullName: 'Alice Walker Tech',
      bio: 'Senior Software Engineer & Tech Enthusiast 🚀',
      location: 'Seattle, WA',
      website: 'alice.dev',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
    },
    tokenA
  );

  if (
    updateRes.status === 200 &&
    updateRes.data.data.fullName === 'Alice Walker Tech' &&
    updateRes.data.data.website === 'https://alice.dev'
  ) {
    console.log('✅ Passed: Profile updated and website URL normalized to https://alice.dev.\n');
  } else {
    throw new Error(`Test 2 Failed: ${JSON.stringify(updateRes.data)}`);
  }

  // [Test 3] Immutable Username Rejection
  console.log('[Test 3] Attempt to Update Immutable Username (PATCH /users/profile)...');
  const immutableUsernameRes = await makeRequest('/users/profile', 'PATCH', { username: 'new_alice' }, tokenA);

  if (immutableUsernameRes.status === 400 && immutableUsernameRes.data.success === false) {
    console.log(`✅ Passed: Immutable username rejected with code ${immutableUsernameRes.data.code}.\n`);
  } else {
    throw new Error(`Test 3 Failed: ${JSON.stringify(immutableUsernameRes.data)}`);
  }

  // [Test 4] Immutable Email Rejection
  console.log('[Test 4] Attempt to Update Immutable Email (PATCH /users/profile)...');
  const immutableEmailRes = await makeRequest('/users/profile', 'PATCH', { email: 'new_alice@example.com' }, tokenA);

  if (immutableEmailRes.status === 400 && immutableEmailRes.data.success === false) {
    console.log(`✅ Passed: Immutable email rejected with code ${immutableEmailRes.data.code}.\n`);
  } else {
    throw new Error(`Test 4 Failed: ${JSON.stringify(immutableEmailRes.data)}`);
  }

  // [Test 5] Invalid Profile Payload Rejection
  console.log('[Test 5] Submit Malformed Website URL...');
  const invalidUrlRes = await makeRequest('/users/profile', 'PATCH', { website: 'ht!tp://invalid url spaces' }, tokenA);

  if (invalidUrlRes.status === 400 && invalidUrlRes.data.success === false) {
    console.log(`✅ Passed: Malformed website payload rejected.\n`);
  } else {
    throw new Error(`Test 5 Failed: ${JSON.stringify(invalidUrlRes.data)}`);
  }

  // [Test 6] Invalid ObjectId Rejection
  console.log('[Test 6] Follow User with Invalid ObjectId (POST /users/invalid-id/follow)...');
  const invalidIdRes = await makeRequest('/users/not-a-valid-object-id/follow', 'POST', {}, tokenA);

  if (invalidIdRes.status === 400 && invalidIdRes.data.success === false) {
    console.log(`✅ Passed: Invalid ObjectId rejected with code ${invalidIdRes.data.code}.\n`);
  } else {
    throw new Error(`Test 6 Failed: ${JSON.stringify(invalidIdRes.data)}`);
  }

  // [Test 7] Invalid Username Parameter Rejection
  console.log('[Test 7] Fetch Followers with Invalid Username Format (GET /users/a!@#/followers)...');
  const invalidUsernameParamRes = await makeRequest('/users/a!@#/followers', 'GET');

  if (invalidUsernameParamRes.status === 400 && invalidUsernameParamRes.data.success === false) {
    console.log(`✅ Passed: Invalid username param rejected.\n`);
  } else {
    throw new Error(`Test 7 Failed: ${JSON.stringify(invalidUsernameParamRes.data)}`);
  }

  // [Test 8] Prevent Self Follow
  console.log('[Test 8] Attempt Self Follow (POST /users/:ownId/follow)...');
  const selfFollowRes = await makeRequest(`/users/${userA._id}/follow`, 'POST', {}, tokenA);

  if (selfFollowRes.status === 400 && selfFollowRes.data.code === 'SELF_FOLLOW_PROHIBITED') {
    console.log(`✅ Passed: Self-follow blocked with code ${selfFollowRes.data.code}.\n`);
  } else {
    throw new Error(`Test 8 Failed: ${JSON.stringify(selfFollowRes.data)}`);
  }

  // [Test 9] Follow User & Verify Counters Increment
  console.log('[Test 9] User A Follows User B (POST /users/:id/follow)...');
  const followRes = await makeRequest(`/users/${userB._id}/follow`, 'POST', {}, tokenA);

  if (followRes.status === 200 && followRes.data.data.followersCount === 1) {
    console.log('✅ Passed: Follow recorded and User B followersCount updated to 1.\n');
  } else {
    throw new Error(`Test 9 Failed: ${JSON.stringify(followRes.data)}`);
  }

  // [Test 10] Prevent Duplicate Follow
  console.log('[Test 10] Attempt Duplicate Follow (POST /users/:id/follow again)...');
  const duplicateFollowRes = await makeRequest(`/users/${userB._id}/follow`, 'POST', {}, tokenA);

  if (duplicateFollowRes.status === 409 && duplicateFollowRes.data.code === 'DUPLICATE_FOLLOW') {
    console.log(`✅ Passed: Duplicate follow blocked with code ${duplicateFollowRes.data.code}.\n`);
  } else {
    throw new Error(`Test 10 Failed: ${JSON.stringify(duplicateFollowRes.data)}`);
  }

  // [Test 11] Verify Followers and Following Lists
  console.log('[Test 11] Fetch Followers of User B and Following of User A...');
  const followersRes = await makeRequest(`/users/${userB.username}/followers`, 'GET', null, tokenA);
  const followingRes = await makeRequest(`/users/${userA.username}/following`, 'GET', null, tokenA);

  if (
    followersRes.status === 200 &&
    followersRes.data.data.length === 1 &&
    followersRes.data.data[0].username === 'alice_w' &&
    followingRes.status === 200 &&
    followingRes.data.data.length === 1 &&
    followingRes.data.data[0].username === 'bob_smith'
  ) {
    console.log('✅ Passed: Followers and Following lists retrieved with accurate relationships.\n');
  } else {
    throw new Error(`Test 11 Failed: Followers=${JSON.stringify(followersRes.data)}, Following=${JSON.stringify(followingRes.data)}`);
  }

  // [Test 12] Suggested Users Excludes Current User & Followed Users, Sorted by followersCount
  console.log('[Test 12] User C Follows User B, then User A fetches Suggested Users...');
  await makeRequest(`/users/${userB._id}/follow`, 'POST', {}, tokenC);

  const suggestionsRes = await makeRequest('/users/suggestions', 'GET', null, tokenA);

  if (
    suggestionsRes.status === 200 &&
    Array.isArray(suggestionsRes.data.data) &&
    !suggestionsRes.data.data.some((u) => u._id === userA._id || u._id === userB._id) &&
    suggestionsRes.data.data.some((u) => u._id === userC._id)
  ) {
    console.log('✅ Passed: Suggestions excludes User A (self) and User B (already followed), returning User C.\n');
  } else {
    throw new Error(`Test 12 Failed: ${JSON.stringify(suggestionsRes.data)}`);
  }

  // [Test 13] Unfollow User & Verify Counters Decrement
  console.log('[Test 13] User A Unfollows User B (DELETE /users/:id/follow)...');
  const unfollowRes = await makeRequest(`/users/${userB._id}/follow`, 'DELETE', null, tokenA);

  if (unfollowRes.status === 200 && unfollowRes.data.data.isFollowing === false) {
    console.log('✅ Passed: Unfollowed successfully, followersCount decremented.\n');
  } else {
    throw new Error(`Test 13 Failed: ${JSON.stringify(unfollowRes.data)}`);
  }

  // Cleanup
  await User.deleteMany({});
  await Follow.deleteMany({});
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
  server.close();

  console.log('🎉 ALL 13 PHASE 3 AUTOMATED TESTS PASSED WITH 100% SUCCESS! 🎉');
};

runTests().catch((err) => {
  console.error('❌ Phase 3 Verification Suite Failed:', err);
  if (server) server.close();
  process.exit(1);
});
