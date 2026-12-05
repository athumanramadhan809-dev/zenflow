import { api } from './Api';

export const userService = {
  getTeamMembers: () => api.get('/users'),
  inviteMember: (payload) => api.post('/users', payload),
  updateProfile: (payload) => api.put('/users/profile', payload),
};