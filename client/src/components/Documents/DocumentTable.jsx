import React from 'react';
import Link from 'next/link';
import {
  FileText,
  RotateCw,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Layers
} from 'lucide-react';
import DocumentStatus from './DocumentStatus';
import { formatDate, formatFileSize } from '../../utils/formatters';

const DocumentTable = ({
  documents = [],
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  onReprocess,
  onDelete,
  isLoading = false
}) => {
  return (
    <div className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden text-left">
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
            <tr>
              <th className="px-5 py-3.5">Document</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Department</th>
              <th className="px-4 py-3.5">Stats</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Uploaded</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                  Loading documents...
                </td>
              </tr>
            ) : documents.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                  No documents found matching your filter criteria.
                </td>
              </tr>
            ) : (
              documents.map((doc) => (
                <tr key={doc._id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3 max-w-xs">
                      <div className="w-8 h-8 rounded-lg bg-primary-600/20 text-primary-400 border border-primary-500/30 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <Link
                          href={`/documents/${doc._id}`}
                          className="font-semibold text-white hover:text-primary-400 transition-colors truncate block"
                        >
                          {doc.name}
                        </Link>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {doc.fileName} (v{doc.version || '1.0'})
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                      {doc.category || 'General'}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-slate-300">
                    {doc.department || 'All'}
                  </td>

                  <td className="px-4 py-3.5 text-slate-300 font-mono text-[11px]">
                    <div>{doc.pageCount || 1} pages • {doc.chunkCount || 0} chunks</div>
                    <div className="text-[10px] text-slate-500">{formatFileSize(doc.fileSize)}</div>
                  </td>

                  <td className="px-4 py-3.5">
                    <DocumentStatus status={doc.status} error={doc.processingError} />
                  </td>

                  <td className="px-4 py-3.5 text-slate-400 text-[11px]">
                    {formatDate(doc.createdAt)}
                  </td>

                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/documents/${doc._id}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        title="View details & chunks"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>

                      <button
                        onClick={() => onReprocess(doc._id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-colors"
                        title="Reprocess document"
                      >
                        <RotateCw className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onDelete(doc._id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                        title="Delete document & vectors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="px-5 py-3 bg-slate-900/60 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 disabled:opacity-30 hover:bg-slate-700 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 disabled:opacity-30 hover:bg-slate-700 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentTable;
