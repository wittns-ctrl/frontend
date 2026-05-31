import { apiRequest } from './client';

export async function apiStudySetupHelp(payload: {
  message: string;
  subjectId?: string;
  gradeLevel?: string;
  mode?: string;
  lessonId?: string;
  isMentored?: boolean;
  history?: { role: string; content: string }[];
}) {
  return apiRequest<{
    reply: string;
    suggestedLessonId?: string;
    suggestedSubjectId?: string;
  }>('/ai/study-setup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiTeacherPerformanceAnalysis(teacherId?: string) {
  const q = teacherId ? `?teacherId=${encodeURIComponent(teacherId)}` : '';
  return apiRequest<{
    analysis: string;
    summary: { totalStudents: number; struggling: number; averageProgress: number };
  }>(`/ai/teacher-performance${q}`);
}

export async function apiGetSchools() {
  return apiRequest<Array<{ id: string; name: string; district: string }>>('/catalog/schools');
}
