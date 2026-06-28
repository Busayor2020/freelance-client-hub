import { useEffect } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { useCurrentUser, useLogout, useResendVerification, useVerifyEmail } from '@/hooks/useAuth';
import { getApiErrorMessage } from '@/lib/errors';

export function VerifyEmail() {
  const { id, hash } = useParams<{ id: string; hash: string }>();

  return id && hash ? <VerifyEmailConfirm id={id} hash={hash} /> : <VerifyEmailNotice />;
}

function VerifyEmailConfirm({ id, hash }: { id: string; hash: string }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const verifyEmailMutation = useVerifyEmail();

  const expires = searchParams.get('expires') ?? '';
  const signature = searchParams.get('signature') ?? '';

  useEffect(() => {
    verifyEmailMutation.mutate(
      { id, hash, expires, signature },
      { onSuccess: () => navigate('/dashboard', { replace: true }) },
    );
    // Only run once on mount — the link's params don't change during this page's lifetime.
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <h1 className="text-lg font-semibold text-slate-900">Verifying your email…</h1>
        </CardHeader>
        <CardBody>
          {verifyEmailMutation.isError && (
            <p className="text-sm text-red-600">{getApiErrorMessage(verifyEmailMutation.error)}</p>
          )}
          {verifyEmailMutation.isPending && <p className="text-sm text-slate-500">One moment…</p>}
        </CardBody>
      </Card>
    </div>
  );
}

function VerifyEmailNotice() {
  const navigate = useNavigate();
  const { data: user, isLoading } = useCurrentUser();
  const resendMutation = useResendVerification();
  const logoutMutation = useLogout();

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading…</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.email_verified_at) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleLogout() {
    logoutMutation.mutate(undefined, { onSuccess: () => navigate('/login') });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <h1 className="text-lg font-semibold text-slate-900">Verify your email</h1>
        </CardHeader>
        <CardBody>
          <div className="flex flex-col gap-4">
            <p className="text-sm text-slate-600">
              We've sent a verification link to <strong>{user?.email}</strong>. Click it to unlock your
              dashboard. Locally, check{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">api/storage/logs/laravel.log</code> for
              the link.
            </p>
            {resendMutation.isSuccess && (
              <p className="text-sm text-emerald-600">Verification email resent.</p>
            )}
            {resendMutation.isError && (
              <p className="text-sm text-red-600">{getApiErrorMessage(resendMutation.error)}</p>
            )}
            <Button onClick={() => resendMutation.mutate()} disabled={resendMutation.isPending}>
              {resendMutation.isPending ? 'Resending…' : 'Resend verification email'}
            </Button>
            <Button variant="secondary" onClick={handleLogout} disabled={logoutMutation.isPending}>
              Log out
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
