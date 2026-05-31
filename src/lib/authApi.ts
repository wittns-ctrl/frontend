/** Auth API — backed by NestJS backend */

import type { AdminTier, User, UserRole } from "../types/user";
import {
  apiLogin,
  apiRegister,
  apiForgotPassword,
  apiResetPassword,
  apiVerifyEmail,
  apiResendVerification,
} from "./api/auth";
import { ApiError } from "./api/client";
import {
  roleRequiresConfirmation,
  validateDisplayName,
} from "./roleConfirmationCodes";

export type RegisterPayload = {
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  password: string;
  role: UserRole | "superadmin";
  schoolId?: string | null;
  roleConfirmationId?: string;
};

export type AuthResult = { ok: true; user: User; token: string } | { ok: false; message: string };

export async function loginUser(email: string, password: string): Promise<AuthResult> {
  try {
    const result = await apiLogin(email, password);
    if ("token" in result && result.ok) {
      return { ok: true, user: result.user, token: result.token };
    }
    return { ok: false, message: "Invalid login credentials. Please check your email and password." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof ApiError ? err.message : "Login failed. Is the backend running?",
    };
  }
}

export async function registerUser(payload: RegisterPayload): Promise<
  AuthResult | { ok: true; needsVerification: true }
> {
  const namePattern = /^[a-zA-ZÀ-ÿ'\-\s]{2,}$/;
  if (!namePattern.test(payload.firstName.trim()) || !namePattern.test(payload.lastName.trim())) {
    return { ok: false, message: "Names must be at least 2 letters and contain no numbers." };
  }

  const displayCheck = validateDisplayName(payload.displayName);
  if (!displayCheck.ok) return { ok: false, message: displayCheck.message };

  if (roleRequiresConfirmation(payload.role)) {
    if (!payload.roleConfirmationId?.trim()) {
      return { ok: false, message: "A role confirmation ID is required for this account type." };
    }
  }

  try {
    await apiRegister(payload);
    return { ok: true, needsVerification: true };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof ApiError ? err.message : "Registration failed.",
    };
  }
}

export async function requestPasswordReset(email: string) {
  try {
    await apiForgotPassword(email);
    return { ok: true as const };
  } catch (err) {
    return {
      ok: false as const,
      message: err instanceof ApiError ? err.message : "Request failed.",
    };
  }
}

export async function resetPassword(token: string, password: string) {
  try {
    await apiResetPassword(token, password);
    return { ok: true as const };
  } catch (err) {
    return {
      ok: false as const,
      message: err instanceof ApiError ? err.message : "Reset failed.",
    };
  }
}

export async function verifyEmail(token: string) {
  try {
    await apiVerifyEmail(token);
    return { ok: true as const };
  } catch (err) {
    return {
      ok: false as const,
      message: err instanceof ApiError ? err.message : "Verification failed.",
    };
  }
}

export async function resendVerification(email: string) {
  try {
    const data = await apiResendVerification(email);
    return {
      ok: true as const,
      sent: data.sent ?? false,
      alreadyVerified: data.alreadyVerified ?? false,
    };
  } catch (err) {
    return {
      ok: false as const,
      message: err instanceof ApiError ? err.message : "Could not resend.",
    };
  }
}

export type { AdminTier };
