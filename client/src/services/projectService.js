import { api } from './Api';

export const projectService = {
  getAllProjects: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(query ? `/projects?${query}` : '/projects');
  },
  createProject: (payload) => api.post('/projects', payload),
  updateProject: (id, payload) => api.put(`/projects/${id}`, payload),
  deleteProject: (id) => api.delete(`/projects/${id}`),
  getProjectTasks: (projectId) => api.get(`/projects/${projectId}/tasks`),
};