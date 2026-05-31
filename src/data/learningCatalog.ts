export type LearningModeId = "exam" | "exploration" | "revision";

export type GradeLevel =
  | "Grade 7"
  | "Grade 8"
  | "Grade 9"
  | "Grade 10"
  | "Grade 11"
  | "Grade 12";

export type Subject = {
  id: string;
  name: string;
};

export type Teacher = {
  id: string;
  name: string;
  subjects: string[];
};

export type Lesson = {
  id: string;
  title: string;
  subjectId: string;
  gradeLevel: GradeLevel;
  teacherId: string;
  description: string;
  totalUnits: number;
};

export const SUBJECTS: Subject[] = [
  { id: "math", name: "Mathematics" },
  { id: "physics", name: "Physics" },
  { id: "biology", name: "Biology" },
  { id: "chemistry", name: "Chemistry" },
  { id: "english", name: "English" },
  { id: "cs", name: "Computer Science" },
  { id: "history", name: "History" },
];

export const GRADE_LEVELS: GradeLevel[] = [
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
];

export const LEARNING_MODES: {
  id: LearningModeId;
  title: string;
  description: string;
}[] = [
  {
    id: "exam",
    title: "Exam preparation",
    description: "Focused explanations, practice quizzes, and exam-style breakdowns.",
  },
  {
    id: "exploration",
    title: "Exploration",
    description: "Discover topics through interactive AI conversations.",
  },
  {
    id: "revision",
    title: "Revision",
    description: "Smart summaries and targeted review of weak areas.",
  },
];

export const TEACHERS: Teacher[] = [
  { id: "teacher-1", name: "Ms. Uwase Aline", subjects: ["math", "physics"] },
  { id: "teacher-2", name: "Mr. Jean Paul Mugisha", subjects: ["biology", "chemistry"] },
  { id: "teacher-3", name: "Mrs. Grace Niyonsaba", subjects: ["english", "history"] },
  { id: "teacher-4", name: "Mr. Eric Habimana", subjects: ["cs", "math"] },
];

export const LESSONS: Lesson[] = [
  {
    id: "lesson-algebra",
    title: "Algebra Foundations",
    subjectId: "math",
    gradeLevel: "Grade 9",
    teacherId: "teacher-1",
    description: "Linear equations, expressions, and problem solving.",
    totalUnits: 12,
  },
  {
    id: "lesson-mechanics",
    title: "Mechanics & Motion",
    subjectId: "physics",
    gradeLevel: "Grade 11",
    teacherId: "teacher-1",
    description: "Forces, velocity, acceleration, and Newton's laws.",
    totalUnits: 14,
  },
  {
    id: "lesson-cells",
    title: "Cell Structure & Function",
    subjectId: "biology",
    gradeLevel: "Grade 10",
    teacherId: "teacher-2",
    description: "Organelles, membrane transport, and cell division.",
    totalUnits: 10,
  },
  {
    id: "lesson-organic",
    title: "Organic Chemistry Basics",
    subjectId: "chemistry",
    gradeLevel: "Grade 12",
    teacherId: "teacher-2",
    description: "Hydrocarbons, functional groups, and reactions.",
    totalUnits: 16,
  },
  {
    id: "lesson-poetry",
    title: "Poetry Analysis",
    subjectId: "english",
    gradeLevel: "Grade 11",
    teacherId: "teacher-3",
    description: "Literary devices, themes, and critical reading.",
    totalUnits: 8,
  },
  {
    id: "lesson-python",
    title: "Python for Beginners",
    subjectId: "cs",
    gradeLevel: "Grade 10",
    teacherId: "teacher-4",
    description: "Variables, loops, functions, and simple programs.",
    totalUnits: 15,
  },
  {
    id: "lesson-ww2",
    title: "World War II Overview",
    subjectId: "history",
    gradeLevel: "Grade 12",
    teacherId: "teacher-3",
    description: "Causes, key events, and global impact.",
    totalUnits: 9,
  },
];

export function getSubjectName(id: string) {
  return SUBJECTS.find((s) => s.id === id)?.name ?? id;
}

export function getTeacherName(id: string) {
  return TEACHERS.find((t) => t.id === id)?.name ?? "Unknown teacher";
}

export function getLessonById(id: string) {
  return LESSONS.find((l) => l.id === id);
}

export function getTeachersForSubject(subjectId: string) {
  return TEACHERS.filter((t) => t.subjects.includes(subjectId));
}

export function getLessonsFiltered(subjectId?: string, gradeLevel?: GradeLevel) {
  return LESSONS.filter((l) => {
    if (subjectId && l.subjectId !== subjectId) return false;
    if (gradeLevel && l.gradeLevel !== gradeLevel) return false;
    return true;
  });
}
