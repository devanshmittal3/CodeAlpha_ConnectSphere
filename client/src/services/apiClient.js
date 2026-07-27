import axios from 'axios';
import { API_BASE_URL, API_ENDPOINTS } from '../config/api.js';
import { getAccessToken, setAccessToken, clearAccessToken } from '../utils/tokenStore.js';

/**
 * Pre-configured Axios instance with authorization header injection and error interception.
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request Interceptor: Attach JWT Access Token from in-memory store if available
apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let refreshQueue = [];

const processQueue = (error, token = null) => {
  refreshQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  refreshQueue = [];
};

// Response Interceptor: Handle global errors and 401 Unauthorized token refresh rotation
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const errorCode = error.response?.data?.code;

    const isAuthEndpoint =
      originalRequest?.url?.includes(API_ENDPOINTS.AUTH.LOGIN) ||
      originalRequest?.url?.includes(API_ENDPOINTS.AUTH.REGISTER) ||
      originalRequest?.url?.includes(API_ENDPOINTS.AUTH.LOGOUT) ||
      originalRequest?.url?.includes(API_ENDPOINTS.AUTH.REFRESH);

    // If error is 401 Unauthorized and not already retrying, and not from an auth endpoint itself
    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      if (isRefreshing) {
        // Queue this request while token refresh is in progress
        return new Promise((resolve, reject) => {
          refreshQueue.push({
            resolve: (token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(apiClient(originalRequest));
            },
            reject: (err) => {
              reject(err);
            },
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Use standard axios without interceptors to prevent refresh recursion loops
        const response = await axios.post(
          `${API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`,
          {},
          { withCredentials: true }
        );

        const newAccessToken = response.data?.data?.accessToken;
        if (!newAccessToken) {
          throw new Error('No access token returned from refresh');
        }

        setAccessToken(newAccessToken);
        processQueue(null, newAccessToken);
        isRefreshing = false;

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        clearAccessToken();

        // Dispatch event so AuthContext can clean up user state and redirect to login
        window.dispatchEvent(new Event('auth:unauthorized'));

        const message = refreshError.response?.data?.message || 'Session expired. Please log in again.';
        return Promise.reject({
          status: 401,
          code: refreshError.response?.data?.code || 'UNAUTHORIZED',
          message,
          data: refreshError.response?.data,
        });
      }
    }

    const message = error.response?.data?.message || error.message || 'Network Error';
    return Promise.reject({
      status: error.response?.status,
      code: errorCode || null,
      message,
      data: error.response?.data,
    });
  }
);

export default apiClient;
