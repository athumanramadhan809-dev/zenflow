import { api } from './Api';

export const authService = {
  login: (credentials) => api.post('api/auth/login', credentials),
  register: (userData) => api.post('api/auth/register', userData),
  forgotPassword: (payload) => api.post('api/auth/forgot-password', payload),
  getCurrentUser: () => api.get('api/auth/me'),
};