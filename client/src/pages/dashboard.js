import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/AppShell/Layout';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import { MetricGrid } from '../components/Dashboard/MetricGrid';
import { RecentConversations } from '../components/Dashboard/RecentConversations';
import { ActivityFeed } from '../components/Dashboard/ActivityFeed';
import { documentService } from '../services/documentService';
import { adminService } from '../services/adminService';
import {
  MessageSquare,
  Sparkles,
  BookOpen,
  ArrowRight,
  GraduationCap,
  Layers,
  Search
} from 'lucide-react';
import { SUGGESTED_QUESTIONS } from '../utils/constants';

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { conversations, fetchConversations, createNewConversation } = useChatStore();

  const [metrics, setMetrics] = useState(null);
  const [recentDocs, setRecentDocs] = useState([]);
  const [quickQuery, setQuickQuery] = useState('');

  useEffect(() => {
    fetchConversations();

    // Fetch dashboard metrics
    adminService.getDashboard().then((res) => {
      if (res?.data) setMetrics(res.data);
    }).catch(() => {});

    documentService.listDocuments({ page: 1, limit: 5 }).then((res) => {
      if (res?.data) setRecentDocs(res.data);
    }).catch(() => {});
  }, [fetchConversations]);

  const handleStartChat = async (question = '') => {
    const title = question ? (question.slice(0, 35) + '...') : 'New Conversation';
    const conv = await createNewConversation(title);
    if (question) {
      router.push({
        pathname: `/chat/${conv._id}`,
        query: { initialQuery: question }
      });
    } else {
      router.push(`/chat/${conv._id}`);
    }
  };

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    if (quickQuery.trim()) {
      handleStartChat(quickQuery.trim());
    }
  };

  return (
    <ProtectedRoute>
      <Layout>
        <div className="space-y-8 text-left">
          {/* Welcome Banner */}
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800/80 relative overflow-hidden">
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-500/10 text-primary-300 border border-primary-500/20 text-xs font-semibold mb-3">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Student Intelligence Hub • {user?.department || 'General'}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
                Welcome back, {user?.name?.split(' ')[0] || 'Student'}! 👋
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                Your AI assistant is ready to help you navigate college regulations, course syllabi, fee deadlines, hostel rules, and academic criteria.
              </p>

              {/* Quick Query Bar */}
              <form onSubmit={handleQuickSubmit} className="mt-5 flex items-center gap-2 max-w-xl">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={quickQuery}
                    onChange={(e) => setQuickQuery(e.target.value)}
                    placeholder="Ask a question about admissions, fees, hostel, placements..."
                    className="w-full bg-slate-900/90 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-primary-500 shadow-inner"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-medium text-xs shadow-glow transition-all shrink-0"
                >
                  Ask AI
                </button>
              </form>
            </div>

            {/* Decorative background glow */}
            <div className="absolute right-0 top-0 w-80 h-full bg-gradient-to-l from-primary-600/15 to-transparent pointer-events-none" />
          </div>

          {/* Metric Stats Grid */}
          <MetricGrid metrics={metrics} />

          {/* Suggested Starter Questions */}
          <div className="glass-panel rounded-2xl p-6 border border-slate-800/80">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-primary-400" />
              <h3 className="text-base font-bold font-display text-white">
                Popular College Questions
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SUGGESTED_QUESTIONS.slice(0, 6).map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleStartChat(q)}
                  className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-primary-500/40 hover:bg-slate-800/60 text-left transition-all group flex items-start justify-between gap-2"
                >
                  <span className="text-xs text-slate-300 group-hover:text-white leading-relaxed">
                    {q}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-primary-400 shrink-0 mt-0.5" />
                </button>
              ))}
            </div>
          </div>

          {/* Recent Conversations & Knowledge Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RecentConversations conversations={conversations} />
            <ActivityFeed documents={recentDocs} />
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
