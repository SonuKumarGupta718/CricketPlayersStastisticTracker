import axios from 'axios';

/**
 * Configure central Axios client instance.
 * Sets the backend endpoint URL to Port 8081.
 * Automatically injects the stored JWT token into all outgoing requests via interceptors.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8081',
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
