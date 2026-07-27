import mongoose from 'mongoose';
import { validateEnv } from '../config/env.js';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Like from '../models/Like.js';
import Follow from '../models/Follow.js';

validateEnv();

const runDatabaseAudit = async () => {
  console.log('====================================================');
  console.log('    CONNECTSPHERE CODEALPHA DATABASE AUDIT & CRUD  ');
  console.log('====================================================\n');

  try {
    // 1. Connection Verification
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/connectsphere';
    console.log(`[1/5] Connecting to Database URI: ${uri.replace(/\/\/.*@/, '//<credentials>@')}`);
    await mongoose.connect(uri);
    console.log('✓ Successfully connected to MongoDB Database!');
    console.log(`✓ MongoDB Driver & Connection Host: ${mongoose.connection.host}`);
    console.log(`✓ Target Database Name: ${mongoose.connection.name}\n`);

    // 2. Mongoose Collections Audit
    console.log('[2/5] Auditing Required Mongoose Collections...');
    const collections = [
      { name: 'users', model: User },
      { name: 'posts', model: Post },
      { name: 'comments', model: Comment },
      { name: 'likes', model: Like },
      { name: 'follows', model: Follow },
    ];

    for (const item of collections) {
      const collectionName = item.model.collection.name;
      if (collectionName === item.name) {
        console.log(`✓ Verified Collection: '${collectionName}' via ${item.model.modelName} Model`);
      } else {
        throw new Error(`Collection name mismatch for ${item.model.modelName}: expected '${item.name}', got '${collectionName}'`);
      }
    }
    console.log('✓ All 5 required collections successfully mapped to Mongoose models!\n');

    // 3. Environment Configuration Audit
    console.log('[3/5] Auditing Environment Variables & Fail-Fast Rules...');
    const envVars = ['MONGODB_URI', 'NODE_ENV', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'CLIENT_URL'];
    for (const key of envVars) {
      if (process.env[key]) {
        console.log(`✓ Environment Variable '${key}' is configured.`);
      } else {
        throw new Error(`Missing required environment variable: ${key}`);
      }
    }
    console.log('✓ Environment configuration verified.\n');

    // 4. CRUD Persistence Verification
    console.log('[4/5] Executing CRUD Persistence Cycle in MongoDB...');

    const timestamp = Date.now().toString().slice(-6);
    const testUsername = `aud_usr_${timestamp}`;
    const testEmail = `audit_${timestamp}@example.com`;

    // 4.1 Register User -> users
    const createdUser = await User.create({
      fullName: 'Database Audit Tester',
      username: testUsername,
      email: testEmail,
      password: 'AuditPassword123!',
    });
    console.log(`✓ Created User in 'users' collection: ID = ${createdUser._id}`);

    // 4.2 Login / Password match
    const foundUser = await User.findById(createdUser._id).select('+password');
    const isPasswordValid = await foundUser.comparePassword('AuditPassword123!');
    if (!isPasswordValid) throw new Error('Password verification failed');
    console.log('✓ User login credentials & bcrypt hashing verified.');

    // 4.3 Create Post -> posts
    const createdPost = await Post.create({
      author: createdUser._id,
      content: 'Database audit test post to confirm MongoDB persistence.',
      visibility: 'public',
    });
    console.log(`✓ Created Post in 'posts' collection: ID = ${createdPost._id}`);

    // 4.4 Follow User -> follows
    const dummyTargetUser = await User.create({
      fullName: 'Target User',
      username: `tgt_usr_${timestamp}`,
      email: `target_${timestamp}@example.com`,
      password: 'AuditPassword123!',
    });
    const createdFollow = await Follow.create({
      follower: createdUser._id,
      following: dummyTargetUser._id,
    });
    console.log(`✓ Created Follow relationship in 'follows' collection: ID = ${createdFollow._id}`);

    // 4.5 Like Post -> likes
    const createdLike = await Like.create({
      user: createdUser._id,
      post: createdPost._id,
    });
    console.log(`✓ Created Like in 'likes' collection: ID = ${createdLike._id}`);

    // 4.6 Create Comment -> comments
    const createdComment = await Comment.create({
      post: createdPost._id,
      author: createdUser._id,
      content: 'Database audit test comment to verify nested structure.',
    });
    console.log(`✓ Created Comment in 'comments' collection: ID = ${createdComment._id}\n`);

    // 5. Persistence Across Connection Cycle
    console.log('[5/5] Testing Persistence Across Disconnect / Reconnect Cycle...');
    await mongoose.disconnect();
    console.log('✓ Disconnected from MongoDB.');
    await mongoose.connect(uri);
    console.log('✓ Re-connected to MongoDB.');

    // Query documents back from DB
    const persistentUser = await User.findById(createdUser._id);
    const persistentPost = await Post.findById(createdPost._id);
    const persistentFollow = await Follow.findById(createdFollow._id);
    const persistentLike = await Like.findById(createdLike._id);
    const persistentComment = await Comment.findById(createdComment._id);

    if (!persistentUser || !persistentPost || !persistentFollow || !persistentLike || !persistentComment) {
      throw new Error('Data persistence check failed! One or more records were lost.');
    }
    console.log('✓ Verified: All User, Post, Follow, Like, and Comment documents persistent in MongoDB across sessions!');

    // Cleanup test records
    await Comment.deleteOne({ _id: createdComment._id });
    await Like.deleteOne({ _id: createdLike._id });
    await Follow.deleteOne({ _id: createdFollow._id });
    await Post.deleteOne({ _id: createdPost._id });
    await User.deleteMany({ _id: { $in: [createdUser._id, dummyTargetUser._id] } });
    console.log('✓ Cleaned up test audit records from MongoDB.');

    console.log('\n====================================================');
    console.log('  ✓ DATABASE AUDIT COMPLETE: 100% COMPLIANT WITH CODEALPHA TASK 2  ');
    console.log('====================================================\n');
  } catch (error) {
    console.error(`\n❌ DATABASE AUDIT FAILED: ${error.message}`);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
};

runDatabaseAudit();
