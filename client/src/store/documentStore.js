import { create } from 'zustand';
import { documentService } from '../services/documentService';

export const useDocumentStore = create((set, get) => ({
  documents: [],
  totalDocuments: 0,
  currentPage: 1,
  totalPages: 1,
  isLoading: false,
  uploadProgress: 0,
  isUploading: false,
  selectedCategory: 'All',
  selectedDepartment: 'All',
  selectedStatus: 'All',
  searchQuery: '',
  activeDocument: null,
  activeDocumentLogs: [],
  activeDocumentChunks: [],
  error: null,

  setFilters: (filters) => set((state) => ({ ...state, ...filters, currentPage: 1 })),

  fetchDocuments: async (page = 1) => {
    set({ isLoading: true, currentPage: page });
    const { selectedCategory, selectedDepartment, selectedStatus, searchQuery } = get();

    try {
      const data = await documentService.listDocuments({
        page,
        limit: 10,
        category: selectedCategory,
        department: selectedDepartment,
        status: selectedStatus,
        search: searchQuery
      });

      set({
        documents: data.data || [],
        totalDocuments: data.pagination?.total || 0,
        totalPages: data.pagination?.totalPages || 1,
        isLoading: false,
        error: null
      });
    } catch (err) {
      set({ isLoading: false, error: err.message });
    }
  },

  uploadDocument: async (formData) => {
    set({ isUploading: true, uploadProgress: 0, error: null });
    try {
      const data = await documentService.uploadDocument(formData, (progress) => {
        set({ uploadProgress: progress });
      });

      set({ isUploading: false, uploadProgress: 100 });
      get().fetchDocuments(1);
      return data.data;
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      set({ isUploading: false, uploadProgress: 0, error: msg });
      throw new Error(msg);
    }
  },

  fetchDocumentDetails: async (id) => {
    set({ isLoading: true, activeDocument: null, activeDocumentLogs: [], activeDocumentChunks: [] });
    try {
      const [docData, chunksData] = await Promise.all([
        documentService.getDocument(id),
        documentService.getDocumentChunks(id)
      ]);

      set({
        activeDocument: docData.data.document,
        activeDocumentLogs: docData.data.logs || [],
        activeDocumentChunks: chunksData.data || [],
        isLoading: false
      });
    } catch (err) {
      set({ isLoading: false, error: err.message });
    }
  },

  deleteDocument: async (id) => {
    try {
      await documentService.deleteDocument(id);
      set((state) => ({
        documents: state.documents.filter(d => d._id !== id),
        totalDocuments: Math.max(0, state.totalDocuments - 1)
      }));
    } catch (err) {
      set({ error: err.message });
      throw err;
    }
  },

  reprocessDocument: async (id) => {
    try {
      await documentService.reprocessDocument(id);
      get().fetchDocumentDetails(id);
    } catch (err) {
      set({ error: err.message });
      throw err;
    }
  }
}));
