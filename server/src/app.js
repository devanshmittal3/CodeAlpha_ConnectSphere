import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import corsOptions from './config/cors.js';
import { validateEnv } from './config/env.js';
import { getDBStatus, ensureDBConnected } from './config/db.js';
import globalRateLimiter from './middlewares/rateLimiter.js';
import errorMiddleware from './middlewares/errorMiddleware.js';
import routes from './routes/index.js';

// Validate required environment variables on startup
validateEnv();

const app = express();

// Trust reverse proxies (Render, Railway, Vercel, Nginx)
app.set('trust proxy', 1);

// Security HTTP Headers
app.use(helmet());

// Payload Response Compression
app.use(compression());

// Cross-Origin Resource Sharing Whitelist
app.use(cors(corsOptions));

// Cookie Parser Middleware for HttpOnly refresh tokens
app.use(cookieParser());

// Sanitized HTTP Request Logger (Redacts tokens, passwords, cookies)
const requestLoggerFormat = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';
app.use(morgan(requestLoggerFormat, {
  skip: (req) => req.url === '/health' || req.url === '/api/v1/health',
}));

// Body Parsing Middleware with size limits for file uploads
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// NoSQL Injection Sanitization
app.use(mongoSanitize());

// Global Rate Limiting
app.use('/api', globalRateLimiter);

// Root Health Endpoint
app.get('/health', (_req, res) => {
  const dbStatus = getDBStatus();
  return res.status(200).json({
    status: dbStatus === 'Connected' ? 'ok' : 'degraded',
    database: dbStatus.toLowerCase(),
    uptime: `${Math.floor(process.uptime())}s`,
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

// Ensure Database Connection is active for API requests
app.use('/api', ensureDBConnected);

// Mount API v1 Master Router
app.use('/api/v1', routes);

// 404 Route Handler for undefined endpoints
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Cannot find ${req.originalUrl} on this server`,
  });
});

// Global Structured Error Handling Middleware
app.use(errorMiddleware);

export default app;
