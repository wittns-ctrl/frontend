export type Capability = {
  title: string;
  description: string;
};

export const capabilities: Capability[] = [
  {
    title: "Personalized learning",
    description:
      "Analyzes behavior and performance to adapt difficulty, recommend learning paths, and adjust explanations to your understanding.",
  },
  {
    title: "AI lesson explanations",
    description:
      "Simple language, step-by-step breakdowns, and multiple styles—basic, detailed, or exam-focused—with real-world examples.",
  },
  {
    title: "Homework help",
    description:
      "Guided hints, clear solution steps, mistake identification, and corrections—without encouraging answer copying.",
  },
  {
    title: "Smart notes & summaries",
    description:
      "Concise structured notes and summaries adjusted to your education level from any topic or long content.",
  },
  {
    title: "Learning modes",
    description:
      "Exam preparation, exploration, and revision modes—switch anytime based on what you need right now.",
  },
  {
    title: "Progress & recommendations",
    description:
      "Track completed lessons, strengths, weak topics, and receive study plans with practice suggestions.",
  },
  {
    title: "Teacher dashboard",
    description:
      "Class analytics, struggling student alerts, learning trends, and tools to support your students effectively.",
  },
  {
    title: "AI quiz generator",
    description:
      "Multiple-choice and short-answer quizzes with adjustable difficulty, aligned to curriculum topics.",
  },
  {
    title: "Interactive learning",
    description:
      "Reflective questions and reasoning-based AI conversations that promote critical thinking.",
  },
  {
    title: "Accessibility",
    description:
      "Simple language mode, multilingual support, and text-to-speech for diverse learner needs.",
  },
  {
    title: "Privacy & security",
    description:
      "Encrypted sensitive data, HTTPS, JWT authentication, and strict role-based access for all users.",
  },
];
