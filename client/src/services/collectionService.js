import api from './api';

export const collectionService = {
  listCollections: async () => {
    const res = await api.get('/collections');
    return res.data;
  },

  createCollection: async ({ name, description, department, category }) => {
    const res = await api.post('/collections', { name, description, department, category });
    return res.data;
  },

  getCollection: async (id) => {
    const res = await api.get(`/collections/${id}`);
    return res.data;
  },

  updateCollection: async (id, updates) => {
    const res = await api.put(`/collections/${id}`, updates);
    return res.data;
  },

  deleteCollection: async (id) => {
    const res = await api.delete(`/collections/${id}`);
    return res.data;
  },

  getCollectionDocuments: async (id) => {
    const res = await api.get(`/collections/${id}/documents`);
    return res.data;
  }
};

export const adminService = {
  getDashboard: async () => {
    const res = await api.get('/admin/dashboard');
    return res.data;
  },

  getDocumentsAnalytics: async () => {
    const res = await api.get('/admin/documents');
    return res.data;
  },

  getAnalytics: async () => {
    const res = await api.get('/admin/analytics');
    return res.data;
  },

  getProcessingLogs: async (page = 1, limit = 50, status = 'All') => {
    const params = new URLSearchParams({ page, limit });
    if (status && status !== 'All') params.append('status', status);
    const res = await api.get(`/admin/processing-logs?${params.toString()}`);
    return res.data;
  },

  getSearchLogs: async (page = 1, limit = 50, status = 'All') => {
    const params = new URLSearchParams({ page, limit });
    if (status && status !== 'All') params.append('status', status);
    const res = await api.get(`/admin/search-logs?${params.toString()}`);
    return res.data;
  }
};
