import { createContext, ReactNode, useContext } from "react";

export type TopicProgress = {
  topic: string;
  subject: string;
  completed: number;
  total: number;
  strength: "weak" | "moderate" | "strong";
};

type ProgressContextValue = {
  completedLessons: number;
  totalLessons: number;
  topics: TopicProgress[];
  weakTopics: string[];
  strongTopics: string[];
};

const MOCK_TOPICS: TopicProgress[] = [
  { topic: "Algebra Foundations", subject: "Mathematics", completed: 8, total: 12, strength: "strong" },
  { topic: "Cell Structure", subject: "Biology", completed: 5, total: 10, strength: "moderate" },
  { topic: "Mechanics", subject: "Physics", completed: 3, total: 14, strength: "weak" },
  { topic: "Poetry Analysis", subject: "English", completed: 6, total: 8, strength: "strong" },
];

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const value: ProgressContextValue = {
    completedLessons: 22,
    totalLessons: 44,
    topics: MOCK_TOPICS,
    weakTopics: MOCK_TOPICS.filter((t) => t.strength === "weak").map((t) => t.topic),
    strongTopics: MOCK_TOPICS.filter((t) => t.strength === "strong").map((t) => t.topic),
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within ProgressProvider");
  return ctx;
}
