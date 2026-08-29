import React from 'react';
import { Layers, FileText, Database, Trash2, Edit } from 'lucide-react';
import { Badge } from '../UI/Badge';

export const CollectionCard = ({
  collection,
  onEdit,
  onDelete,
  isAdmin = false
}) => {
  return (
    <div className="glass-panel rounded-2xl p-5 border border-slate-800/80 hover:border-primary-500/40 transition-all text-left flex flex-col justify-between group">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-accent-cyan flex items-center justify-center text-white shadow-glow">
            <Layers className="w-5 h-5" />
          </div>
          <Badge variant="primary" className="text-[10px]">
            {collection.category || 'General'}
          </Badge>
        </div>

        <h3 className="text-base font-bold font-display text-white group-hover:text-primary-300 transition-colors">
          {collection.name}
        </h3>
        <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
          {collection.description || 'Specialized knowledge collection for targeted semantic search.'}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
          <span className="flex items-center gap-1">
            <FileText className="w-3.5 h-3.5 text-primary-400" />
            {collection.documentCount || 0} Docs
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Database className="w-3.5 h-3.5 text-accent-cyan" />
            {collection.department}
          </span>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(collection)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Edit Collection"
            >
              <Edit className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(collection._id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
              title="Delete Collection"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
