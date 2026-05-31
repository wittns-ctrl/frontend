import { apiRequest } from './client';
import type { ChatThread, ChatMessage } from '../../context/ChatContext';
import type { SavedNote } from '../../context/StudySessionContext';

export async function apiGetChatThreads() {
  return apiRequest<ChatThread[]>('/chat/threads');
}

export async function apiDeleteChatThread(id: string) {
  return apiRequest<void>(`/chat/threads/${id}`, { method: 'DELETE' });
}

export async function apiSendChatMessage(payload: {
  threadId?: string | null;
  content: string;
  subjectId: string;
  gradeLevel?: string;
  mode?: string;
  lessonId?: string;
  topicId?: string;
  isMentored?: boolean;
  teacherId?: string;
  explanationStyle?: 'basic' | 'detailed' | 'exam-focused';
}) {
  return apiRequest<{ thread: ChatThread; messages: ChatMessage[] }>('/chat/send', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiGetStudentState() {
  return apiRequest<{
    studySession: Record<string, unknown>;
    lessonProgress: Record<string, number>;
    savedNotes: SavedNote[];
  }>('/chat/state');
}

export async function apiUpdateStudentState(patch: {
  studySession?: Record<string, unknown>;
  lessonProgress?: Record<string, number>;
  savedNotes?: SavedNote[];
}) {
  return apiRequest<{
    studySession: Record<string, unknown>;
    lessonProgress: Record<string, number>;
    savedNotes: SavedNote[];
  }>('/chat/state', { method: 'PATCH', body: JSON.stringify(patch) });
}
