import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { useLogout } from '@/hooks/useAuth';
import type { User } from '@/api/auth';

export function Topbar({ user }: { user: User }) {
  const navigate = useNavigate();
  const logoutMutation = useLogout();

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSuccess: () => navigate('/login'),
    });
  }

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
      <div />
      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-600">{user.name}</span>
        <Button variant="secondary" size="sm" onClick={handleLogout} disabled={logoutMutation.isPending}>
          {logoutMutation.isPending ? 'Logging out…' : 'Log out'}
        </Button>
      </div>
    </header>
  );
}
