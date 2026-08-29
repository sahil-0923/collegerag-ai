import React, { useState } from 'react';
import {
  Plus,
  MessageSquare,
  Trash2,
  Edit2,
  Search,
  Check,
  X,
  Clock,
  Sparkles
} from 'lucide-react';
import { useChatStore } from '../../store/chatStore';
import { formatRelativeTime } from '../../utils/formatters';

const ConversationSidebar = ({ onSelectChat }) => {
  const {
    conversations,
    activeConversation,
    createNewConversation,
    deleteConversation,
    updateConversationTitle,
    isLoadingConversations
  } = useChatStore();

  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  const filteredConversations = conversations.filter((c) =>
    (c.title || 'New Conversation').toLowerCase().includes(search.toLowerCase())
  );

  const handleStartNew = async () => {
    const conv = await createNewConversation();
    if (onSelectChat) onSelectChat(conv._id);
  };

  const handleStartEdit = (conv, e) => {
    e.stopPropagation();
    setEditingId(conv._id);
    setEditTitle(conv.title || '');
  };

  const handleSaveEdit = async (convId, e) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      await updateConversationTitle(convId, editTitle);
    }
    setEditingId(null);
  };

  const handleDelete = async (convId, e) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this conversation?')) {
      await deleteConversation(convId);
    }
  };

  return (
    <div className="w-full h-full flex flex-col glass-panel border-r border-slate-800/80 rounded-2xl p-4">
      {/* New Chat Button */}
      <button
        onClick={handleStartNew}
        className="w-full py-2.5 px-4 mb-4 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-glow transition-all active:scale-[0.98]"
      >
        <Plus className="w-4 h-4" />
        <span>New Conversation</span>
      </button>

      {/* Search Input */}
      <div className="relative mb-3">
        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search history..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900/80 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-500"
        />
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
        {isLoadingConversations ? (
          <div className="py-8 text-center text-xs text-slate-500">Loading history...</div>
        ) : filteredConversations.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            {search ? 'No matching conversations' : 'No conversation history yet'}
          </div>
        ) : (
          filteredConversations.map((conv) => {
            const isActive = activeConversation?._id === conv._id;
            const isEditing = editingId === conv._id;

            return (
              <div
                key={conv._id}
                onClick={() => onSelectChat(conv._id)}
                className={`group relative flex items-center justify-between p-2.5 rounded-xl cursor-pointer text-xs transition-all ${
                  isActive
                    ? 'bg-primary-600/20 text-white border border-primary-500/40 shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 overflow-hidden flex-1 mr-1">
                  <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-primary-400' : 'text-slate-500'}`} />

                  {isEditing ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="bg-slate-900 border border-primary-500 rounded px-1.5 py-0.5 text-xs text-white w-full focus:outline-none"
                      autoFocus
                    />
                  ) : (
                    <div className="truncate">
                      <p className="truncate font-medium">{conv.title || 'New Conversation'}</p>
                      <p className="text-[10px] text-slate-500">{formatRelativeTime(conv.lastMessageAt || conv.createdAt)}</p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  {isEditing ? (
                    <>
                      <button
                        onClick={(e) => handleSaveEdit(conv._id, e)}
                        className="p-1 hover:text-emerald-400 text-slate-400"
                        title="Save title"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingId(null);
                        }}
                        className="p-1 hover:text-slate-200 text-slate-400"
                        title="Cancel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <div className="hidden group-hover:flex items-center gap-0.5">
                      <button
                        onClick={(e) => handleStartEdit(conv, e)}
                        className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-700/50"
                        title="Rename"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(conv._id, e)}
                        className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-700/50"
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ConversationSidebar;
