import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { useLogin } from '@/hooks/useAuth';
import { getApiErrorMessage } from '@/lib/errors';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export function Login() {
  const navigate = useNavigate();
  const loginMutation = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  function onSubmit(values: LoginForm) {
    loginMutation.mutate(values, {
      onSuccess: () => navigate('/dashboard'),
    });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <h1 className="text-lg font-semibold text-slate-900">Log in to StudioDesk</h1>
        </CardHeader>
        <CardBody>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              error={errors.password?.message}
              {...register('password')}
            />
            <Link to="/forgot-password" className="-mt-2 self-end text-sm text-slate-500 underline">
              Forgot password?
            </Link>
            {loginMutation.isError && (
              <p className="text-sm text-red-600">{getApiErrorMessage(loginMutation.error)}</p>
            )}
            <Button type="submit" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? 'Logging in…' : 'Log in'}
            </Button>
            <p className="text-center text-sm text-slate-500">
              No account?{' '}
              <Link to="/register" className="font-medium text-slate-900 underline">
                Register
              </Link>
            </p>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
