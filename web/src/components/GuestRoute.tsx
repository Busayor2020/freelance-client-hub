import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useCurrentUser } from '@/hooks/useAuth';

export function GuestRoute({ children }: { children: ReactNode }) {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading…</div>;
  }

  if (user) {
    return <Navigate to={user.email_verified_at ? '/dashboard' : '/verify-email'} replace />;
  }

  return <>{children}</>;
}
