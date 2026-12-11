import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { Alert } from './Alert.tsx';
import { LoadingSpinner } from './LoadingSpinner.tsx';

export function AdminRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <LoadingSpinner label="Verifying admin access..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (user?.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <Alert variant="error">
          Access Denied: Administrator privileges are required to view this page.
        </Alert>
        <Link
          to="/dashboard"
          className="mt-4 inline-block text-sm font-semibold text-teal-700 hover:text-teal-900"
        >
          ← Return to Dashboard
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
