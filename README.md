# 🌐 ConnectSphere — Production-Grade MERN Social Platform

> **CodeAlpha Software Engineering Internship — Task 2**  
> A full-stack, enterprise-ready social network built with **MongoDB**, **Express.js**, **React 18**, and **Node.js**, styled with modern **TailwindCSS** and powered by robust security, soft-delete data integrity, and real-time social graph capabilities.

---

## 🌟 Overview & Key Features

**ConnectSphere** is built to deliver a seamless, high-performance social networking experience. It fulfills all requirements specified in CodeAlpha Task 2 while incorporating production hardening, accessibility, and modern UI/UX design patterns.

### 🔑 Core Features & Architectural Highlights
* 🛡️ **JWT Security & Token Rotation**: HttpOnly cookie-based refresh token rotation paired with short-lived access tokens.
* 🗄️ **MongoDB Social Database Engine**: Fully relational Mongoose schemas (`users`, `posts`, `comments`, `likes`, `follows`) backed by indexed queries.
* 📸 **Native File Upload Engine**: Client-side canvas image auto-compression + native local file picker (`FileReader` Data URLs) for profile avatars, cover banners, and post images.
* 💬 **Nested Comment Engine**: 1-level depth enforcement with 2-query hydration for high-throughput comment threads.
* ⚡ **Optimistic UI & Soft Delete**: Instant UI feedback on likes, comments, and posts with soft-delete data preservation (`isDeleted: true`).
* 🔍 **Live Search & Discovery**: Dynamic search bar for users, posts, and `#hashtags`, with topic-based filtering on the Explore hub.
* 🔔 **Activity & Notifications Hub**: Interactive alerts for likes, comments, mentions, and follows with persistent unread badge indicators sync'd to `localStorage`.
* 🎨 **Luxury Aesthetics**: Dark/Light mode, indigo-violet brand tokens, glassmorphic cards, micro-animations, and complete keyboard accessibility.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router v6, TailwindCSS, Lucide Icons, Axios |
| **Backend** | Node.js, Express.js, Mongoose ODM, JSON Web Tokens (JWT), Bcrypt.js |
| **Database** | MongoDB Atlas / Local MongoDB Server |
| **Security & Quality** | Helmet, CORS, Express Rate Limit, MongoSanitize, ESLint (0 warnings) |

---

## 📁 Repository Directory Structure

```text
ConnectSphere/
├── client/                      # React 18 Frontend Application
│   ├── src/
│   │   ├── components/          # Reusable UI Components
│   │   │   ├── comment/         # CommentCard, ReplyCard, CreateCommentForm
│   │   │   ├── common/          # Avatar, Button, Badge, ErrorBoundary
│   │   │   ├── feed/            # FeedContainer, FeedHeader
│   │   │   ├── layout/          # Navbar, Sidebar, RightPanel, Footer
│   │   │   ├── notification/    # NotificationItem
│   │   │   ├── post/            # PostCard, CreatePostCard, LikeButton, Modals
│   │   │   └── profile/         # ProfileHeader, EditProfileModal, SuggestedUsers
│   │   ├── context/             # AuthContext (JWT state management)
│   │   ├── hooks/               # Custom React Hooks (useTheme, usePostFeed)
│   │   ├── pages/               # Feed, Explore, Notifications, Profile, Auth
│   │   ├── services/            # Axios API Client & Services
│   │   └── styles/              # Global Tailwind CSS & Custom Animations
│   ├── package.json
│   └── tailwind.config.js
├── server/                      # Node.js Express REST API Backend
│   ├── src/
│   │   ├── config/              # Database (Mongoose) & Environment Validators
│   │   ├── controllers/         # Auth, User, Post, Engagement & Notification Controllers
│   │   ├── middlewares/         # AuthGuard, RateLimiter, ErrorHandler
│   │   ├── models/              # Mongoose Schemas (User, Post, Comment, Like, Follow)
│   │   ├── routes/              # Express API Routes (/api/v1/...)
│   │   ├── scripts/             # Phase Verification Test Suite (`verifyPhase6.js`)
│   │   ├── services/            # Business Logic & DB Query Services
│   │   └── validations/         # Request Body Validation Schemas
│   ├── app.js                   # Express Application Setup
│   ├── index.js                 # Server Entry Point
│   └── package.json
├── .env.example                 # Template Environment Variables
├── render.yaml                  # Cloud Deployment Blueprint
├── vercel.json                  # Vercel SPA Routing Config
└── README.md                    # Technical Documentation
```

---

## 🚀 Getting Started Locally

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **MongoDB**: Local instance running on `mongodb://127.0.0.1:27017` OR a **MongoDB Atlas Connection URI**.

### 2. Environment Setup

Create a `.env` file inside the `server/` directory using `.env.example` as reference:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/connectsphere
JWT_ACCESS_SECRET=connectsphere_access_secret_production_2026
JWT_REFRESH_SECRET=connectsphere_refresh_secret_production_2026
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Installation

Run the following commands in your terminal:

```bash
# Clone the repository
git clone https://github.com/devanshmittal3/CodeAlpha_ConnectSphere.git
cd CodeAlpha_ConnectSphere

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 4. Running Development Servers

Open two terminal windows:

```bash
# Terminal 1: Start Backend Express Server (Port 5000)
cd server
npm run dev

# Terminal 2: Start Frontend React Vite Server (Port 5173)
cd client
npm run dev
```

Navigate to `http://localhost:5173` in your browser.

---

## 🧪 Testing & Production Verification

ConnectSphere includes automated test suites to verify database integrity and lint compliance.

```bash
# Run 100% Phase 6 Backend Verification Suite
node server/src/scripts/verifyPhase6.js

# Run Frontend ESLint Strict Quality Audit
cd client
npm run lint
```

---

## 🌐 Deployment Configuration

- **Render Cloud Hosting**: Blueprint included in `render.yaml` for 1-click web service deployment.
- **Vercel**: Frontend routing configuration pre-configured in `vercel.json`.

---

## 📜 CodeAlpha Internship Attribution

This platform was developed as part of **Task 2** for the **CodeAlpha Software Engineering Internship**. 

- **Project**: ConnectSphere Social Platform
- **Developer**: Devansh Mittal
- **Task Requirement**: Full MERN Stack Social Network with MongoDB collections (`users`, `posts`, `comments`, `likes`, `follows`).

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.
