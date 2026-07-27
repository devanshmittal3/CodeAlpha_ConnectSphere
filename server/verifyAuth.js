/* eslint-disable no-console */
import http from 'http';
import mongoose from 'mongoose';
import app from './src/app.js';
import connectDB from './src/config/db.js';
import User from './src/models/User.js';
import { MongoMemoryServer } from 'mongodb-memory-server';

const PORT = 5005;
const BASE_URL = `http://localhost:${PORT}/api/v1`;

const runTests = async () => {
  console.log('--- Starting ConnectSphere Phase 2 Comprehensive Test Suite ---');
  let server;
  let mongod;
  try {
    await connectDB();
    if (mongoose.connection.readyState !== 1) {
      console.log('Local MongoDB service not reachable. Starting in-memory MongoDB server for testing...');
      mongod = await MongoMemoryServer.create();
      process.env.MONGODB_URI = mongod.getUri();
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('✅ Connected to in-memory MongoDB instance.');
    }

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(PORT, resolve));
    console.log(`Test server running on port ${PORT}\n`);

    const testEmail = `test_phase2_${Date.now()}@example.com`;
    const testUsername = `user_${Date.now().toString().slice(-6)}`;
    const testPassword = 'Password123!';
    let accessToken = '';
    let refreshTokenCookie = '';
    let oldRefreshTokenCookie = '';

    // Test 1: Register User
    console.log('[Test 1] Register new user...');
    const regRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Test User',
        username: testUsername,
        email: testEmail,
        password: testPassword,
      }),
    });
    const regData = await regRes.json();
    const setCookieHeader = regRes.headers.get('set-cookie');
    if (regRes.status === 201 && regData.success && setCookieHeader && regData.data.accessToken) {
      console.log('✅ Passed: User registered successfully with access token and HttpOnly refresh cookie.');
      accessToken = regData.data.accessToken;
      refreshTokenCookie = setCookieHeader.split(';')[0];
    } else {
      throw new Error(`Test 1 Failed: Status ${regRes.status}, Data: ${JSON.stringify(regData)}`);
    }

    // Test 2: Duplicate Email Registration
    console.log('\n[Test 2] Test duplicate email registration...');
    const dupEmailRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Test User 2',
        username: `${testUsername}_2`,
        email: testEmail,
        password: testPassword,
      }),
    });
    const dupEmailData = await dupEmailRes.json();
    if (dupEmailRes.status === 409 && dupEmailData.code === 'EMAIL_EXISTS') {
      console.log('✅ Passed: Duplicate email blocked with standardized EMAIL_EXISTS code.');
    } else {
      throw new Error(`Test 2 Failed: Expected EMAIL_EXISTS, got ${JSON.stringify(dupEmailData)}`);
    }

    // Test 3: Duplicate Username Registration
    console.log('\n[Test 3] Test duplicate username registration...');
    const dupUserRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Test User 3',
        username: testUsername,
        email: `other_${Date.now()}@example.com`,
        password: testPassword,
      }),
    });
    const dupUserData = await dupUserRes.json();
    if (dupUserRes.status === 409 && dupUserData.code === 'USERNAME_EXISTS') {
      console.log('✅ Passed: Duplicate username blocked with standardized USERNAME_EXISTS code.');
    } else {
      throw new Error(`Test 3 Failed: Expected USERNAME_EXISTS, got ${JSON.stringify(dupUserData)}`);
    }

    // Test 4: Login with Wrong Password
    console.log('\n[Test 4] Login with incorrect password...');
    const wrongPassRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        emailOrUsername: testEmail,
        password: 'WrongPassword999!',
      }),
    });
    const wrongPassData = await wrongPassRes.json();
    if (wrongPassRes.status === 401 && wrongPassData.code === 'INVALID_CREDENTIALS') {
      console.log('✅ Passed: Login rejected with standardized INVALID_CREDENTIALS code.');
    } else {
      throw new Error(`Test 4 Failed: Expected INVALID_CREDENTIALS, got ${JSON.stringify(wrongPassData)}`);
    }

    // Test 5: Login with Valid Credentials
    console.log('\n[Test 5] Login with correct credentials...');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        emailOrUsername: testUsername,
        password: testPassword,
      }),
    });
    const loginData = await loginRes.json();
    const loginCookie = loginRes.headers.get('set-cookie');
    if (loginRes.status === 200 && loginData.success && loginCookie) {
      console.log('✅ Passed: User logged in successfully.');
      accessToken = loginData.data.accessToken;
      oldRefreshTokenCookie = refreshTokenCookie; // Save old cookie to test reuse detection!
      refreshTokenCookie = loginCookie.split(';')[0];
    } else {
      throw new Error(`Test 5 Failed: Status ${loginRes.status}, Data: ${JSON.stringify(loginData)}`);
    }

    // Test 6: Access Protected Route Without Token
    console.log('\n[Test 6] Access protected endpoint without Authorization header...');
    const unauthRes = await fetch(`${BASE_URL}/auth/me`);
    const unauthData = await unauthRes.json();
    if (unauthRes.status === 401 && unauthData.code === 'UNAUTHORIZED') {
      console.log('✅ Passed: Unauthenticated request rejected with UNAUTHORIZED code.');
    } else {
      throw new Error(`Test 6 Failed: Expected UNAUTHORIZED, got ${JSON.stringify(unauthData)}`);
    }

    // Test 7: Access Protected Route With Token
    console.log('\n[Test 7] Access protected endpoint with valid access token...');
    const authRes = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const authData = await authRes.json();
    if (authRes.status === 200 && authData.success && authData.data.email === testEmail) {
      console.log('✅ Passed: Protected endpoint returned correct user profile data.');
    } else {
      throw new Error(`Test 7 Failed: Status ${authRes.status}, Data: ${JSON.stringify(authData)}`);
    }

    // Test 8: Refresh Token Endpoint (Silent Rotation)
    console.log('\n[Test 8] Test token rotation via /refresh endpoint...');
    const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { Cookie: refreshTokenCookie },
    });
    const refreshData = await refreshRes.json();
    const newRefreshCookie = refreshRes.headers.get('set-cookie');
    if (refreshRes.status === 200 && refreshData.success && newRefreshCookie && refreshData.data.accessToken) {
      console.log('✅ Passed: Token rotated successfully. Received new access token and new refresh cookie.');
      oldRefreshTokenCookie = refreshTokenCookie;
      accessToken = refreshData.data.accessToken;
      refreshTokenCookie = newRefreshCookie.split(';')[0];
    } else {
      throw new Error(`Test 8 Failed: Status ${refreshRes.status}, Data: ${JSON.stringify(refreshData)}`);
    }

    // Test 9: Refresh Token Reuse Detection
    console.log('\n[Test 9] Test security: Refresh Token Reuse Detection with old cookie...');
    const reuseRes = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { Cookie: oldRefreshTokenCookie },
    });
    const reuseData = await reuseRes.json();
    const userInDb = await User.findOne({ email: testEmail });
    if (
      (reuseRes.status === 403 || reuseRes.status === 401) &&
      reuseData.code === 'REFRESH_TOKEN_REUSE' &&
      !userInDb.refreshTokenHash
    ) {
      console.log('✅ Passed: Reuse detected! Standardized REFRESH_TOKEN_REUSE code returned and database refreshTokenHash wiped.');
    } else {
      throw new Error(
        `Test 9 Failed: Status ${reuseRes.status}, Data: ${JSON.stringify(reuseData)}, DB Hash exists: ${!!userInDb.refreshTokenHash}`
      );
    }

    // Test 10: Logout User
    console.log('\n[Test 10] Test user logout...');
    const logoutRes = await fetch(`${BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Cookie: refreshTokenCookie,
      },
    });
    const logoutData = await logoutRes.json();
    const logoutCookie = logoutRes.headers.get('set-cookie');
    if (logoutRes.status === 200 && logoutData.success && logoutCookie && logoutCookie.includes('refreshToken=;')) {
      console.log('✅ Passed: User logged out successfully and HttpOnly cookie cleared.');
    } else {
      throw new Error(`Test 10 Failed: Status ${logoutRes.status}, Data: ${JSON.stringify(logoutData)}`);
    }

    // Clean up test user
    console.log('\nCleaning up test user from database...');
    await User.deleteOne({ email: testEmail });
    console.log('✅ Cleaned up successfully.\n');

    console.log('🎉 ALL 10 PHASE 2 AUTHENTICATION & SECURITY TESTS PASSED WITH 100% SUCCESS! 🎉');
  } catch (err) {
    console.error('\n❌ TEST SUITE FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    if (server) server.close();
    if (mongod) await mongod.stop();
    await mongoose.disconnect();
    process.exit(process.exitCode || 0);
  }
};

runTests();
