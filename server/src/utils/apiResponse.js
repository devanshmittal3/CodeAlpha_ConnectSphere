/**
 * Standardized JSON API success response formatter.
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Success notification text
 * @param {Object|Array|null} data - Payload data
 */
export const sendSuccess = (res, statusCode = 200, message = 'Success', data = null) => {
  const responsePayload = {
    success: true,
    message,
  };

  if (data !== null) {
    responsePayload.data = data;
  }

  return res.status(statusCode).json(responsePayload);
};

/**
 * Standardized JSON API error response formatter.
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Error description text
 * @param {Array|null} errors - Validation or stack details
 */
export const sendError = (res, statusCode = 500, message = 'Internal Server Error', errors = null, code = null) => {
  const responsePayload = {
    success: false,
    message,
  };

  if (code !== null) {
    responsePayload.code = code;
  }

  if (errors !== null) {
    responsePayload.errors = errors;
  }

  return res.status(statusCode).json(responsePayload);
};

/**
 * Standardized JSON API paginated success response formatter.
 */
export const sendPaginatedSuccess = (res, statusCode = 200, message = 'Success', data = [], pagination = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    pagination,
  });
};
