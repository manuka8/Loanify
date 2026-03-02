import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:7000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('loanify_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('loanify_token');
      localStorage.removeItem('loanify_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
