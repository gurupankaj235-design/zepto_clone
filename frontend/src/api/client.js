import axios from 'axios';
import { isTokenExpired, clearAuthStorage, triggerSessionExpired } from '../utils/token';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000';

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

/**
 * Checks whether an endpoint genuinely requires authentication in Flask backend.
 * Public routes: /, /db_check, /login, /register, GET /products, GET /products/:id, POST /orders.
 */
const isProtectedRequest = (config) => {
  const url = (config.url || '').split('?')[0].replace(/^\//, '');
  const method = (config.method || 'get').toLowerCase();

  // Public system & auth endpoints
  if (url === '' || url === 'db_check' || url === 'login' || url === 'register') {
    return false;
  }

  // Public catalog browsing: GET products or GET products/:id
  if (method === 'get' && /^products(\/\d+)?$/.test(url)) {
    return false;
  }

  // Public order placement: POST orders
  if (method === 'post' && url === 'orders') {
    return false;
  }

  // All other routes (/admin, /customers, /inventory, /riders, /deliveries, etc.) are protected
  return true;
};

// Request Interceptor: Inspect token expiration BEFORE dispatching protected requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('zepto_token');

    if (token) {
      if (isTokenExpired(token)) {
        // Token has expired!
        clearAuthStorage();

        if (isProtectedRequest(config)) {
          // Reject immediately without sending a doomed request that will fail with 401
          triggerSessionExpired('Your session has expired. Please log in again.');
          return Promise.reject({
            status: 401,
            message: 'Session expired. Please log in again.',
            isSessionExpired: true,
          });
        }

        // For public requests, strip header and let user browse uninterrupted
        delete config.headers.Authorization;
        return config;
      }

      // Token is valid; attach Bearer token
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Uniform error handling & reactive 401 response handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response ? error.response.status : error.status;
    const errorData = error.response?.data;
    const message = errorData?.error || errorData?.message || error.message || 'Something went wrong';

    if (status === 401) {
      const url = error.config?.url || '';
      const isAuthRoute = url.includes('/login') || url.includes('/register');

      // Do not log out users on bad login credentials or if this was an explicit session expiry
      if (!isAuthRoute && !error.isSessionExpired) {
        triggerSessionExpired('Your session has expired or is invalid. Please sign in again.');
      }
    }

    return Promise.reject({
      status,
      message,
      data: errorData,
      originalError: error,
    });
  }
);

export default apiClient;
