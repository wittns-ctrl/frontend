import { apiRequest } from './client';
import type { StoredNotification } from '../roleNotificationStore';
import type { CommunicationMessage } from '../communicationsStore';
import type { MentorSuggestion } from '../mentorSuggestionsStore';
import type { MentoredProgressRecord } from '../mentoredProgress';

export async function apiGetNotifications() {
  return apiRequest<StoredNotification[]>('/social/notifications');
}

export async function apiGetAdminNotifications() {
  return apiRequest<StoredNotification[]>('/social/notifications/admin');
}

export async function apiAddNotification(
  n: Omit<StoredNotification, 'id' | 'read' | 'createdAt'>,
) {
  return apiRequest<StoredNotification>('/social/notifications', {
    method: 'POST',
    body: JSON.stringify(n),
  });
}

export async function apiBroadcast(title: string, message: string, type: StoredNotification['type'] = 'info') {
  return apiRequest<StoredNotification>('/social/notifications/broadcast', {
    method: 'POST',
    body: JSON.stringify({ title, message, type }),
  });
}

export async function apiMarkNotificationRead(id: string) {
  return apiRequest<void>(`/social/notifications/${id}/read`, { method: 'PATCH' });
}

export async function apiMarkAllNotificationsRead() {
  return apiRequest<void>('/social/notifications/read-all', { method: 'POST' });
}

export async function apiBroadcastStudents(studentIds: string[], title: string, message: string) {
  return apiRequest<void>('/social/notifications/broadcast-students', {
    method: 'POST',
    body: JSON.stringify({ studentIds, title, message }),
  });
}

export async function apiGetCommunications() {
  return apiRequest<CommunicationMessage[]>('/social/communications');
}

export async function apiGetAdminInbox() {
  return apiRequest<CommunicationMessage[]>('/social/communications/admin-inbox');
}

export async function apiSendCommunication(msg: Omit<CommunicationMessage, 'id' | 'createdAt' | 'read'>) {
  return apiRequest<CommunicationMessage>('/social/communications', {
    method: 'POST',
    body: JSON.stringify(msg),
  });
}

export async function apiMarkCommunicationRead(id: string) {
  return apiRequest<void>(`/social/communications/${id}/read`, { method: 'PATCH' });
}

export async function apiSubmitSuggestion(data: Omit<MentorSuggestion, 'id' | 'createdAt' | 'read'>) {
  return apiRequest<MentorSuggestion>('/social/suggestions', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function apiGetTeacherSuggestions(teacherId: string) {
  return apiRequest<MentorSuggestion[]>(`/social/suggestions/teacher?teacherId=${teacherId}`);
}

export async function apiGetMySuggestions() {
  return apiRequest<MentorSuggestion[]>('/social/suggestions/me');
}

export async function apiMarkSuggestionRead(id: string) {
  return apiRequest<void>(`/social/suggestions/${id}/read`, { method: 'PATCH' });
}

export async function apiUpsertProgress(data: Omit<MentoredProgressRecord, 'lastActive' | 'isMentored'>) {
  return apiRequest<MentoredProgressRecord>('/social/progress', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function apiRemoveProgress(lessonId: string) {
  return apiRequest<void>(`/social/progress?lessonId=${lessonId}`, { method: 'DELETE' });
}

export async function apiGetTeacherProgress(teacherId: string) {
  return apiRequest<MentoredProgressRecord[]>(`/social/progress/teacher?teacherId=${teacherId}`);
}

export async function apiGetMyProgress() {
  return apiRequest<MentoredProgressRecord[]>('/social/progress/me');
}
