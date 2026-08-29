import React from 'react';
import Link from 'next/link';
import { MessageSquare, ArrowRight, Clock } from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatters';

export const RecentConversations = ({ conversations = [] }) => {
  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800/80 text-left h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary-400" />
            Recent Conversations
          </h3>
          <Link
            href="/chat"
            className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1 font-medium"
          >
            Open Chatbot <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="space-y-2.5">
          {conversations.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No recent conversations. Click "Ask a Question" to start exploring!
            </div>
          ) : (
            conversations.slice(0, 5).map((conv) => (
              <Link
                key={conv._id}
                href={`/chat/${conv._id}`}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-primary-500/40 hover:bg-slate-800/60 transition-all group"
              >
                <div className="overflow-hidden mr-2">
                  <p className="text-xs font-semibold text-white group-hover:text-primary-300 transition-colors truncate">
                    {conv.title || 'New Conversation'}
                  </p>
                  <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" />
                    {formatRelativeTime(conv.lastMessageAt || conv.createdAt)}
                  </p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-primary-400 group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            ))
          )}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-800/80 text-center">
        <Link
          href="/chat"
          className="inline-flex items-center justify-center w-full py-2 px-4 rounded-xl bg-primary-600/20 text-primary-300 hover:bg-primary-600 hover:text-white border border-primary-500/30 text-xs font-semibold transition-all shadow-glow"
        >
          Start New Assistant Session
        </Link>
      </div>
    </div>
  );
};
