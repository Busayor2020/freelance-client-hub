import { AppShell } from '@/components/layout/AppShell';
import { Card, CardBody } from '@/components/ui/Card';
import { useCurrentUser } from '@/hooks/useAuth';

export function Dashboard() {
  const { data: user } = useCurrentUser();

  // ProtectedRoute guarantees `user` is set before this renders.
  if (!user) return null;

  return (
    <AppShell user={user}>
      <Card>
        <CardBody>
          <h1 className="text-xl font-semibold text-slate-900">Welcome, {user.name}</h1>
          <p className="mt-1 text-sm text-slate-500">
            This is the dashboard shell. Clients, projects, milestones, and invoices land in later
            milestones.
          </p>
        </CardBody>
      </Card>
    </AppShell>
  );
}
