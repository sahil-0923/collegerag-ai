import React, { useEffect, useState } from 'react';
import Layout from '../../components/AppShell/Layout';
import AdminRoute from '../../components/AdminRoute/AdminRoute';
import DocumentTable from '../../components/Documents/DocumentTable';
import DocumentUploader from '../../components/Documents/DocumentUploader';
import Modal from '../../components/UI/Modal';
import Button from '../../components/UI/Button';
import { useDocumentStore } from '../../store/documentStore';
import { CATEGORIES, DEPARTMENTS } from '../../utils/constants';
import {
  Upload,
  Search,
  Filter,
  FileText,
  Database,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';

export default function DocumentsPage() {
  const {
    documents,
    totalDocuments,
    currentPage,
    totalPages,
    fetchDocuments,
    deleteDocument,
    reprocessDocument,
    selectedCategory,
    selectedDepartment,
    selectedStatus,
    searchQuery,
    setFilters,
    isLoading
  } = useDocumentStore();

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    fetchDocuments(currentPage);
  }, [fetchDocuments, currentPage, selectedCategory, selectedDepartment, selectedStatus, searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setFilters({ searchQuery: searchInput });
  };

  const handleReprocess = async (id) => {
    if (confirm('Reprocess document? This will re-chunk, generate new embeddings, and update vector indexes.')) {
      await reprocessDocument(id);
      fetchDocuments(currentPage);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to permanently delete this document and all its indexed vectors?')) {
      await deleteDocument(id);
    }
  };

  return (
    <AdminRoute>
      <Layout>
        <div className="space-y-6 text-left">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-primary-500/15 text-primary-300 border border-primary-500/30 text-xs font-mono font-semibold mb-2">
                <Database className="w-3.5 h-3.5" />
                <span>Administrator Knowledge Portal</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
                Document Management & Ingestion
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Upload college PDFs, regulations, notices, and syllabi to chunk, embed, and index into ChromaDB.
              </p>
            </div>

            <Button
              variant="primary"
              icon={Upload}
              onClick={() => setUploadModalOpen(true)}
              className="shrink-0 shadow-glow"
            >
              Upload New Document
            </Button>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="glass-panel rounded-2xl p-4 border border-slate-800/80 flex flex-col md:flex-row items-center gap-3 justify-between">
            {/* Search Box */}
            <form onSubmit={handleSearchSubmit} className="w-full md:w-80 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search documents by name or filename..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-primary-500"
              />
            </form>

            {/* Filter Selects */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select
                value={selectedCategory}
                onChange={(e) => setFilters({ selectedCategory: e.target.value })}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>Category: {c}</option>
                ))}
              </select>

              <select
                value={selectedDepartment}
                onChange={(e) => setFilters({ selectedDepartment: e.target.value })}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>Dept: {d}</option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setFilters({ selectedStatus: e.target.value })}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
              >
                <option value="All">Status: All</option>
                <option value="COMPLETED">Completed</option>
                <option value="PARSING">Parsing</option>
                <option value="CHUNKING">Chunking</option>
                <option value="EMBEDDING">Embedding</option>
                <option value="FAILED">Failed</option>
              </select>

              <button
                onClick={() => fetchDocuments(currentPage)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                title="Refresh list"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Document Table */}
          <DocumentTable
            documents={documents}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(p) => fetchDocuments(p)}
            onReprocess={handleReprocess}
            onDelete={handleDelete}
            isLoading={isLoading}
          />

          {/* Upload Modal */}
          <Modal
            isOpen={uploadModalOpen}
            onClose={() => setUploadModalOpen(false)}
            title="Upload College Knowledge Document"
          >
            <DocumentUploader
              onSuccess={() => {
                setUploadModalOpen(false);
                fetchDocuments(1);
              }}
            />
          </Modal>
        </div>
      </Layout>
    </AdminRoute>
  );
}
