import React, { useEffect, useState } from 'react';
import Layout from '../../components/AppShell/Layout';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import { CollectionCard } from '../../components/Collections/CollectionCard';
import { CollectionForm } from '../../components/Collections/CollectionForm';
import Modal from '../../components/UI/Modal';
import Button from '../../components/UI/Button';
import { collectionService } from '../../services/collectionService';
import { useAuthStore } from '../../store/authStore';
import { Layers, Plus, Search, Sparkles } from 'lucide-react';

export default function CollectionsPage() {
  const { isAdmin } = useAuthStore();
  const [collections, setCollections] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCollections = async () => {
    setIsLoading(true);
    try {
      const res = await collectionService.listCollections();
      setCollections(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  const handleCreateOrUpdate = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingCollection) {
        await collectionService.updateCollection(editingCollection._id, formData);
      } else {
        await collectionService.createCollection(formData);
      }
      setModalOpen(false);
      setEditingCollection(null);
      fetchCollections();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this knowledge collection?')) {
      try {
        await collectionService.deleteCollection(id);
        fetchCollections();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const filtered = collections.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.category.toLowerCase().includes(search.toLowerCase()) ||
    c.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <ProtectedRoute>
      <Layout>
        <div className="space-y-6 text-left">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-primary-500/15 text-primary-300 border border-primary-500/30 text-xs font-mono font-semibold mb-2">
                <Layers className="w-3.5 h-3.5" />
                <span>Knowledge Domain Partitioning</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
                Knowledge Base Collections
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Logical collections and domain-specific partitions for high-precision targeted vector retrieval.
              </p>
            </div>

            {isAdmin && (
              <Button
                variant="primary"
                icon={Plus}
                onClick={() => {
                  setEditingCollection(null);
                  setModalOpen(true);
                }}
                className="shrink-0 shadow-glow"
              >
                Create Collection
              </Button>
            )}
          </div>

          {/* Search bar */}
          <div className="glass-panel rounded-2xl p-4 border border-slate-800/80 max-w-md">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search collections by name, department, category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>

          {/* Collections Grid */}
          {isLoading ? (
            <div className="py-16 text-center text-xs text-slate-500">Loading collections...</div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center glass-panel rounded-2xl p-8 border border-slate-800 text-slate-400 text-xs">
              No collections found matching your search.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((col) => (
                <CollectionCard
                  key={col._id}
                  collection={col}
                  isAdmin={isAdmin}
                  onEdit={(item) => {
                    setEditingCollection(item);
                    setModalOpen(true);
                  }}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}

          {/* Collection Create/Edit Modal */}
          <Modal
            isOpen={modalOpen}
            onClose={() => {
              setModalOpen(false);
              setEditingCollection(null);
            }}
            title={editingCollection ? 'Edit Knowledge Collection' : 'Create New Knowledge Collection'}
          >
            <CollectionForm
              initialData={editingCollection}
              onSubmit={handleCreateOrUpdate}
              onCancel={() => {
                setModalOpen(false);
                setEditingCollection(null);
              }}
              isLoading={isSubmitting}
            />
          </Modal>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
