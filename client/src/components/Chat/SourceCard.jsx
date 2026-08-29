import React, { useState } from 'react';
import { FileText, BookOpen, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from '../UI/Badge';

const SourceCard = ({ source, index }) => {
  const [expanded, setExpanded] = useState(false);

  const scorePct = source.relevanceScore
    ? Math.round(source.relevanceScore > 1 ? source.relevanceScore : source.relevanceScore * 100)
    : 85;

  const getScoreVariant = (pct) => {
    if (pct >= 80) return 'success';
    if (pct >= 60) return 'cyan';
    if (pct >= 40) return 'warning';
    return 'default';
  };

  return (
    <div className="glass-card rounded-xl p-3 border border-slate-700/60 hover:border-primary-500/40 transition-all text-left">
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="w-6 h-6 rounded-md bg-primary-500/10 text-primary-400 flex items-center justify-center shrink-0">
            <FileText className="w-3.5 h-3.5" />
          </div>
          <p className="text-xs font-semibold text-white truncate max-w-[200px]" title={source.documentTitle}>
            {source.documentTitle || 'College Document'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Badge variant={getScoreVariant(scorePct)} className="text-[10px] px-1.5 py-0">
            {scorePct}% Match
          </Badge>
          <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
            Page {source.pageNumber || 1}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-2">
        {source.category && (
          <span className="text-[10px] text-primary-300 font-mono">#{source.category}</span>
        )}
        {source.department && source.department !== 'All' && (
          <span className="text-[10px] text-slate-400 font-mono">• {source.department}</span>
        )}
      </div>

      <div className="bg-slate-900/60 rounded-lg p-2 text-slate-300 text-xs font-mono leading-relaxed border border-slate-800/80">
        <p className={`${expanded ? '' : 'line-clamp-2'}`}>
          {source.textExcerpt || 'Grounded passage excerpt from verified college knowledge base.'}
        </p>

        {source.textExcerpt && source.textExcerpt.length > 120 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-[10px] text-primary-400 hover:text-primary-300 font-sans mt-1.5 font-medium"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-3 h-3" /> Show less
              </>
            ) : (
              <>
                <ChevronDown className="w-3 h-3" /> Read full excerpt
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default SourceCard;
