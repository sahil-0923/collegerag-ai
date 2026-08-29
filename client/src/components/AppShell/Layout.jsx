import React, { useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import { useAuthStore } from '../../store/authStore';

const Layout = ({ children, fullWidth = false, hideFooter = false }) => {
  const { initAuth } = useAuthStore();

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-slate-100 selection:bg-primary-500/30 selection:text-primary-200">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-primary-600/10 rounded-full blur-[140px]" />
        <div className="absolute top-1/3 -left-40 w-[500px] h-[500px] bg-accent-cyan/5 rounded-full blur-[160px]" />
        <div className="absolute bottom-10 -right-40 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[180px]" />
      </div>

      <Navbar />

      <main className={`flex-1 relative z-10 ${fullWidth ? '' : 'max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8'}`}>
        {children}
      </main>

      {!hideFooter && <Footer />}
    </div>
  );
};

export default Layout;
