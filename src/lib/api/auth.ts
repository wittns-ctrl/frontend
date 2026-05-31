import type { User, UserRole } from '../../types/user';
import type { RegisterPayload } from '../authApi';
import { apiRequest } from './client';

export type AuthUser = User & { catalogTeacherId?: string | null };

export async function apiLogin(email: string, password: string) {
  return apiRequest<{ ok: true; user: AuthUser; token: string } | { ok: false; message: string }>(
    '/auth/login',
    { method: 'POST', body: JSON.stringify({ email, password }) },
  );
}

export async function apiRegister(payload: RegisterPayload) {
  return apiRequest<{ ok: true; needsVerification: true }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiMe() {
  return apiRequest<AuthUser>('/auth/me');
}

export async function apiForgotPassword(email: string) {
  return apiRequest<{ ok: true }>('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function apiResetPassword(token: string, password: string) {
  return apiRequest<{ ok: true }>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, password }),
  });
}

export async function apiVerifyEmail(token: string) {
  return apiRequest<{ ok: true }>('/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}

export async function apiResendVerification(email: string) {
  return apiRequest<{ ok: true; sent?: boolean; alreadyVerified?: boolean }>(
    '/auth/resend-verification',
    {
      method: 'POST',
      body: JSON.stringify({ email }),
    },
  );
}

export async function apiGetTeacherId() {
  return apiRequest<{ teacherId: string }>('/profiles/teacher/id');
}

export type StoredUserApi = AuthUser & {
  active: boolean;
  emailVerified?: boolean;
  createdAt?: string;
};

export async function apiGetUsers() {
  return apiRequest<StoredUserApi[]>('/users');
}

export async function apiCreateUser(data: {
  displayName: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
  schoolId?: string | null;
  adminTier?: 'school' | 'super' | null;
}) {
  return apiRequest<{ ok: true } | { ok: false; message: string }>('/users', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function apiUpdateUser(
  id: string,
  patch: Partial<{ displayName: string; firstName: string; lastName: string; role: UserRole; schoolId: string | null; active: boolean }>,
) {
  return apiRequest<{ ok: true }>(`/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export async function apiDeleteUser(id: string) {
  return apiRequest<{ ok: true }>(`/users/${id}`, { method: 'DELETE' });
}
