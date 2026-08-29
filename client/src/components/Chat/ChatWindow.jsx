import React, { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import TypingIndicator from './TypingIndicator';
import SuggestedQuestions from './SuggestedQuestions';
import { useChatStore } from '../../store/chatStore';
import { Sparkles, GraduationCap, ShieldCheck, Database } from 'lucide-react';

const ChatWindow = () => {
  const {
    activeConversation,
    messages,
    isSending,
    streamingMessage,
    currentSources,
    sendMessage,
    isLoadingMessages
  } = useChatStore();

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingMessage]);

  const handleSendMessage = (text) => {
    sendMessage(text);
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-8.5rem)] glass-panel rounded-2xl border border-slate-800/80 overflow-hidden">
      {/* Chat Header */}
      <div className="px-6 py-3.5 border-b border-slate-800/80 bg-surface/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-600/20 text-primary-400 border border-primary-500/30 flex items-center justify-center">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold font-display text-white truncate max-w-sm sm:max-w-md">
              {activeConversation?.title || 'College Information Assistant'}
            </h2>
            <p className="text-[10px] text-slate-400 flex items-center gap-2">
              <span className="flex items-center gap-1 text-emerald-400">
                <ShieldCheck className="w-3 h-3" /> Grounded RAG Active
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-accent-cyan">
                <Database className="w-3 h-3" /> Vector Indexed
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {isLoadingMessages ? (
          <div className="h-full flex items-center justify-center text-sm text-slate-400">
            Loading conversation messages...
          </div>
        ) : messages.length === 0 && !streamingMessage ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary-600 via-primary-500 to-accent-cyan flex items-center justify-center text-white shadow-glow mb-4">
              <GraduationCap className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold font-display text-white mb-2">
              Ask Anything About College
            </h3>
            <p className="text-sm text-slate-400 max-w-md mb-6">
              Get instant, verifiable answers grounded directly in official college PDFs, notices, fee structures, and regulations.
            </p>

            <SuggestedQuestions onSelectQuestion={handleSendMessage} />
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => (
              <MessageBubble key={msg._id || idx} message={msg} />
            ))}

            {/* In-progress streaming message */}
            {streamingMessage !== null && (
              <MessageBubble
                message={{
                  role: 'assistant',
                  content: streamingMessage || 'Generating response...',
                  sources: currentSources,
                  retrievalMetadata: { provider: 'RAG Pipeline' }
                }}
                isStreaming={true}
              />
            )}

            {isSending && streamingMessage === null && (
              <div className="my-4">
                <TypingIndicator />
              </div>
            )}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Bottom Input Area */}
      <div className="p-4 border-t border-slate-800/80 bg-surface/80">
        <ChatInput onSend={handleSendMessage} isSending={isSending} />
      </div>
    </div>
  );
};

export default ChatWindow;
