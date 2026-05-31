import {
  apiGetMySuggestions,
  apiGetTeacherSuggestions,
  apiMarkSuggestionRead,
  apiSubmitSuggestion,
} from "./api/social";

export type MentorSuggestion = {
  id: string;
  studentId: string;
  studentName: string;
  teacherId: string;
  teacherName: string;
  subjectId: string;
  subjectName: string;
  message: string;
  createdAt: string;
  read: boolean;
};

let suggestionsCache: MentorSuggestion[] = [];

export async function hydrateSuggestions(teacherId?: string) {
  try {
    if (teacherId) {
      suggestionsCache = await apiGetTeacherSuggestions(teacherId);
    } else {
      suggestionsCache = await apiGetMySuggestions();
    }
  } catch {
    suggestionsCache = [];
  }
}

export async function submitMentorSuggestion(
  data: Omit<MentorSuggestion, "id" | "createdAt" | "read">,
) {
  const entry = await apiSubmitSuggestion(data);
  suggestionsCache.unshift(entry);
  return entry;
}

export function getSuggestionsForTeacher(teacherId: string) {
  void hydrateSuggestions(teacherId);
  return suggestionsCache
    .filter((s) => s.teacherId === teacherId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getSuggestionsByStudent(studentId: string) {
  void hydrateSuggestions();
  return suggestionsCache
    .filter((s) => s.studentId === studentId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function markSuggestionRead(id: string) {
  await apiMarkSuggestionRead(id);
  suggestionsCache = suggestionsCache.map((s) => (s.id === id ? { ...s, read: true } : s));
}

export function getUnreadSuggestionCount(teacherId: string) {
  return getSuggestionsForTeacher(teacherId).filter((s) => !s.read).length;
}
