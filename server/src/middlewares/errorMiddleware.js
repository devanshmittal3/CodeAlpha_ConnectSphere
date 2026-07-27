import logger from '../utils/logger.js';
import { sendError } from '../utils/apiResponse.js';

/**
 * Global structured exception handling middleware for Express.
 */
const errorMiddleware = (err, req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  logger.error(`[${req.method} ${req.url}] ${statusCode} - ${message}`);

  if (process.env.NODE_ENV === 'development') {
    return sendError(res, statusCode, message, err.stack, err.code || null);
  }

  // In production, suppress stack trace and internal database error strings
  if (!err.isOperational) {
    return sendError(res, 500, 'Something went wrong on our end', null, 'INTERNAL_ERROR');
  }

  return sendError(res, statusCode, message, null, err.code || null);
};

export default errorMiddleware;
