import React, { useState } from 'react';
import Layout from '../components/AppShell/Layout';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import { useAuthStore } from '../store/authStore';
import { User, Shield, Key, Bell, Sliders, Database, CheckCircle2 } from 'lucide-react';
import Button from '../components/UI/Button';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [saved, setSaved] = useState(false);
  const [temperature, setTemperature] = useState(0.2);
  const [topK, setTopK] = useState(5);
  const [streamingEnabled, setStreamingEnabled] = useState(true);

  const handleSavePreferences = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <ProtectedRoute>
      <Layout>
        <div className="max-w-4xl mx-auto space-y-6 text-left">
          {/* Page Header */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
              Account & RAG Settings
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Manage your personal student profile, security credentials, and AI inference preferences.
            </p>
          </div>

          {saved && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Preferences saved successfully.</span>
            </div>
          )}

          {/* Profile Overview Card */}
          <div className="glass-panel rounded-2xl p-6 border border-slate-800/80">
            <h3 className="text-base font-bold font-display text-white mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-primary-400" />
              Profile Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-slate-400 block mb-1">Full Name</span>
                <p className="text-sm font-semibold text-white bg-slate-900/60 rounded-xl p-2.5 border border-slate-800">
                  {user?.name || 'College Student'}
                </p>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-1">Email Address</span>
                <p className="text-sm font-semibold text-white bg-slate-900/60 rounded-xl p-2.5 border border-slate-800 font-mono">
                  {user?.email || 'student@college.edu'}
                </p>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-1">Role / Permissions</span>
                <p className="text-sm font-semibold text-primary-300 bg-slate-900/60 rounded-xl p-2.5 border border-slate-800 capitalize">
                  {user?.role || 'student'}
                </p>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-1">Department</span>
                <p className="text-sm font-semibold text-accent-cyan bg-slate-900/60 rounded-xl p-2.5 border border-slate-800">
                  {user?.department || 'Computer Science and Design'}
                </p>
              </div>
            </div>
          </div>

          {/* RAG & AI Inference Preferences */}
          <form onSubmit={handleSavePreferences} className="glass-panel rounded-2xl p-6 border border-slate-800/80 space-y-4">
            <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-primary-400" />
              Chatbot & Retrieval Preferences
            </h3>

            <div>
              <label className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1">
                <span>Top-K Document Chunks Retrieved: {topK}</span>
                <span className="text-slate-500 font-normal">Default: 5</span>
              </label>
              <input
                type="range"
                min={1}
                max={10}
                value={topK}
                onChange={(e) => setTopK(parseInt(e.target.value, 10))}
                className="w-full accent-primary-500"
              />
            </div>

            <div>
              <label className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1">
                <span>Temperature (Creativity vs Grounding): {temperature}</span>
                <span className="text-slate-500 font-normal">Strict Grounding: 0.1 - 0.3</span>
              </label>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-primary-500"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <span className="text-xs font-semibold text-slate-200 block">Real-Time Token Streaming</span>
                <span className="text-[11px] text-slate-400">Stream assistant answers via Server-Sent Events</span>
              </div>
              <input
                type="checkbox"
                checked={streamingEnabled}
                onChange={(e) => setStreamingEnabled(e.target.checked)}
                className="w-4 h-4 accent-primary-500 rounded"
              />
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <Button type="submit" variant="primary" size="sm">
                Save Preferences
              </Button>
            </div>
          </form>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
