import { apiClient, ensureCsrfCookie } from '@/api/client';

export interface User {
  id: number;
  name: string;
  email: string;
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
