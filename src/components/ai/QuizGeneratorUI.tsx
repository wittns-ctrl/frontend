import { useState } from "react";
import { ClipboardCheck } from "lucide-react";
import { Button } from "../shared/Button";
import { Card, CardHeader } from "../shared/Card";
import { Alert } from "../shared/Alert";
import { saveQuizAttempt, type QuizQuestion } from "../../lib/teacherContentStore";
import { apiGenerateQuiz } from "../../lib/api/content";

const FALLBACK_QUESTIONS: QuizQuestion[] = [
  {
    id: "gen-q1",
    question: "What is photosynthesis?",
    type: "multiple-choice",
    options: [
      "Conversion of light to chemical energy in plants",
      "Respiration in animals only",
      "Digestion of proteins",
      "Evaporation of water",
    ],
    correctIndex: 0,
  },
];

type Props = {
  interactive?: boolean;
  onStartTake?: () => void;
  takeModeActive?: boolean;
  onExitTake?: () => void;
  studentId?: string;
  subjectId?: string;
};

export function QuizGeneratorUI({
  interactive = false,
  onStartTake,
  takeModeActive = false,
  onExitTake,
  studentId,
  subjectId = "math",
}: Props) {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [generated, setGenerated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>(FALLBACK_QUESTIONS);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setSubmitted(false);
    setAnswers({});
    try {
      const result = await apiGenerateQuiz(topic, subjectId, difficulty, 5);
      setQuestions(result.questions as QuizQuestion[]);
    } catch {
      setQuestions(FALLBACK_QUESTIONS);
    }
    setGenerated(true);
    setLoading(false);
  };

  const handleSubmit = () => {
    let correct = 0;
    questions.forEach((q) => {
      if (q.type === "multiple-choice" && q.correctIndex !== undefined) {
        if (answers[q.id] === q.correctIndex) correct += 1;
      } else if (q.type === "short-answer") {
        const ans = String(answers[q.id] ?? "").trim().toLowerCase();
        if (ans.length > 5) correct += 1;
      }
    });
    setScore(correct);
    setSubmitted(true);
    if (studentId) {
      void saveQuizAttempt({
        studentId,
        quizId: `ai-${topic}`,
        quizTitle: `AI Quiz: ${topic}`,
        score: correct,
        total: questions.length,
      });
    }
  };

  return (
    <Card className="p-6">
      <CardHeader
        title="AI Quiz Generator"
        subtitle="Powered by Google Gemini — generate practice questions for any topic."
      />
      {!takeModeActive && (
        <div className="space-y-4 mb-6">
          <input
            className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-transparent px-4 py-2.5 text-sm"
            placeholder="Enter a topic (e.g. Linear equations, Cell organelles)"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
          <select
            className="themed-select w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-transparent px-4 py-2.5 text-sm"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <Button onClick={handleGenerate} disabled={loading || !topic.trim()}>
            {loading ? "Generating…" : "Generate quiz"}
          </Button>
        </div>
      )}
      {generated && (
        <>
          {submitted && (
            <Alert variant="success">
              Score: {score} / {questions.length}
            </Alert>
          )}
          <div className="space-y-4">
            {questions.map((q, idx) => (
              <div key={q.id} className="p-4 rounded-xl border border-zinc-200/70 dark:border-white/10">
                <p className="font-medium mb-2">
                  {idx + 1}. {q.question}
                </p>
                {q.type === "multiple-choice" && q.options?.map((opt, i) => (
                  <label key={i} className="flex items-center gap-2 text-sm mb-1 cursor-pointer">
                    <input
                      type="radio"
                      name={q.id}
                      checked={answers[q.id] === i}
                      onChange={() => setAnswers({ ...answers, [q.id]: i })}
                      disabled={submitted}
                    />
                    {opt}
                  </label>
                ))}
                {q.type === "short-answer" && (
                  <input
                    className="w-full mt-2 rounded-lg border border-zinc-200 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
                    value={String(answers[q.id] ?? "")}
                    onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                    disabled={submitted}
                  />
                )}
              </div>
            ))}
          </div>
          {interactive && !submitted && (
            <Button className="mt-4" onClick={handleSubmit}>
              <ClipboardCheck className="h-4 w-4" />
              Submit answers
            </Button>
          )}
          {interactive && submitted && onExitTake && (
            <Button variant="secondary" className="mt-4" onClick={onExitTake}>
              Back to quiz list
            </Button>
          )}
          {!interactive && onStartTake && (
            <Button className="mt-4" onClick={onStartTake}>
              Take this quiz
            </Button>
          )}
        </>
      )}
    </Card>
  );
}
