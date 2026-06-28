import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { useForgotPassword } from '@/hooks/useAuth';
import { getApiErrorMessage } from '@/lib/errors';

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
});

type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

export function ForgotPassword() {
  const forgotPasswordMutation = useForgotPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordForm>({ resolver: zodResolver(forgotPasswordSchema) });

  function onSubmit(values: ForgotPasswordForm) {
    forgotPasswordMutation.mutate(values);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <h1 className="text-lg font-semibold text-slate-900">Reset your password</h1>
        </CardHeader>
        <CardBody>
          {forgotPasswordMutation.isSuccess ? (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-slate-600">
                If that email is registered, we've sent a link to reset your password. Locally, check{' '}
                <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">api/storage/logs/laravel.log</code>{' '}
                for the link.
              </p>
              <Link to="/login" className="text-center text-sm font-medium text-slate-900 underline">
                Back to login
              </Link>
            </div>
          ) : (
            <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
              <p className="text-sm text-slate-500">
                Enter your email and we'll send you a link to reset your password.
              </p>
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                error={errors.email?.message}
                {...register('email')}
              />
              {forgotPasswordMutation.isError && (
                <p className="text-sm text-red-600">{getApiErrorMessage(forgotPasswordMutation.error)}</p>
              )}
              <Button type="submit" disabled={forgotPasswordMutation.isPending}>
                {forgotPasswordMutation.isPending ? 'Sending…' : 'Send reset link'}
              </Button>
              <Link to="/login" className="text-center text-sm font-medium text-slate-900 underline">
                Back to login
              </Link>
            </form>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
