import axios from 'axios';
import { API_URL } from '@/constants/config';

// Single centralized Axios instance. Cookies carry the session, so there is
// never a token for this client to manage or store.
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

function readCookie(name) {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

// Double-submit CSRF: echo the readable csrf_token cookie back as a header
// on every state-changing request.
api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrfToken = readCookie('csrf_token');
    if (csrfToken) config.headers['x-csrf-token'] = csrfToken;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // No `response` means the request never reached the server (offline,
    // DNS failure, timeout) — callers that support offline queueing check
    // this flag to decide whether to queue instead of showing an error.
    const isNetworkError = !error.response;
    const message = error.response?.data?.message || 'Something went wrong. Please try again.';
    const wrapped = new Error(message);
    wrapped.isNetworkError = isNetworkError;
    return Promise.reject(wrapped);
  }
);
