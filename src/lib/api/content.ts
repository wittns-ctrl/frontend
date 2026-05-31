import { apiRequest } from './client';
import type {
  TeacherCurriculumPost,
  TeacherQuiz,
  TeacherTask,
  QuizAttempt,
} from '../teacherContentStore';

export async function apiGetCurriculum(teacherId?: string, subjectId?: string) {
  const params = new URLSearchParams();
  if (teacherId) params.set('teacherId', teacherId);
  if (subjectId) params.set('subjectId', subjectId);
  const q = params.toString();
  return apiRequest<TeacherCurriculumPost[]>(`/content/curriculum${q ? `?${q}` : ''}`);
}

export async function apiAddCurriculum(post: Omit<TeacherCurriculumPost, 'id' | 'postedAt'>) {
  return apiRequest<TeacherCurriculumPost>('/content/curriculum', {
    method: 'POST',
    body: JSON.stringify(post),
  });
}

export async function apiGetQuizzes(teacherId?: string) {
  const q = teacherId ? `?teacherId=${teacherId}` : '';
  return apiRequest<TeacherQuiz[]>(`/content/quizzes${q}`);
}

export async function apiGetQuiz(id: string) {
  return apiRequest<TeacherQuiz | null>(`/content/quizzes/${id}`);
}

export async function apiAddQuiz(quiz: Omit<TeacherQuiz, 'id' | 'postedAt'>) {
  return apiRequest<TeacherQuiz>('/content/quizzes', {
    method: 'POST',
    body: JSON.stringify(quiz),
  });
}

export async function apiGetTasks(teacherId?: string) {
  const q = teacherId ? `?teacherId=${teacherId}` : '';
  return apiRequest<TeacherTask[]>(`/content/tasks${q}`);
}

export async function apiAddTask(task: Omit<TeacherTask, 'id' | 'postedAt'>) {
  return apiRequest<TeacherTask>('/content/tasks', {
    method: 'POST',
    body: JSON.stringify(task),
  });
}

export async function apiSaveAttempt(attempt: Omit<QuizAttempt, 'id' | 'submittedAt'>) {
  return apiRequest<QuizAttempt>('/content/attempts', {
    method: 'POST',
    body: JSON.stringify(attempt),
  });
}

export async function apiGetMyAttempts() {
  return apiRequest<QuizAttempt[]>('/content/attempts/me');
}

export async function apiGenerateQuiz(topic: string, subjectId: string, difficulty: string, count = 5) {
  return apiRequest<{ questions: TeacherQuiz['questions'] }>('/ai/generate-quiz', {
    method: 'POST',
    body: JSON.stringify({ topic, subjectId, difficulty, count }),
  });
}

export async function apiHomeworkHelp(payload: {
  prompt: string;
  subjectId: string;
  gradeLevel?: string;
  lessonId?: string;
  isMentored?: boolean;
  teacherId?: string;
}) {
  return apiRequest<{ reply: string }>('/ai/homework', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
