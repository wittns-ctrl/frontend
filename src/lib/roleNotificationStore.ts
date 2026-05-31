import type { UserRole } from "../types/user";
import {
  apiAddNotification,
  apiBroadcast,
  apiGetAdminNotifications,
  apiGetNotifications,
  apiMarkAllNotificationsRead,
  apiMarkNotificationRead,
  apiBroadcastStudents,
} from "./api/social";

export type StoredNotification = {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  type: "info" | "success" | "warning";
  source: "system" | "admin" | "teacher";
  targetRole?: UserRole;
  targetUserId?: string;
  broadcast?: boolean;
};

let notificationsCache: StoredNotification[] = [];

export async function hydrateNotifications() {
  try {
    notificationsCache = await apiGetNotifications();
  } catch {
    notificationsCache = [];
  }
}

export function ensureNotificationSeeds() {
  void hydrateNotifications();
}

export function getNotificationsForUser(_userId: string, _role: UserRole) {
  return notificationsCache.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function hydrateAdminNotifications() {
  try {
    return await apiGetAdminNotifications();
  } catch {
    return [];
  }
}

export function getNotificationsForAdmin(_adminUserId: string) {
  void hydrateAdminNotifications().then((n) => {
    notificationsCache = n;
  });
  return notificationsCache.filter(
    (n) => n.source === "teacher" || n.targetRole === "admin",
  );
}

export async function addRoleNotification(
  n: Omit<StoredNotification, "id" | "read" | "createdAt">,
) {
  const entry = await apiAddNotification(n);
  notificationsCache.unshift(entry);
  return entry;
}

export async function broadcastToEveryone(
  title: string,
  message: string,
  type: StoredNotification["type"] = "info",
) {
  const entry = await apiBroadcast(title, message, type);
  notificationsCache.unshift(entry);
  return entry;
}

export async function markRoleNotificationRead(id: string) {
  await apiMarkNotificationRead(id);
  notificationsCache = notificationsCache.map((n) => (n.id === id ? { ...n, read: true } : n));
}

export async function markAllRoleNotificationsRead(_userId: string, _role: UserRole) {
  await apiMarkAllNotificationsRead();
  notificationsCache = notificationsCache.map((n) => ({ ...n, read: true }));
}

export async function broadcastToStudents(
  _teacherId: string,
  _teacherName: string,
  studentIds: string[],
  title: string,
  message: string,
) {
  await apiBroadcastStudents(studentIds, title, message);
}

export async function notifyAdminsFromTeacher(teacherName: string, subject: string, body: string) {
  return addRoleNotification({
    title: `Teacher message: ${subject}`,
    message: `${teacherName}: ${body}`,
    type: "info",
    source: "teacher",
    targetRole: "admin",
  });
}
