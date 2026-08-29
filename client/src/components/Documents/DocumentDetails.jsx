import React, { useState } from 'react';
import {
  FileText,
  Calendar,
  Layers,
  Database,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Clock,
  BookOpen,
  Code,
  Tag
} from 'lucide-react';
import DocumentStatus from './DocumentStatus';
import { formatDate, formatFileSize } from '../../utils/formatters';
import Button from '../UI/Button';

const DocumentDetails = ({
  document,
  logs = [],
  chunks = [],
  onReprocess,
  isReprocessing = false
}) => {
  const [activeTab, setActiveTab] = useState('chunks'); // 'chunks' | 'logs' | 'metadata'

  if (!document) return null;

  return (
    <div className="space-y-6 text-left">
      {/* Header Card */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800/80">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-700 flex items-center justify-center text-white shadow-glow shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl font-bold font-display text-white">{document.name}</h1>
                <DocumentStatus status={document.status} error={document.processingError} />
              </div>
              <p className="text-xs text-slate-400 mt-1">{document.description || 'No description provided'}</p>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-400">
                <span className="font-mono text-slate-300">File: {document.fileName}</span>
                <span>•</span>
                <span className="font-mono text-slate-300">Size: {formatFileSize(document.fileSize)}</span>
                <span>•</span>
                <span>Uploaded: {formatDate(document.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={RotateCw}
              isLoading={isReprocessing}
              onClick={() => onReprocess(document._id)}
            >
              Reprocess
            </Button>
          </div>
        </div>

        {/* Metadata stats bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800">
          <div className="glass-card rounded-xl p-3">
            <span className="text-[11px] text-slate-400 block">Category</span>
            <span className="text-xs font-semibold text-primary-300 font-mono">{document.category}</span>
          </div>
          <div className="glass-card rounded-xl p-3">
            <span className="text-[11px] text-slate-400 block">Department</span>
            <span className="text-xs font-semibold text-accent-cyan font-mono">{document.department}</span>
          </div>
          <div className="glass-card rounded-xl p-3">
            <span className="text-[11px] text-slate-400 block">Pages & Chunks</span>
            <span className="text-xs font-semibold text-white font-mono">{document.pageCount} pgs • {document.chunkCount} chunks</span>
          </div>
          <div className="glass-card rounded-xl p-3">
            <span className="text-[11px] text-slate-400 block">Vector Collection</span>
            <span className="text-xs font-semibold text-emerald-400 font-mono truncate block">{document.vectorCollection}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('chunks')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
            activeTab === 'chunks'
              ? 'bg-primary-600/20 text-primary-300 border border-primary-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          Processed Chunks ({chunks.length})
        </button>

        <button
          onClick={() => setActiveTab('logs')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
            activeTab === 'logs'
              ? 'bg-primary-600/20 text-primary-300 border border-primary-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          Processing Timeline Logs ({logs.length})
        </button>
      </div>

      {/* Tab 1: Processed Chunks */}
      {activeTab === 'chunks' && (
        <div className="space-y-3">
          {chunks.length === 0 ? (
            <div className="p-8 text-center glass-card rounded-2xl text-xs text-slate-500">
              No chunks generated for this document yet.
            </div>
          ) : (
            chunks.map((chunk, idx) => (
              <div key={chunk._id || idx} className="glass-panel rounded-xl p-4 border border-slate-800/80">
                <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-800/60">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono text-primary-400">Chunk #{chunk.chunkIndex}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                      Page {chunk.pageNumber || 1}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      ~{chunk.tokenCount} tokens
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">Vector ID: {chunk.vectorId}</span>
                </div>
                <div className="bg-slate-900/70 rounded-lg p-3 text-xs text-slate-200 font-mono leading-relaxed whitespace-pre-wrap border border-slate-800">
                  {chunk.text}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Processing Logs */}
      {activeTab === 'logs' && (
        <div className="glass-panel rounded-2xl p-4 border border-slate-800/80 space-y-3">
          {logs.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">No processing logs recorded.</div>
          ) : (
            logs.map((log, idx) => (
              <div key={log._id || idx} className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="mt-0.5">
                  {log.status === 'SUCCESS' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : log.status === 'ERROR' ? (
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                  ) : (
                    <Clock className="w-4 h-4 text-primary-400" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold font-mono text-slate-200">{log.stage}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{formatDate(log.createdAt)}</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">{log.message}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default DocumentDetails;
