import { api } from './Api';

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  forgotPassword: (payload) => api.post('/auth/forgot-password', payload),
  getCurrentUser: () => api.get('/auth/me'),
};