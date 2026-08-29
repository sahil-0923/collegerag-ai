import React from 'react';

export const Skeleton = ({ className = '' }) => {
  return (
    <div className={`animate-pulse bg-slate-800/80 rounded-lg ${className}`} />
  );
};

export const EmptyState = ({
  icon: Icon,
  title = 'No items found',
  description = '',
  actionText = '',
  onAction = null,
  className = ''
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center glass-card rounded-2xl border border-dashed border-slate-800 ${className}`}>
      {Icon && (
        <div className="p-4 mb-4 rounded-2xl bg-primary-500/10 border border-primary-500/20 text-primary-400">
          <Icon className="w-8 h-8" />
        </div>
      )}
      <h4 className="text-base font-semibold text-white mb-1 font-display">{title}</h4>
      {description && <p className="text-sm text-slate-400 max-w-sm mb-5">{description}</p>}
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-500 rounded-xl transition-all shadow-glow"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
