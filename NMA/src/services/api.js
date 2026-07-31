import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL !== undefined ? import.meta.env.VITE_API_BASE_URL : '',
  headers: {
    'Content-Type': 'application/json',
  },
});

let authToken = localStorage.getItem('token') || null;

/**
 * Resolves static/uploaded resource file paths against the base URL or active host origin.
 * @param {string} filePath - Path to file
 * @returns {string} Fully resolved file URL
 */
export const getFileUrl = (filePath) => {
  if (!filePath) return '';
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  const apiBase = import.meta.env.VITE_API_BASE_URL !== undefined ? import.meta.env.VITE_API_BASE_URL : '';
  const cleanPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
  return `${apiBase}${cleanPath}`;
};

/**
 * Sets the authorization token in memory for Axios requests.
 * @param {string} token - The JWT token.
 */
export const setAuthToken = (token) => {
  authToken = token;
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
};

/**
 * Clears the authorization token from memory.
 */
export const clearAuthToken = () => {
  authToken = null;
  localStorage.removeItem('token');
};

// Request interceptor to dynamically inject the JWT token and ngrok skip header if present
api.interceptors.request.use(
  (config) => {
    if (authToken) {
      config.headers['Authorization'] = `Bearer ${authToken}`;
    }
    // Bypass ngrok free-tier browser warning page for API calls
    config.headers['ngrok-skip-browser-warning'] = 'true';
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: if any request returns 401 (token expired / invalid / server
// restarted with a new signing key), wipe all auth state from localStorage immediately.
// On the next render, AuthContext will initialize with no token → guest state.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      authToken = null;
      localStorage.removeItem('token');
      localStorage.removeItem('admin');
      localStorage.removeItem('student');
    }
    return Promise.reject(error);
  }
);

export default api;

