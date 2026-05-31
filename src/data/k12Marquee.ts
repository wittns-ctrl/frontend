import { LESSONS, getSubjectName } from "../data/learningCatalog";

/** K-12 lessons only (Grade 7–12) for landing marquee */
export const k12MarqueeCourses = LESSONS.map((lesson) => ({
  id: lesson.id,
  title: lesson.title,
  subject: getSubjectName(lesson.subjectId),
  level: lesson.gradeLevel,
  learners: 800 + lesson.totalUnits * 120,
}));
