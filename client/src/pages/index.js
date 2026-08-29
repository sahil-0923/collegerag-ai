import React from 'react';
import Link from 'next/link';
import Layout from '../components/AppShell/Layout';
import {
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Database,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  FileText,
  Search,
  Cpu,
  Layers,
  Award
} from 'lucide-react';
import { SUGGESTED_QUESTIONS } from '../utils/constants';

export default function LandingPage() {
  const steps = [
    {
      step: '01',
      title: 'College Document Ingestion',
      description: 'Official PDFs, notices, fee structures, and regulations are parsed, normalized, and token-chunked.',
      icon: FileText
    },
    {
      step: '02',
      title: 'Vector Embeddings & ChromaDB',
      description: 'Each chunk is encoded into high-dimensional semantic embeddings and stored for instant cosine retrieval.',
      icon: Database
    },
    {
      step: '03',
      title: 'Grounded RAG Generation',
      description: 'Student questions trigger semantic vector search. The LLM answers using ONLY verified college context.',
      icon: Sparkles
    },
    {
      step: '04',
      title: 'Source Attribution & Proof',
      description: 'Every answer is backed by exact document names, page numbers, and relevance percentages.',
      icon: ShieldCheck
    }
  ];

  const topics = [
    { name: 'Admissions & Cutoffs', desc: 'Eligibility, intake, seat quotas, and entrance exams', count: '100% Grounded' },
    { name: 'Academic Regulations', desc: 'Credits, passing marks, CGPA scale, attendance rules', count: 'Official 2026' },
    { name: 'Fee Structure & Dues', desc: 'Tuition, lab fees, semester schedules, payment portals', count: 'Verified' },
    { name: 'Campus Hostels & Mess', desc: 'Allotment, room rent, curfew hours, dining guidelines', count: 'Updated' },
    { name: 'Placements & Packages', desc: 'Eligible CGPA, dream tier offers, top recruiters', count: 'Live Records' },
    { name: 'Scholarships & Aid', desc: 'Merit-cum-means, Dean excellence awards, sports concessions', count: 'Active' }
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="py-12 md:py-20 text-center relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/30 text-primary-300 text-xs font-semibold mb-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <Sparkles className="w-3.5 h-3.5 text-primary-400" />
          <span>Next-Generation College RAG Information Assistant</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold font-display tracking-tight text-white max-w-4xl mx-auto leading-tight sm:leading-none mb-6">
          Accurate Campus Answers Grounded in{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 via-indigo-300 to-accent-cyan">
            Official College Documents
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed mb-8">
          Ask questions in natural language and receive verifiable answers with exact PDF page citations, zero hallucinations, and instant semantic retrieval.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-14">
          <Link
            href="/chat"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-glow flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
          >
            <Sparkles className="w-4 h-4" />
            Launch AI Assistant
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/login"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl glass-card hover:bg-slate-800 text-slate-200 font-semibold text-sm border border-slate-700/80 transition-all"
          >
            Administrator Portal
          </Link>
        </div>

        {/* Live Interactive Preview Card */}
        <div className="max-w-4xl mx-auto glass-panel rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-2xl text-left relative">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-3 h-3 rounded-full bg-rose-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="text-xs font-mono text-slate-400 ml-2">collegerag-ai-live-demo.preview</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
              <ShieldCheck className="w-3.5 h-3.5" />
              Grounded & Anti-Hallucination Safe
            </div>
          </div>

          <div className="space-y-4">
            {/* Sample Student Query */}
            <div className="flex justify-end">
              <div className="bg-primary-600 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-xs font-medium max-w-lg">
                What is the eligibility for the Computer Science and Design department?
              </div>
            </div>

            {/* Sample Assistant Answer */}
            <div className="glass-card rounded-2xl rounded-tl-sm p-4 border border-slate-700/80">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-lg bg-primary-600 text-white flex items-center justify-center">
                  <GraduationCap className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-white font-display">CollegeRAG AI</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  98% Grounding Match
                </span>
              </div>

              <div className="text-xs text-slate-200 space-y-2 leading-relaxed">
                <p>
                  According to the <strong>Official Academic Regulations & Admissions Guide 2025-2026</strong>:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-slate-300">
                  <li><strong>Academic Eligibility:</strong> Minimum aggregate of <strong>55%</strong> in Physics, Mathematics, and Computer Science / Chemistry in 10+2 / Pre-University Examination.</li>
                  <li><strong>Entrance Exam:</strong> Valid rank in State CET or JEE Main Examination.</li>
                  <li><strong>Intake:</strong> Total 120 seats (60 Government Quota, 40 Management, 20 NRI/Supernumerary).</li>
                </ul>
              </div>

              {/* Source Proof Pill */}
              <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5 font-mono text-primary-300">
                  <BookOpen className="w-3.5 h-3.5" />
                  Source: Academic Regulations 2026 (Page 1)
                </span>
                <span className="text-slate-500 font-mono">Retrieved via ChromaDB (Cosine Sim: 0.94)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RAG Workflow Section */}
      <section className="py-16 border-t border-slate-800/80">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-white mb-3">
            How The RAG Engine Operates
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            A deterministic 4-stage pipeline that ensures accurate answers with complete provenance.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="glass-panel rounded-2xl p-6 border border-slate-800/80 hover:border-primary-500/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-primary-500/10 text-primary-400 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-600">{step.step}</span>
                  </div>
                  <h3 className="text-base font-bold font-display text-white mb-2">{step.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Supported College Domains */}
      <section className="py-16 border-t border-slate-800/80 text-left">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-white mb-3">
            Centralized Campus Knowledge Base
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Pre-indexed topics ready to serve student inquiries immediately.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {topics.map((t, idx) => (
            <div key={idx} className="glass-panel rounded-2xl p-5 border border-slate-800/80 hover:border-slate-700 transition-all">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h4 className="text-sm font-bold text-white font-display">{t.name}</h4>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary-500/15 text-primary-300 border border-primary-500/30 font-mono">
                  {t.count}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{t.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 text-center">
        <div className="glass-panel rounded-3xl p-8 sm:p-12 border border-primary-500/30 shadow-glow max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold font-display text-white mb-4">
            Ready to explore your college knowledge base?
          </h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto mb-8">
            Experience conversational AI grounded in real academic regulations and campus documents.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/chat"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm shadow-glow transition-all"
            >
              Start Chatting Now
            </Link>
            <Link
              href="/register"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm border border-slate-700 transition-all"
            >
              Create Free Account
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
