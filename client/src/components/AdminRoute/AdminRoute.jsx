import React from 'react';
import { useRouter } from 'next/router';
import { useAuthStore } from '../../store/authStore';

const AdminRoute = ({ children }) => {
  const router = useRouter();
  const { user, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400 text-xs">
        Loading...
      </div>
    );
  }

  if (!user) {
    if (typeof window !== 'undefined') router.replace('/login');
    return null;
  }

  if (user.role !== 'admin') {
    if (typeof window !== 'undefined') router.replace('/dashboard');
    return null;
  }

  return children;
};

export default AdminRoute;
