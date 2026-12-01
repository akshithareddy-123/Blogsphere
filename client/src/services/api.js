import axios from 'axios';
import handleDemoRequest from './demoFallback';

const rawApiUrl = import.meta.env.VITE_API_URL;
const baseURL = rawApiUrl
  ? `${rawApiUrl.replace(/\/+$/, '')}/api`
  : '/api';

let fallbackActive = false;

export const isDemoFallbackActive = () => fallbackActive;

const isHtmlPayload = (data) =>
  typeof data === 'string' && data.trim().startsWith('<');

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach Authorization Bearer token and route to demo fallback when backend is unavailable
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('blogsphere_token');
    if (token && token !== 'undefined' && token !== 'null') {
      config.headers.Authorization = `Bearer ${token}`;
      if (!rawApiUrl && token.startsWith('demo_token_')) {
        fallbackActive = true;
      }
    }

    if (!rawApiUrl && fallbackActive) {
      config.adapter = () => handleDemoRequest(config);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle HTML static fallback responses and unauthenticated 401 responses
api.interceptors.response.use(
  (response) => {
    if (!rawApiUrl && isHtmlPayload(response.data)) {
      fallbackActive = true;
      return handleDemoRequest(response.config);
    }
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const respData = error.response?.data;
    const isNonJsonPayload = typeof respData !== 'object' || respData === null;
    const shouldFallback =
      !rawApiUrl &&
      !error.config?.__retriedDemo &&
      (!error.response ||
        isHtmlPayload(respData) ||
        status === 405 ||
        (status >= 404 && isNonJsonPayload));

    if (shouldFallback && error.config) {
      fallbackActive = true;
      error.config.__retriedDemo = true;
      return handleDemoRequest(error.config);
    }

    if (error.response && error.response.status === 401) {
      // If token expired or invalid, clear stale token
      // Note: we avoid force redirect on public pages
      const currentPath = window.location.pathname;
      if (
        currentPath.includes('/create') ||
        currentPath.includes('/edit') ||
        currentPath.includes('/dashboard') ||
        currentPath.includes('/admin') ||
        currentPath.includes('/bookmarks')
      ) {
        localStorage.removeItem('blogsphere_token');
        localStorage.removeItem('blogsphere_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
