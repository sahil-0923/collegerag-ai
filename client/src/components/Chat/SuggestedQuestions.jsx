import React from 'react';
import { Sparkles, ArrowUpRight } from 'lucide-react';
import { SUGGESTED_QUESTIONS } from '../../utils/constants';

const SuggestedQuestions = ({ onSelectQuestion }) => {
  return (
    <div className="w-full max-w-3xl mx-auto my-6 text-left">
      <div className="flex items-center gap-2 mb-3 px-1">
        <Sparkles className="w-4 h-4 text-primary-400" />
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Suggested Campus Queries
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {SUGGESTED_QUESTIONS.map((question, idx) => (
          <button
            key={idx}
            onClick={() => onSelectQuestion(question)}
            className="group p-3.5 glass-card rounded-xl border border-slate-700/60 hover:border-primary-500/50 hover:bg-slate-800/80 transition-all flex items-start justify-between gap-3 text-left"
          >
            <span className="text-xs text-slate-300 group-hover:text-white leading-relaxed font-medium">
              {question}
            </span>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-primary-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0 mt-0.5" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default SuggestedQuestions;
