import { getTeachersForStudentSchool } from "./teacherProfileStore";
import { getTeacherProfileExtras } from "./teacherProfileStore";
import { getSchoolById } from "../data/schools";
import { getSubjectName, TEACHERS, getTeacherName } from "../data/learningCatalog";

export type PerformanceTier = "high" | "intermediate" | "struggling";

export function classifyProgress(progress: number): PerformanceTier {
  if (progress >= 80) return "high";
  if (progress >= 50) return "intermediate";
  return "struggling";
}

export function tierLabel(tier: PerformanceTier) {
  if (tier === "high") return "High performers";
  if (tier === "intermediate") return "Intermediate performers";
  return "Struggling";
}

export function tierColor(tier: PerformanceTier) {
  if (tier === "high") return "text-emerald-600 dark:text-emerald-400";
  if (tier === "intermediate") return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
}

export function getSchoolTeachersForSubject(studentSchoolId: string | null, subjectId: string) {
  const teachers = getTeachersForStudentSchool(subjectId, studentSchoolId);
  return teachers.map((t) => {
    const profile = getTeacherProfileExtras(t.id);
    const school = getSchoolById(profile.schoolId);
    return { ...t, schoolName: school?.name ?? "No school set", schoolId: profile.schoolId };
  });
}

export function getStudentSchoolSummary(studentSchoolId: string | null, subjectId: string) {
  const school = getSchoolById(studentSchoolId);
  const teachers = getSchoolTeachersForSubject(studentSchoolId, subjectId);
  return {
    schoolName: school?.name ?? "Not set (optional)",
    schoolId: studentSchoolId,
    subjectName: getSubjectName(subjectId),
    teachersAtSchool: teachers,
    sameSchoolMatch: Boolean(studentSchoolId && teachers.some((t) => t.schoolId === studentSchoolId)),
  };
}

export function listAllTeachersWithSchool() {
  return TEACHERS.map((t) => {
    const profile = getTeacherProfileExtras(t.id);
    const school = getSchoolById(profile.schoolId);
    return { id: t.id, name: t.name, schoolName: school?.name ?? "—", schoolId: profile.schoolId };
  });
}

export { getTeacherName };
