import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/AppShell/Layout';
import { useAuthStore } from '../store/authStore';
import { GraduationCap, Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';
import Button from '../components/UI/Button';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading, error } = useAuthStore();

  const [email, setEmail] = useState('student@college.edu');
  const [password, setPassword] = useState('Student@123456');
  const [localError, setLocalError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);
    try {
      const user = await login(email, password);
      if (user.role === 'admin') {
        router.push('/documents');
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      setLocalError(err.message);
    }
  };

  const handleQuickFill = (type) => {
    if (type === 'admin') {
      setEmail('admin@college.edu');
      setPassword('Admin@123456');
    } else {
      setEmail('student@college.edu');
      setPassword('Student@123456');
    }
  };

  return (
    <Layout hideFooter={true}>
      <div className="min-h-[75vh] flex items-center justify-center py-10 px-4 text-left">
        <div className="w-full max-w-md glass-panel rounded-3xl p-8 border border-slate-700/80 shadow-2xl relative">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary-600 via-primary-500 to-accent-cyan flex items-center justify-center text-white mx-auto shadow-glow mb-4">
              <GraduationCap className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold font-display text-white">Sign In to CollegeRAG</h1>
            <p className="text-xs text-slate-400 mt-1">Access your grounded college knowledge assistant</p>
          </div>

          {/* Demo account quick selector */}
          <div className="mb-6 p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-xs">
            <span className="text-slate-400 block mb-2 font-medium">Quick Demo Accounts:</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('student')}
                className="flex-1 py-1.5 px-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-center font-mono text-[11px] transition-colors"
              >
                Student Demo
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('admin')}
                className="flex-1 py-1.5 px-2 bg-primary-600/20 hover:bg-primary-600/30 text-primary-300 border border-primary-500/30 rounded-lg text-center font-mono text-[11px] transition-colors"
              >
                Admin Demo
              </button>
            </div>
          </div>

          {(localError || error) && (
            <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{localError || error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                College Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@college.edu"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-primary-500"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              className="w-full py-3 mt-2 shadow-glow"
            >
              Sign In
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <Link href="/register" className="text-primary-400 hover:text-primary-300 font-semibold">
              Register here
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
