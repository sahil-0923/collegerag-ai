import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/AppShell/Layout';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import ConversationSidebar from '../../components/Chat/ConversationSidebar';
import ChatWindow from '../../components/Chat/ChatWindow';
import { useChatStore } from '../../store/chatStore';
import { Menu, X } from 'lucide-react';

export default function IndividualChatPage() {
  const router = useRouter();
  const { id, initialQuery } = router.query;

  const {
    fetchConversations,
    selectConversation,
    activeConversation,
    sendMessage
  } = useChatStore();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [initialSent, setInitialSent] = useState(false);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (id) {
      selectConversation(id);
    }
  }, [id, selectConversation]);

  useEffect(() => {
    if (id && initialQuery && !initialSent) {
      setInitialSent(true);
      sendMessage(initialQuery, id);
    }
  }, [id, initialQuery, initialSent, sendMessage]);

  const handleSelectChat = (conversationId) => {
    router.push(`/chat/${conversationId}`);
    setMobileSidebarOpen(false);
  };

  return (
    <ProtectedRoute>
      <Layout fullWidth={true} hideFooter={true}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {/* Mobile sidebar trigger */}
          <div className="md:hidden flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
            <button
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-medium text-slate-200"
            >
              {mobileSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>{mobileSidebarOpen ? 'Close History' : 'Chat History'}</span>
            </button>
            <span className="text-xs font-mono text-slate-400 truncate max-w-[200px]">
              {activeConversation?.title || 'Active Session'}
            </span>
          </div>

          <div className="flex gap-4 h-[calc(100vh-6.5rem)] relative">
            {/* Desktop Left Sidebar */}
            <div className="hidden md:block w-80 shrink-0 h-full">
              <ConversationSidebar onSelectChat={handleSelectChat} />
            </div>

            {/* Mobile Slide-over Sidebar */}
            {mobileSidebarOpen && (
              <div className="md:hidden absolute inset-0 z-30 bg-background/95 backdrop-blur-xl">
                <ConversationSidebar onSelectChat={handleSelectChat} />
              </div>
            )}

            {/* Main Chat Interface */}
            <div className="flex-1 h-full flex flex-col min-w-0">
              <ChatWindow />
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
