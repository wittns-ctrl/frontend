export type UserRole = "student" | "teacher" | "admin";

export type AdminTier = "school" | "super" | null;

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  role: UserRole;
  schoolId?: string | null;
  adminTier?: AdminTier;
  emailVerified: boolean;
};

export function getDisplayName(user: Pick<User, "displayName" | "firstName" | "lastName">) {
  const d = user.displayName?.trim();
  if (d) return d;
  return `${user.firstName} ${user.lastName}`.trim();
}

export const ROLE_DASHBOARD: Record<UserRole, string> = {
  student: "/student",
  teacher: "/teacher",
  admin: "/admin",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  student: "Student",
  teacher: "Teacher",
  admin: "Administrator",
};

export function isSuperAdmin(user: User | null) {
  return user?.role === "admin" && user.adminTier === "super";
}

export function isSchoolAdmin(user: User | null) {
  return user?.role === "admin" && user.adminTier === "school";
}
