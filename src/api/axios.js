import axios from 'axios';

const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5001/api').replace(/\/$/, '');

const API = axios.create({
  baseURL: BASE_URL,
  withCredentials: true
});

// Request interceptor: attach token
API.interceptors.request.use(config => {
  const token = localStorage.getItem('mindwell_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor: handle 401 on protected routes, try refresh
API.interceptors.response.use(
  response => response,
  async error => {
    const reqUrl = error.config?.url || '';
    const isAuthAttempt = reqUrl.includes('/auth/login') || reqUrl.includes('/auth/register') || reqUrl.includes('/auth/refresh');

    if (error.response?.status === 401 && !isAuthAttempt && !error.config?._retry) {
      error.config._retry = true;
      try {
        const { data } = await axios.get(`${BASE_URL}/auth/refresh`, { withCredentials: true });
        localStorage.setItem('mindwell_token', data.token);
        error.config.headers.Authorization = `Bearer ${data.token}`;
        return API(error.config);
      } catch {
        localStorage.removeItem('mindwell_token');
        localStorage.removeItem('mindwell_user');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default API;