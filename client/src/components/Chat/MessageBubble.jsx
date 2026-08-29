import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  GraduationCap,
  User,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  BookOpen,
  AlertCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import SourceCard from './SourceCard';
import { Badge } from '../UI/Badge';
import { useChatStore } from '../../store/chatStore';

const MessageBubble = ({ message, isStreaming = false }) => {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState(null); // 'positive' | 'negative'
  const [showFeedbackInput, setShowFeedbackInput] = useState(false);
  const [feedbackComment, setFeedbackComment] = useState('');
  const { submitFeedback } = useChatStore();

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFeedback = async (rating) => {
    setFeedback(rating);
    if (message._id && !message._id.startsWith('temp-')) {
      await submitFeedback(message._id, rating, feedbackComment);
    }
  };

  const submitComment = async () => {
    if (feedback && message._id && !message._id.startsWith('temp-')) {
      await submitFeedback(message._id, feedback, feedbackComment);
      setShowFeedbackInput(false);
    }
  };

  return (
    <div className={`flex gap-3.5 my-4 ${isUser ? 'justify-end' : 'justify-start'} animate-in fade-in duration-200`}>
      {/* Avatar (for Assistant) */}
      {!isUser && (
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 via-primary-500 to-accent-cyan flex items-center justify-center shrink-0 shadow-glow text-white mt-1">
          <GraduationCap className="w-5 h-5" />
        </div>
      )}

      {/* Main Bubble Content */}
      <div className={`flex flex-col max-w-2xl lg:max-w-3xl ${isUser ? 'items-end' : 'items-start'} w-full`}>
        {/* User Message */}
        {isUser ? (
          <div className="bg-gradient-to-r from-primary-600 to-indigo-600 text-white rounded-2xl rounded-tr-sm px-5 py-3.5 shadow-md text-sm leading-relaxed max-w-xl">
            {message.content}
          </div>
        ) : (
          /* Assistant Message */
          <div className="w-full glass-panel rounded-2xl rounded-tl-sm p-5 border border-slate-700/80 shadow-lg">
            {/* Header info / Badges */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold font-display text-white">CollegeRAG Assistant</span>
                {message.retrievalMetadata?.provider && (
                  <Badge variant="primary" className="text-[10px] py-0">
                    <Sparkles className="w-2.5 h-2.5" />
                    {message.retrievalMetadata.provider}
                  </Badge>
                )}
                {message.status === 'NO_RELEVANT_CONTEXT' && (
                  <Badge variant="warning" className="text-[10px] py-0">
                    <AlertCircle className="w-2.5 h-2.5" />
                    Knowledge Base Notice
                  </Badge>
                )}
              </div>

              {message.retrievalMetadata?.executionTimeMs && (
                <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                  <Clock className="w-3 h-3" />
                  {message.retrievalMetadata.executionTimeMs}ms
                </div>
              )}
            </div>

            {/* Markdown Body */}
            <div className="prose-chat text-slate-200 overflow-x-auto">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            </div>

            {/* Supporting Sources Section */}
            {message.sources && message.sources.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-800/80">
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen className="w-4 h-4 text-primary-400" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Grounded Source References ({message.sources.length})
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {message.sources.map((source, idx) => (
                    <SourceCard key={idx} source={source} index={idx} />
                  ))}
                </div>
              </div>
            )}

            {/* Footer controls: Copy, Feedback */}
            {!isStreaming && (
              <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-800/60 text-xs text-slate-400">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-slate-800 hover:text-white transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Helpful / Unhelpful Feedback */}
                <div className="flex items-center gap-1">
                  <span className="text-[11px] text-slate-500 mr-1">Was this helpful?</span>
                  <button
                    onClick={() => handleFeedback('positive')}
                    className={`p-1.5 rounded-lg transition-colors ${
                      feedback === 'positive'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'hover:bg-slate-800 hover:text-white'
                    }`}
                    title="Helpful grounded answer"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      handleFeedback('negative');
                      setShowFeedbackInput(true);
                    }}
                    className={`p-1.5 rounded-lg transition-colors ${
                      feedback === 'negative'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : 'hover:bg-slate-800 hover:text-white'
                    }`}
                    title="Needs improvement"
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Feedback comment input box if negative feedback */}
            {showFeedbackInput && (
              <div className="mt-3 p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex gap-2">
                <input
                  type="text"
                  placeholder="Tell us what was inaccurate or missing..."
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  className="flex-1 bg-transparent text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
                />
                <button
                  onClick={submitComment}
                  className="px-3 py-1 bg-primary-600 hover:bg-primary-500 text-white text-xs rounded-lg transition-colors font-medium"
                >
                  Submit
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Avatar (for User) */}
      {isUser && (
        <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 text-slate-300 mt-1">
          <User className="w-5 h-5" />
        </div>
      )}
    </div>
  );
};

export default MessageBubble;
