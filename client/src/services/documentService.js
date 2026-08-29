import api from './api';

export const documentService = {
  listDocuments: async ({ page = 1, limit = 20, category = 'All', department = 'All', status = 'All', search = '' }) => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('limit', limit);
    if (category && category !== 'All') params.append('category', category);
    if (department && department !== 'All') params.append('department', department);
    if (status && status !== 'All') params.append('status', status);
    if (search) params.append('search', search);

    const res = await api.get(`/documents?${params.toString()}`);
    return res.data;
  },

  uploadDocument: async (formData, onProgress) => {
    const res = await api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
    });
    return res.data;
  },

  getDocument: async (id) => {
    const res = await api.get(`/documents/${id}`);
    return res.data;
  },

  updateDocument: async (id, updates) => {
    const res = await api.put(`/documents/${id}`, updates);
    return res.data;
  },

  deleteDocument: async (id) => {
    const res = await api.delete(`/documents/${id}`);
    return res.data;
  },

  getDocumentStatus: async (id) => {
    const res = await api.get(`/documents/${id}/status`);
    return res.data;
  },

  getDocumentChunks: async (id) => {
    const res = await api.get(`/documents/${id}/chunks`);
    return res.data;
  },

  reprocessDocument: async (id) => {
    const res = await api.post(`/documents/${id}/reprocess`);
    return res.data;
  }
};
