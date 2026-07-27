/**
 * In-memory JWT access token store.
 * Prevents localStorage XSS vulnerabilities while avoiding React closure traps in Axios interceptors.
 */
let accessToken = null;

export const getAccessToken = () => accessToken;

export const setAccessToken = (token) => {
  accessToken = token;
};

export const clearAccessToken = () => {
  accessToken = null;
};

export default {
  getAccessToken,
  setAccessToken,
  clearAccessToken,
};
