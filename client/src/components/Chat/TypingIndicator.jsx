import React from 'react';
import { Sparkles } from 'lucide-react';

const TypingIndicator = () => {
  return (
    <div className="flex items-center gap-3 p-4 glass-card rounded-2xl max-w-sm border border-slate-700/50 animate-pulse">
      <div className="w-8 h-8 rounded-xl bg-primary-600/30 border border-primary-500/40 flex items-center justify-center text-primary-400">
        <Sparkles className="w-4 h-4 animate-spin" />
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-slate-300 font-medium">Retrieving knowledge & generating...</span>
        <div className="flex gap-1 items-center ml-1">
          <div className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
