import axios from 'axios';
import { getPortalFromPath, getTokenForPortal, clearPortalSession } from '../store/authStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const portal = getPortalFromPath(
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const token = getTokenForPortal(portal);
  if (token && config.headers && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined' && window.location.pathname !== '/') {
        const portal = getPortalFromPath(window.location.pathname);
        clearPortalSession(portal);
      }
    }
    return Promise.reject(error);
  }
);

let lastWarmupAt = 0;
export function warmupBackend(): void {
  const now = Date.now();
  if (now - lastWarmupAt < 5 * 60 * 1000) return;
  lastWarmupAt = now;
  api
    .get('/health', { timeout: 60000 })
    .then(() => {
      lastWarmupAt = Date.now();
    })
    .catch(() => {
      // Reset so subsequent navigation can retry waking up the server
      lastWarmupAt = 0;
    });
}

export default api;
