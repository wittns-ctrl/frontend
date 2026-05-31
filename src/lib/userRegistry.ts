import type { User } from "../types/user";
import {
  apiCreateUser,
  apiDeleteUser,
  apiGetUsers,
  apiUpdateUser,
  type StoredUserApi,
} from "./api/auth";

export type StoredUser = StoredUserApi & { passwordHash?: string };

let usersCache: StoredUser[] = [];

export async function hydrateUsers() {
  try {
    usersCache = await apiGetUsers();
  } catch {
    usersCache = [];
  }
}

export function getUsersForAdmin(_admin: User) {
  return usersCache;
}

export async function createUserAsAdmin(
  _admin: User,
  data: {
    displayName: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: User["role"];
    schoolId?: string | null;
    adminTier?: "school" | "super" | null;
  },
) {
  const res = await apiCreateUser(data);
  if (res.ok) await hydrateUsers();
  return res;
}

export async function updateUserAsAdmin(_admin: User, userId: string, patch: Partial<StoredUser>) {
  try {
    await apiUpdateUser(userId, patch);
    await hydrateUsers();
    return { ok: true as const };
  } catch (err) {
    return { ok: false as const, message: err instanceof Error ? err.message : "Update failed." };
  }
}

export async function deleteUserAsAdmin(_admin: User, userId: string) {
  try {
    await apiDeleteUser(userId);
    await hydrateUsers();
    return { ok: true as const };
  } catch (err) {
    return { ok: false as const, message: err instanceof Error ? err.message : "Delete failed." };
  }
}

export function getAllRegisteredUsers() {
  return usersCache;
}

export function toPublicUser(u: StoredUser): User {
  return {
    id: u.id,
    firstName: u.firstName,
    lastName: u.lastName,
    displayName: u.displayName,
    email: u.email,
    role: u.role,
    schoolId: u.schoolId,
    adminTier: u.adminTier,
    emailVerified: u.emailVerified ?? true,
  };
}
