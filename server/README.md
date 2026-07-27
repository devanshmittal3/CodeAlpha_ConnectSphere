# ConnectSphere API Server

This is the backend REST API for **ConnectSphere**, a production-grade MERN Stack Social Media Platform built for the CodeAlpha Full Stack Development Internship (Task 2).

## Phase 1 Foundation

In Phase 1, only system infrastructure, middleware pipelines, database connection pooling, and the health check endpoint are configured. All feature modules (Auth, Users, Posts, Comments, Likes, Notifications) are initialized as clean architecture placeholders.

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and adjust the MongoDB connection string or port if needed:
```bash
cp .env.example .env
```

### 3. Run Development Server
```bash
npm run dev
```

### 4. Verify Health Endpoint
Send a GET request to test the server and database status:
```bash
curl http://localhost:5000/api/v1/health
```

Expected response:
```json
{
  "success": true,
  "message": "ConnectSphere API Running",
  "database": "Connected",
  "environment": "development"
}
```
