import { api } from './Api';

export const taskService = {
  getMyTasks: () => api.get('/tasks/my-tasks'),
  createTask: (payload) => api.post('/tasks', payload),
  updateTask: (id, payload) => api.put(`/tasks/${id}`, payload),
  updateTaskStatus: (id, status) => api.patch(`/tasks/${id}/status`, { status }),
};