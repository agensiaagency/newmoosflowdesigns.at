import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAdminSession } from '@/hooks/useAdminSession';
import { Loader2 } from 'lucide-react';

const ProtectedRoute = () => {
  const { isLoggedIn, loading } = useAdminSession();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-secondary)]">
        <Loader2 className="w-8 h-8 animate-spin text-[hsl(var(--accent-green))]" />
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Navigate to="/mfd-studio" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;