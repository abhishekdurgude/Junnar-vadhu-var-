import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';

export function NoProfileNotice() {
  return (
    <div className="page">
      <h1>Account Not Set Up</h1>
      <p>
        Your login is active, but no matrimony profile has been linked to it yet. Profiles are
        created by the admin team — please contact support so they can finish setting up your account.
      </p>
    </div>
  );
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, profile, subscriber, isAdmin, loading } = useAuth();
  if (loading) return <div className="page-loading">Loading...</div>;
  if (!session) return <Navigate to="/login" replace />;
  if (!profile && !subscriber && !isAdmin) return <NoProfileNotice />;
  return <>{children}</>;
}

export function AdminRoute({ children }: { children: ReactNode }) {
  const { session, isAdmin, loading } = useAuth();
  if (loading) return <div className="page-loading">Loading...</div>;
  if (!session || !isAdmin) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
