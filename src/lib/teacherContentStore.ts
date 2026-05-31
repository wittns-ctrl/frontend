import { getLessonById } from "../data/learningCatalog";
import {
  apiAddCurriculum,
  apiAddQuiz,
  apiAddTask,
  apiGetCurriculum,
  apiGetMyAttempts,
  apiGetQuizzes,
  apiGetTasks,
  apiSaveAttempt,
} from "./api/content";

export type QuizQuestion = {
  id: string;
  question: string;
  type: "multiple-choice" | "short-answer";
  options?: string[];
  correctIndex?: number;
  sampleAnswer?: string;
};

export type TeacherCurriculumPost = {
  id: string;
  teacherId: string;
  subjectId: string;
  lessonId?: string;
  title: string;
  content: string;
  postedAt: string;
};

export type TeacherQuiz = {
  id: string;
  teacherId: string;
  subjectId: string;
  lessonId?: string;
  title: string;
  topic: string;
  difficulty: string;
  questions: QuizQuestion[];
  postedAt: string;
};

export type TeacherTask = {
  id: string;
  teacherId: string;
  subjectId: string;
  lessonId?: string;
  title: string;
  description: string;
  dueDate: string;
  postedAt: string;
};

export type QuizAttempt = {
  id: string;
  studentId: string;
  quizId: string;
  quizTitle: string;
  score: number;
  total: number;
  submittedAt: string;
};

let curriculumCache: TeacherCurriculumPost[] = [];
let quizzesCache: TeacherQuiz[] = [];
let tasksCache: TeacherTask[] = [];
let attemptsCache: QuizAttempt[] = [];

export async function hydrateTeacherContent() {
  try {
    const [curriculum, quizzes, tasks, attempts] = await Promise.all([
      apiGetCurriculum(),
      apiGetQuizzes(),
      apiGetTasks(),
      apiGetMyAttempts().catch(() => [] as QuizAttempt[]),
    ]);
    curriculumCache = curriculum;
    quizzesCache = quizzes;
    tasksCache = tasks;
    attemptsCache = attempts;
  } catch {
    /* offline */
  }
}

export function ensureTeacherContentSeeded() {
  void hydrateTeacherContent();
}

export function getCurriculumPosts(teacherId?: string, subjectId?: string) {
  let posts = curriculumCache;
  if (teacherId) posts = posts.filter((p) => p.teacherId === teacherId);
  if (subjectId) posts = posts.filter((p) => p.subjectId === subjectId);
  return posts.sort((a, b) => b.postedAt.localeCompare(a.postedAt));
}

export async function addCurriculumPost(post: Omit<TeacherCurriculumPost, "id" | "postedAt">) {
  const next = await apiAddCurriculum(post);
  curriculumCache.unshift(next);
  return next;
}

export function getTeacherQuizzes(teacherId?: string) {
  let quizzes = quizzesCache;
  if (teacherId) quizzes = quizzes.filter((q) => q.teacherId === teacherId);
  return quizzes.sort((a, b) => b.postedAt.localeCompare(a.postedAt));
}

export function getQuizzesForMentoredStudent(teacherId: string, subjectId?: string) {
  return getTeacherQuizzes(teacherId).filter((q) => !subjectId || q.subjectId === subjectId);
}

export async function addTeacherQuiz(quiz: Omit<TeacherQuiz, "id" | "postedAt">) {
  const next = await apiAddQuiz(quiz);
  quizzesCache.unshift(next);
  return next;
}

export function getTeacherQuizById(id: string) {
  return quizzesCache.find((q) => q.id === id) ?? null;
}

export function getTeacherTasks(teacherId?: string) {
  let tasks = tasksCache;
  if (teacherId) tasks = tasks.filter((t) => t.teacherId === teacherId);
  return tasks.sort((a, b) => b.postedAt.localeCompare(a.postedAt));
}

export function getTasksForMentoredStudent(teacherId: string, subjectId?: string) {
  return getTeacherTasks(teacherId).filter((t) => !subjectId || t.subjectId === subjectId);
}

export async function addTeacherTask(task: Omit<TeacherTask, "id" | "postedAt">) {
  const next = await apiAddTask(task);
  tasksCache.unshift(next);
  return next;
}

export function getCurriculumForStudent(teacherId: string, subjectId: string, lessonId?: string) {
  return getCurriculumPosts(teacherId, subjectId).filter(
    (p) => !lessonId || !p.lessonId || p.lessonId === lessonId,
  );
}

export function getLessonTitle(lessonId?: string) {
  if (!lessonId) return undefined;
  return getLessonById(lessonId)?.title;
}

export async function saveQuizAttempt(attempt: Omit<QuizAttempt, "id" | "submittedAt">) {
  const next = await apiSaveAttempt(attempt);
  attemptsCache.unshift(next);
  return next;
}

export function getQuizAttemptsForStudent(studentId: string) {
  return attemptsCache.filter((a) => a.studentId === studentId);
}
