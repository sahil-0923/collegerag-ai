import React from 'react';
import {
  FileText,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Database
} from 'lucide-react';
import { Card } from '../UI/Card';

export const MetricGrid = ({ metrics }) => {
  const cards = [
    {
      title: 'Knowledge Documents',
      value: metrics?.documents?.completed ?? 3,
      subtitle: `${metrics?.documents?.total ?? 3} total in knowledge base`,
      icon: FileText,
      color: 'from-blue-500 to-indigo-600',
      iconColor: 'text-blue-400'
    },
    {
      title: 'Total Conversations',
      value: metrics?.conversations?.total ?? 0,
      subtitle: `${metrics?.conversations?.totalMessages ?? 0} total queries`,
      icon: MessageSquare,
      color: 'from-primary-500 to-violet-600',
      iconColor: 'text-primary-400'
    },
    {
      title: 'Answer Satisfaction',
      value: `${metrics?.searchMetrics?.satisfactionRate ?? 100}%`,
      subtitle: `${metrics?.searchMetrics?.positiveFeedback ?? 0} positive ratings`,
      icon: ShieldCheck,
      color: 'from-emerald-500 to-teal-600',
      iconColor: 'text-emerald-400'
    },
    {
      title: 'Vector Indexed Chunks',
      value: 'Active',
      subtitle: 'Cosine search enabled',
      icon: Database,
      color: 'from-accent-cyan to-blue-600',
      iconColor: 'text-accent-cyan'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="glass-panel rounded-2xl p-5 border border-slate-800/80 hover:border-slate-700 transition-all flex items-center justify-between group"
          >
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {card.title}
              </p>
              <h3 className="text-2xl font-bold font-display text-white mt-1 group-hover:scale-105 transition-transform origin-left">
                {card.value}
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">{card.subtitle}</p>
            </div>

            <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${card.color} bg-opacity-20 flex items-center justify-center text-white shadow-glow`}>
              <Icon className="w-6 h-6" />
            </div>
          </div>
        );
      })}
    </div>
  );
};
