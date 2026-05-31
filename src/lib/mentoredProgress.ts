import type { LearningModeId, GradeLevel } from "../data/learningCatalog";
import {
  apiGetMyProgress,
  apiGetTeacherProgress,
  apiRemoveProgress,
  apiUpsertProgress,
} from "./api/social";

export type MentoredProgressRecord = {
  studentId: string;
  studentName: string;
  lessonId: string;
  lessonTitle: string;
  subjectId: string;
  subjectName: string;
  gradeLevel: GradeLevel;
  mode: LearningModeId;
  teacherId: string;
  teacherName: string;
  schoolId?: string | null;
  progress: number;
  completedUnits: number;
  totalUnits: number;
  isMentored: true;
  lastActive: string;
};

let progressCache: MentoredProgressRecord[] = [];

export async function hydrateMentoredProgress(teacherId?: string) {
  try {
    progressCache = teacherId
      ? await apiGetTeacherProgress(teacherId)
      : await apiGetMyProgress();
  } catch {
    progressCache = [];
  }
}

export async function upsertMentoredProgress(
  record: Omit<MentoredProgressRecord, "lastActive" | "isMentored">,
) {
  const entry = await apiUpsertProgress(record);
  const idx = progressCache.findIndex(
    (r) => r.studentId === record.studentId && r.lessonId === record.lessonId,
  );
  const full = { ...entry, isMentored: true as const };
  if (idx >= 0) progressCache[idx] = full;
  else progressCache.push(full);
}

export async function removeMentoredProgress(studentId: string, lessonId: string) {
  await apiRemoveProgress(lessonId);
  progressCache = progressCache.filter(
    (r) => !(r.studentId === studentId && r.lessonId === lessonId),
  );
}

export function getMentoredProgressForTeacher(teacherId: string) {
  void hydrateMentoredProgress(teacherId);
  return progressCache.filter((r) => r.teacherId === teacherId && r.isMentored);
}

export function getStudentMentoredProgress(studentId: string) {
  void hydrateMentoredProgress();
  return progressCache.filter((r) => r.studentId === studentId);
}
