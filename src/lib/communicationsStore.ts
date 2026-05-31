import type { UserRole } from "../types/user";
import {
  apiGetAdminInbox,
  apiGetCommunications,
  apiMarkCommunicationRead,
  apiSendCommunication,
} from "./api/social";

export type CommunicationMessage = {
  id: string;
  fromRole: UserRole;
  fromUserId: string;
  fromName: string;
  toRole: UserRole;
  toUserId: string | null;
  toName: string | null;
  subject: string;
  body: string;
  createdAt: string;
  read: boolean;
  threadId: string;
};

let messagesCache: CommunicationMessage[] = [];

export async function hydrateCommunications() {
  try {
    messagesCache = await apiGetCommunications();
  } catch {
    messagesCache = [];
  }
}

export async function sendCommunication(
  msg: Omit<CommunicationMessage, "id" | "createdAt" | "read">,
) {
  const entry = await apiSendCommunication(msg);
  messagesCache.unshift(entry);
  return entry;
}

export function getMessagesForUser(_userId: string, _role: UserRole) {
  return messagesCache.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function hydrateAdminInbox() {
  try {
    return await apiGetAdminInbox();
  } catch {
    return [];
  }
}

export function getAdminInbox() {
  void hydrateAdminInbox().then((items) => {
    messagesCache = items;
  });
  return messagesCache
    .filter((m) => m.toRole === "admin" || m.fromRole === "admin")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function markCommunicationRead(id: string) {
  await apiMarkCommunicationRead(id);
  messagesCache = messagesCache.map((m) => (m.id === id ? { ...m, read: true } : m));
}

export async function sendTeacherToAdmin(
  teacherId: string,
  teacherName: string,
  subject: string,
  body: string,
) {
  return sendCommunication({
    fromRole: "teacher",
    fromUserId: teacherId,
    fromName: teacherName,
    toRole: "admin",
    toUserId: "admin-system",
    toName: "System Administrator",
    subject,
    body,
    threadId: `admin-${teacherId}`,
  });
}

export async function sendTeacherToStudent(
  teacherId: string,
  teacherName: string,
  studentId: string,
  studentName: string,
  subject: string,
  body: string,
) {
  return sendCommunication({
    fromRole: "teacher",
    fromUserId: teacherId,
    fromName: teacherName,
    toRole: "student",
    toUserId: studentId,
    toName: studentName,
    subject,
    body,
    threadId: `${teacherId}-${studentId}`,
  });
}
