import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 120000,
  // WHY: withCredentials tells the browser to send httpOnly cookies with every request
  // WHY: Without this, the JWT cookie won't be sent to the backend
  withCredentials: true,
});

// WHY: No request interceptor needed!
// WHY: The browser automatically attaches the httpOnly cookie
// WHY: Previously we had localStorage.getItem('token') here — REMOVED for security

// Response interceptor — handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // WHY: No localStorage.removeItem needed — the cookie is httpOnly
      // WHY: Just redirect to login if not already there
      if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
