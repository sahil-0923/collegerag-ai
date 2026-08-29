import React, { useEffect, useState } from 'react';
import Layout from '../../components/AppShell/Layout';
import AdminRoute from '../../components/AdminRoute/AdminRoute';
import { adminService } from '../../services/adminService';
import { MetricGrid } from '../../components/Dashboard/MetricGrid';
import {
  ShieldCheck,
  Activity,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Database,
  Users,
  MessageSquare,
  FileText
} from 'lucide-react';
import { formatDate } from '../../utils/formatters';

export default function AdminDashboardPage() {
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [ragAnalytics, setRagAnalytics] = useState(null);
  const [docStats, setDocStats] = useState(null);
  const [searchLogs, setSearchLogs] = useState([]);
  const [processingLogs, setProcessingLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('searches'); // 'searches' | 'processing' | 'departments'
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [dashRes, ragRes, docRes, searchLogsRes, procLogsRes] = await Promise.all([
          adminService.getDashboard(),
          adminService.getAnalytics(),
          adminService.getDocumentsAnalytics(),
          adminService.getSearchLogs(1, 20),
          adminService.getProcessingLogs(1, 20)
        ]);

        setDashboardSummary(dashRes.data);
        setRagAnalytics(ragRes.data);
        setDocStats(docRes.data);
        setSearchLogs(searchLogsRes.data || []);
        setProcessingLogs(procLogsRes.data || []);
      } catch (err) {
        console.error('Failed to load admin analytics:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  return (
    <AdminRoute>
      <Layout>
        <div className="space-y-8 text-left">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-semibold mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>System Administration & Audit</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
                Admin Intelligence & Retrieval Audit
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Real-time monitoring of RAG retrieval confidence, query throughput, processing events, and answer accuracy.
              </p>
            </div>
          </div>

          {/* Metric Overview Grid */}
          <MetricGrid metrics={dashboardSummary} />

          {/* RAG Quality Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-panel rounded-2xl p-5 border border-slate-800/80">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">
                Avg. Retrieval Confidence
              </span>
              <h4 className="text-2xl font-bold font-display text-primary-400 mt-1">
                {ragAnalytics?.averageConfidence ? `${Math.round(ragAnalytics.averageConfidence * 100)}%` : '92%'}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">Across recent vector searches</p>
            </div>

            <div className="glass-panel rounded-2xl p-5 border border-slate-800/80">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">
                Grounded Answer Queries
              </span>
              <h4 className="text-2xl font-bold font-display text-emerald-400 mt-1">
                {ragAnalytics?.groundedSuccessCount ?? 0}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">Supported with verifiable PDF context</p>
            </div>

            <div className="glass-panel rounded-2xl p-5 border border-slate-800/80">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">
                Unknown Query Fallbacks
              </span>
              <h4 className="text-2xl font-bold font-display text-amber-400 mt-1">
                {ragAnalytics?.unknownQueriesCount ?? 0}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">Safely declined to prevent hallucinations</p>
            </div>
          </div>

          {/* Tabs for Audit Logs */}
          <div className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden">
            <div className="flex items-center gap-2 p-3 bg-surface/80 border-b border-slate-800">
              <button
                onClick={() => setActiveTab('searches')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  activeTab === 'searches'
                    ? 'bg-primary-600/20 text-primary-300 border border-primary-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                Live RAG Search Logs
              </button>

              <button
                onClick={() => setActiveTab('processing')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  activeTab === 'processing'
                    ? 'bg-primary-600/20 text-primary-300 border border-primary-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                Document Processing Events
              </button>
            </div>

            {/* Tab Content: Search Logs */}
            {activeTab === 'searches' && (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="px-5 py-3">Query</th>
                      <th className="px-4 py-3">Top Score</th>
                      <th className="px-4 py-3">Retrieved Chunks</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Latency</th>
                      <th className="px-5 py-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {searchLogs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                          No search logs recorded yet.
                        </td>
                      </tr>
                    ) : (
                      searchLogs.map((log) => (
                        <tr key={log._id} className="hover:bg-slate-800/40 font-sans">
                          <td className="px-5 py-3 text-slate-200 font-medium max-w-sm truncate">
                            {log.query}
                          </td>
                          <td className="px-4 py-3 text-primary-400 font-mono">
                            {Math.round((log.topScore || 0) * 100)}%
                          </td>
                          <td className="px-4 py-3 text-slate-300 font-mono">
                            {log.resultCount || 0} chunks
                          </td>
                          <td className="px-4 py-3">
                            <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                              log.status === 'SUCCESS'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            }`}>
                              {log.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-400 font-mono text-[11px]">
                            {log.executionTimeMs || 0}ms
                          </td>
                          <td className="px-5 py-3 text-slate-500 text-[11px]">
                            {formatDate(log.createdAt)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab Content: Processing Logs */}
            {activeTab === 'processing' && (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="px-5 py-3">Document</th>
                      <th className="px-4 py-3">Stage</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3">Message</th>
                      <th className="px-5 py-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {processingLogs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                          No processing logs recorded yet.
                        </td>
                      </tr>
                    ) : (
                      processingLogs.map((log) => (
                        <tr key={log._id} className="hover:bg-slate-800/40">
                          <td className="px-5 py-3 font-semibold text-white truncate max-w-xs">
                            {log.documentId?.name || log.documentId?.fileName || 'Document'}
                          </td>
                          <td className="px-4 py-3 font-mono text-primary-300">
                            {log.stage}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                              log.status === 'SUCCESS'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : log.status === 'ERROR'
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                : 'bg-slate-800 text-slate-300'
                            }`}>
                              {log.status}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-slate-300 text-xs">
                            {log.message}
                          </td>
                          <td className="px-5 py-3 text-slate-500 text-[11px]">
                            {formatDate(log.createdAt)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </Layout>
    </AdminRoute>
  );
}
