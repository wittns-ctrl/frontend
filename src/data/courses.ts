export type Course = {
  id: string;
  title: string;
  subject: string;
  level: string;
  learners: number;
};

export const courses: Course[] = [
  { id: "1", title: "Algebra Foundations", subject: "Mathematics", level: "Grade 9", learners: 2840 },
  { id: "2", title: "Mechanics & Motion", subject: "Physics", level: "Grade 11", learners: 1920 },
  { id: "3", title: "Organic Chemistry", subject: "Chemistry", level: "Grade 12", learners: 1560 },
  { id: "4", title: "Cell Structure & Function", subject: "Biology", level: "Grade 10", learners: 2210 },
  { id: "5", title: "Poetry Analysis", subject: "English", level: "Grade 11", learners: 1340 },
  { id: "6", title: "Python for Beginners", subject: "Computer Science", level: "Grade 10", learners: 3100 },
  { id: "7", title: "World War II", subject: "History", level: "Grade 12", learners: 980 },
  { id: "8", title: "Climate & Ecosystems", subject: "Geography", level: "Grade 9", learners: 1120 },
  { id: "9", title: "Microeconomics", subject: "Economics", level: "Grade 12", learners: 870 },
  { id: "10", title: "Conversational French", subject: "Languages", level: "Grade 10", learners: 1450 },
  { id: "11", title: "Calculus I", subject: "Mathematics", level: "Grade 12", learners: 2650 },
  { id: "12", title: "Data Structures", subject: "Computer Science", level: "Grade 12", learners: 1780 },
];
