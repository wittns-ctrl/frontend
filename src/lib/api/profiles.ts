import { apiRequest } from './client';

export async function apiTouchStudentActivity() {
  return apiRequest<void>('/profiles/student/activity', { method: 'POST' });
}

export async function apiGetStudentProfile() {
  return apiRequest<{
    photoDataUrl: string | null;
    isActive: boolean;
    lastActiveAt: string;
    schoolId: string | null;
  }>('/profiles/student/me');
}

export async function apiUpdateStudentProfile(patch: {
  photoDataUrl?: string | null;
  isActive?: boolean;
  schoolId?: string | null;
}) {
  return apiRequest<{
    photoDataUrl: string | null;
    isActive: boolean;
    lastActiveAt: string;
    schoolId: string | null;
  }>('/profiles/student/me', { method: 'PATCH', body: JSON.stringify(patch) });
}

export async function apiGetTeacherProfile() {
  return apiRequest<{
    schoolId: string | null;
    classIds: string[];
    lessonIds: string[];
  }>('/profiles/teacher/me');
}

export async function apiUpdateTeacherProfile(patch: {
  schoolId?: string | null;
  classIds?: string[];
  lessonIds?: string[];
}) {
  return apiRequest<{
    schoolId: string | null;
    classIds: string[];
    lessonIds: string[];
  }>('/profiles/teacher/me', { method: 'PATCH', body: JSON.stringify(patch) });
}
