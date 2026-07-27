/**
 * Generates secure, production-ready HttpOnly cookie configuration for JWT refresh tokens.
 * @returns {object} Express cookie options object
 */
export const getRefreshCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true, // Prevent client-side JavaScript from accessing the cookie (mitigates XSS)
    secure: isProduction, // Require HTTPS in production
    sameSite: 'strict', // Strictly restrict cross-site requests (mitigates CSRF)
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds matching JWT_REFRESH_EXPIRES_IN
    path: '/', // Valid across the entire application domain
  };
};

export const getClearCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'strict',
    path: '/',
  };
};

export default getRefreshCookieOptions;
