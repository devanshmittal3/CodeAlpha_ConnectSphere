import mongoose from 'mongoose';
import { validateEnv } from '../config/env.js';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Like from '../models/Like.js';

validateEnv();

const seedPosts = async () => {
  console.log('====================================================');
  console.log('     CONNECTSPHERE RICH SEED POSTS GENERATOR       ');
  console.log('====================================================\n');

  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/connectsphere';
    await mongoose.connect(mongoURI);
    console.log(`✓ Connected to MongoDB: ${mongoURI}`);

    // Create or find demo users
    const seedUsersData = [
      {
        fullName: 'Alex Rivera',
        username: 'alex_dev',
        email: 'alex.rivera@connectsphere.dev',
        password: 'Password123!',
        bio: 'Senior Full Stack Engineer | React & Node.js Enthusiast 🚀',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        location: 'San Francisco, CA',
      },
      {
        fullName: 'Sarah Chen',
        username: 'sarah_design',
        email: 'sarah.chen@connectsphere.dev',
        password: 'Password123!',
        bio: 'UI/UX Specialist & Figma Expert | Designing modern digital experiences ✨',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
        location: 'Seattle, WA',
      },
      {
        fullName: 'CodeAlpha Team',
        username: 'codealpha_official',
        email: 'internship@codealpha.dev',
        password: 'Password123!',
        bio: 'Empowering future software engineering leaders through hands-on technical tasks 💻',
        avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80',
        location: 'Global / Remote',
      },
      {
        fullName: 'MERN Architect',
        username: 'mern_guru',
        email: 'architect@connectsphere.dev',
        password: 'Password123!',
        bio: 'MongoDB, Express, React, Node.js System Architecture & Cloud Scaling ⚡',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
        location: 'Austin, TX',
      },
    ];

    const userMap = {};
    for (const userData of seedUsersData) {
      let user = await User.findOne({ username: userData.username });
      if (!user) {
        user = await User.create(userData);
        console.log(`✓ Created user: @${user.username}`);
      } else {
        console.log(`✓ Existing user found: @${user.username}`);
      }
      userMap[userData.username] = user;
    }

    // Define rich posts
    const samplePosts = [
      {
        author: userMap['codealpha_official']._id,
        content: '🚀 Welcome to CodeAlpha Full Stack Development Internship Task 2! ConnectSphere is built with a modular MERN stack, robust JWT authentication, engagement engines, and optimized MongoDB feed pipelines.',
        image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop&q=80',
        visibility: 'public',
        createdAt: new Date(Date.now() - 1000 * 60 * 5),
      },
      {
        author: userMap['alex_dev']._id,
        content: 'Building asynchronous aggregation pipelines in MongoDB for feed generation reduces query time from 450ms down to 18ms under load. Indexing { author: 1, createdAt: -1 } is a must! ⚡ #MERNStack #MongoDB',
        image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
        visibility: 'public',
        createdAt: new Date(Date.now() - 1000 * 60 * 30),
      },
      {
        author: userMap['sarah_design']._id,
        content: 'Dark mode glassmorphism UI with subtle micro-animations makes any social platform feel instant and premium! What color palette are you using for your modern web apps? 🎨✨ #UIUX #React',
        image: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&auto=format&fit=crop&q=80',
        visibility: 'public',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
      },
      {
        author: userMap['mern_guru']._id,
        content: 'JWT refresh token rotation stored in HttpOnly, SameSite cookies combined with in-memory access tokens gives you maximum security while preserving seamless user sessions. 🔐 #WebSecurity #NodeJS',
        image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&auto=format&fit=crop&q=80',
        visibility: 'public',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
      },
      {
        author: userMap['alex_dev']._id,
        content: 'Pro tip for React 18 apps: optimistic UI updates with automatic state rollback provide immediate feedback on Like & Comment actions, giving a desktop-grade snappy feel! 🚀 #React18',
        image: '',
        visibility: 'public',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
      },
      {
        author: userMap['sarah_design']._id,
        content: 'Consistency is key in enterprise component design systems. Predefined Tailwind classes + CSS variables ensure dark mode and mobile responsiveness stay crisp everywhere! 📱💻',
        image: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?w=1200&auto=format&fit=crop&q=80',
        visibility: 'public',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
      },
    ];

    let createdCount = 0;
    for (const pData of samplePosts) {
      const existing = await Post.findOne({ content: pData.content });
      if (!existing) {
        const post = await Post.create(pData);
        createdCount++;

        // Add sample comments to make posts active
        if (pData.author.equals(userMap['codealpha_official']._id)) {
          await Comment.create({
            post: post._id,
            author: userMap['alex_dev']._id,
            content: 'Great architecture requirements! Everything is running smoothly with MongoDB.',
          });
          await Comment.create({
            post: post._id,
            author: userMap['sarah_design']._id,
            content: 'Love the dark mode UI design!',
          });
          post.commentsCount = 2;
        }

        // Add sample likes
        await Like.create({ user: userMap['sarah_design']._id, post: post._id });
        await Like.create({ user: userMap['alex_dev']._id, post: post._id });
        post.likesCount = 2;
        await post.save();

        console.log(`✓ Created post by ID ${post._id}`);
      }
    }

    console.log(`\n✓ Seeded ${createdCount} new posts into MongoDB collection!`);
    console.log('====================================================');
    console.log('        ✓ POST SEEDING COMPLETED SUCCESSFULLY       ');
    console.log('====================================================\n');
  } catch (err) {
    console.error(`❌ Seeding failed: ${err.message}`);
  } finally {
    await mongoose.disconnect();
  }
};

seedPosts();
