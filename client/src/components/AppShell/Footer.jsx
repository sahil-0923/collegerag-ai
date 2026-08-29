import React from 'react';
import { GraduationCap, Sparkles, Shield, Database } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="w-full border-t border-slate-800/80 bg-background py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-600/30 border border-primary-500/40 flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-primary-400" />
            </div>
            <div>
              <span className="text-sm font-bold font-display text-white">CollegeRAG_AI</span>
              <p className="text-xs text-slate-500">Retrieval-Augmented Campus Knowledge System</p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary-400" />
              Grounded AI Responses
            </span>
            <span className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-accent-cyan" />
              ChromaDB Vector Store
            </span>
            <span className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              Anti-Hallucination Verified
            </span>
          </div>

          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} CollegeRAG_AI Platform. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
