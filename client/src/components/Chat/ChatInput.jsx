import React, { useState, useRef, useEffect } from 'react';
import { Send, Square, Filter, Sparkles, Building2, Tag } from 'lucide-react';
import { CATEGORIES, DEPARTMENTS } from '../../utils/constants';
import { useChatStore } from '../../store/chatStore';

const ChatInput = ({ onSend, isSending = false, onStop = null }) => {
  const [input, setInput] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const textareaRef = useRef(null);

  const {
    selectedCategory,
    selectedDepartment,
    setCategoryFilter,
    setDepartmentFilter
  } = useChatStore();

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || isSending) return;

    onSend(input.trim());
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      {/* Filter Chips Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
              showFilters || selectedCategory !== 'All' || selectedDepartment !== 'All'
                ? 'bg-primary-500/20 text-primary-300 border-primary-500/40'
                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-300'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Target Filters</span>
            {(selectedCategory !== 'All' || selectedDepartment !== 'All') && (
              <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
            )}
          </button>

          {selectedCategory !== 'All' && (
            <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 text-primary-300 border border-slate-700 font-mono flex items-center gap-1">
              <Tag className="w-3 h-3 text-primary-400" />
              {selectedCategory}
            </span>
          )}

          {selectedDepartment !== 'All' && (
            <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 text-accent-cyan border border-slate-700 font-mono flex items-center gap-1">
              <Building2 className="w-3 h-3 text-accent-cyan" />
              {selectedDepartment}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-[11px] text-slate-500">
          <span>Press</span>
          <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-[10px] text-slate-400 font-mono">Enter</kbd>
          <span>to send,</span>
          <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-[10px] text-slate-400 font-mono">Shift+Enter</kbd>
          <span>for new line</span>
        </div>
      </div>

      {/* Expandable Filter Panel */}
      {showFilters && (
        <div className="mb-3 p-3.5 glass-panel rounded-xl border border-slate-700/80 grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in duration-150">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Knowledge Category:
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Department Focus:
            </label>
            <select
              value={selectedDepartment}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Chat Input Container */}
      <form onSubmit={handleSubmit} className="relative glass-panel rounded-2xl border border-slate-700/80 shadow-2xl p-2 flex items-end gap-2 focus-within:border-primary-500/60 focus-within:ring-2 focus-within:ring-primary-500/20 transition-all">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything about admissions, eligibility, fees, hostels, exams, or placements..."
          rows={1}
          disabled={isSending}
          className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 px-3 py-2 resize-none focus:outline-none max-h-44 disabled:opacity-50"
        />

        {isSending ? (
          <button
            type="button"
            onClick={onStop}
            className="p-2.5 rounded-xl bg-rose-600/30 text-rose-300 border border-rose-500/40 hover:bg-rose-600/50 transition-colors shrink-0"
            title="Stop generating"
          >
            <Square className="w-4 h-4 fill-current" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="p-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white shadow-glow disabled:opacity-30 disabled:shadow-none transition-all shrink-0"
            title="Send query"
          >
            <Send className="w-4 h-4" />
          </button>
        )}
      </form>
    </div>
  );
};

export default ChatInput;
