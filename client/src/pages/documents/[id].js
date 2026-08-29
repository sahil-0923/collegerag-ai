import React, { useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../components/AppShell/Layout';
import AdminRoute from '../../components/AdminRoute/AdminRoute';
import DocumentDetails from '../../components/Documents/DocumentDetails';
import { useDocumentStore } from '../../store/documentStore';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function SingleDocumentPage() {
  const router = useRouter();
  const { id } = router.query;

  const {
    activeDocument,
    activeDocumentLogs,
    activeDocumentChunks,
    fetchDocumentDetails,
    reprocessDocument,
    isLoading
  } = useDocumentStore();

  useEffect(() => {
    if (id) {
      fetchDocumentDetails(id);
    }
  }, [id, fetchDocumentDetails]);

  const handleReprocess = async (docId) => {
    await reprocessDocument(docId);
  };

  return (
    <AdminRoute>
      <Layout>
        <div className="space-y-6 text-left">
          {/* Back link */}
          <Link
            href="/documents"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Document List
          </Link>

          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
              <p className="text-xs text-slate-400">Loading document metadata & chunks...</p>
            </div>
          ) : (
            <DocumentDetails
              document={activeDocument}
              logs={activeDocumentLogs}
              chunks={activeDocumentChunks}
              onReprocess={handleReprocess}
            />
          )}
        </div>
      </Layout>
    </AdminRoute>
  );
}
