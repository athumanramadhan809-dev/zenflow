import { api } from './Api';

export const notificationService = {
  getMyNotifications: () => api.get('/notifications'),
  createNotification: (payload) => api.post('/notifications', payload),
  markAllAsRead: () => api.patch('/notifications/read-all'),
};