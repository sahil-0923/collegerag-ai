import React from 'react';
import { Sparkles, FileText, CheckCircle2, ShieldCheck, Tag } from 'lucide-react';
import { formatDate } from '../../utils/formatters';

export const ActivityFeed = ({ queries = [], documents = [] }) => {
  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800/80 text-left h-full">
      <h3 className="text-base font-bold font-display text-white mb-4 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-accent-cyan" />
        Campus Knowledge Feed
      </h3>

      <div className="space-y-3">
        {documents.slice(0, 4).map((doc) => (
          <div key={doc._id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-xs font-semibold text-white truncate">{doc.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-primary-300 font-mono">
                  {doc.category}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {doc.chunkCount || 0} searchable vectors
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
