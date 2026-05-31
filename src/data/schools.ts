import type { GradeLevel } from "./learningCatalog";

export type School = {
  id: string;
  name: string;
  district: string;
};

export type SchoolClass = {
  id: string;
  schoolId: string;
  name: string;
  gradeLevel: GradeLevel;
};

export const SCHOOLS: School[] = [
  { id: "school-green-hills", name: "Green Hills Academy", district: "Kigali" },
  { id: "school-lycee", name: "Lycée de Kigali", district: "Kigali" },
  { id: "school-esap", name: "ESAP Secondary School", district: "Huye" },
  { id: "school-fawe", name: "FAWE Girls School", district: "Kigali" },
  { id: "school-st-joseph", name: "St. Joseph Secondary", district: "Muhanga" },
];

export const SCHOOL_CLASSES: SchoolClass[] = [
  { id: "class-gh-g9a", schoolId: "school-green-hills", name: "Grade 9 — Section A", gradeLevel: "Grade 9" },
  { id: "class-gh-g10b", schoolId: "school-green-hills", name: "Grade 10 — Section B", gradeLevel: "Grade 10" },
  { id: "class-gh-g11a", schoolId: "school-green-hills", name: "Grade 11 — Section A", gradeLevel: "Grade 11" },
  { id: "class-ly-g9a", schoolId: "school-lycee", name: "Grade 9 — Stream A", gradeLevel: "Grade 9" },
  { id: "class-ly-g12sci", schoolId: "school-lycee", name: "Grade 12 — Science", gradeLevel: "Grade 12" },
  { id: "class-esap-g10", schoolId: "school-esap", name: "Grade 10 — General", gradeLevel: "Grade 10" },
  { id: "class-fawe-g11", schoolId: "school-fawe", name: "Grade 11 — Arts & Science", gradeLevel: "Grade 11" },
  { id: "class-sj-g9", schoolId: "school-st-joseph", name: "Grade 9 — Combined", gradeLevel: "Grade 9" },
];

export function getSchoolById(id: string | null | undefined) {
  if (!id) return null;
  return SCHOOLS.find((s) => s.id === id) ?? null;
}

export function getClassesForSchool(schoolId: string) {
  return SCHOOL_CLASSES.filter((c) => c.schoolId === schoolId);
}

export function getClassById(id: string) {
  return SCHOOL_CLASSES.find((c) => c.id === id);
}
