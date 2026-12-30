import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://billingsystembe.onrender.com/api',
});

// Always attach the latest JWT token on outgoing requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const RETRY_DELAYS = [3000, 5000, 8000];

// Retry failed GET requests and /auth/login on network errors or 502/503/504 while backend wakes up from sleep
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error?.config;
    const status = error?.response?.status;
    const isNetworkOrServerError = !error.response || [502, 503, 504].includes(status);
    const method = String(config?.method || '').toUpperCase();
    const url = String(config?.url || '');
    const isEligibleForRetry = config && (method === 'GET' || url.includes('/auth/login'));

    if (isNetworkOrServerError && isEligibleForRetry) {
      config._retryCount = config._retryCount || 0;
      if (config._retryCount < RETRY_DELAYS.length) {
        const delay = RETRY_DELAYS[config._retryCount];
        config._retryCount += 1;
        await new Promise((resolve) => setTimeout(resolve, delay));
        return api(config);
      }
    }

    if (status === 401 && !url.includes('/auth/login')) {
      window.dispatchEvent(new CustomEvent('auth:expired'));
    }

    return Promise.reject(error);
  }
);

export default api;
