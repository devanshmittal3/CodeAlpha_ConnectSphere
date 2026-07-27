import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import corsOptions from './config/cors.js';
import { validateEnv } from './config/env.js';
import globalRateLimiter from './middlewares/rateLimiter.js';
import errorMiddleware from './middlewares/errorMiddleware.js';
import routes from './routes/index.js';

// Validate required environment variables on startup
validateEnv();

const app = express();

// Security HTTP Headers
app.use(helmet());

// Cross-Origin Resource Sharing Whitelist
app.use(cors(corsOptions));

// Cookie Parser Middleware for HttpOnly refresh tokens
app.use(cookieParser());

// HTTP Request Logger
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Body Parsing Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// NoSQL Injection Sanitization
app.use(mongoSanitize());

// Global Rate Limiting
app.use('/api', globalRateLimiter);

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
