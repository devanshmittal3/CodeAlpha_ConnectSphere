import { sendError } from '../utils/apiResponse.js';

/**
 * Express middleware to validate incoming requests against a Zod schema.
 * @param {Object} schema - Zod object schema
 */
export const validateRequest = (schema) => {
  return async (req, res, next) => {
    try {
      const parsed = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      if (parsed.body) {
        req.body = parsed.body;
      }
      if (parsed.query) {
        req.query = parsed.query;
      }
      if (parsed.params) {
        req.params = parsed.params;
      }
      return next();
    } catch (error) {
      if (error.errors) {
        const formattedErrors = error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        return sendError(res, 400, 'Validation Error', formattedErrors);
      }
      return sendError(res, 400, 'Invalid request payload');
    }
  };
};

export default validateRequest;
