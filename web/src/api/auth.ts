import { apiClient, ensureCsrfCookie } from '@/api/client';

export interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  default_currency: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface VerifyEmailParams {
  id: string;
  hash: string;
  expires: string;
  signature: string;
}

export async function fetchCurrentUser(): Promise<User> {
  const { data } = await apiClient.get<User>('/api/user');
  return data;
}

export async function register(payload: RegisterPayload): Promise<User> {
  await ensureCsrfCookie();
  const { data } = await apiClient.post<User>('/api/register', payload);
  return data;
}

export async function login(payload: LoginPayload): Promise<User> {
  await ensureCsrfCookie();
  const { data } = await apiClient.post<User>('/api/login', payload);
  return data;
}

export async function logout(): Promise<void> {
  await apiClient.post('/api/logout');
}

export async function forgotPassword(payload: ForgotPasswordPayload): Promise<void> {
  await ensureCsrfCookie();
  await apiClient.post('/api/forgot-password', payload);
}

export async function resetPassword(payload: ResetPasswordPayload): Promise<void> {
  await ensureCsrfCookie();
  await apiClient.post('/api/reset-password', payload);
}

export async function resendVerificationEmail(): Promise<void> {
  await apiClient.post('/api/email/verification-notification');
}

export async function verifyEmail({ id, hash, expires, signature }: VerifyEmailParams): Promise<User> {
  const { data } = await apiClient.get<User>(`/api/email/verify/${id}/${hash}`, {
    params: { expires, signature },
  });
  return data;
}
