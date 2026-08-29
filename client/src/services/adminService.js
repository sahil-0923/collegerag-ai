import api from './api';

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getAnalytics: () => api.get('/admin/analytics'),
  getDocumentsAnalytics: () => api.get('/admin/documents/analytics'),
  getSearchLogs: (page = 1, limit = 20) =>
    api.get(`/admin/logs/search?page=${page}&limit=${limit}`),
  getProcessingLogs: (page = 1, limit = 20) =>
    api.get(`/admin/logs/processing?page=${page}&limit=${limit}`),
  getUsers: (page = 1, limit = 20) =>
    api.get(`/admin/users?page=${page}&limit=${limit}`),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`)
};
