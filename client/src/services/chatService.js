import { api } from './Api';

export const chatService = {
  getMessages: () => api.get('/chat'),
  sendMessage: (payload) => api.post('/chat', payload),
};