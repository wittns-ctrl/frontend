import { useMemo, useState } from "react";
import { ClipboardCheck, Lock, Sparkles } from "lucide-react";
import { QuizGeneratorUI } from "../ai/QuizGeneratorUI";
import { useStudySession } from "../../context/StudySessionContext";
import { useAuth } from "../../context/AuthContext";
import {
  getQuizzesForMentoredStudent,
  getTeacherQuizById,
  saveQuizAttempt,
  type QuizQuestion,
  type TeacherQuiz,
} from "../../lib/teacherContentStore";
import { getSubjectName, getTeacherName } from "../../data/learningCatalog";
import { Alert } from "../shared/Alert";
import { Button } from "../shared/Button";
import { Card, CardHeader } from "../shared/Card";

function TakeTeacherQuiz({ quiz, onDone }: { quiz: TeacherQuiz; onDone: () => void }) {
  const { user } = useAuth();
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleSubmit = () => {
    let correct = 0;
    quiz.questions.forEach((q) => {
      if (q.type === "multiple-choice" && q.correctIndex !== undefined) {
        if (answers[q.id] === q.correctIndex) correct += 1;
      } else if (q.type === "short-answer" && q.sampleAnswer) {
        const ans = String(answers[q.id] ?? "")
          .trim()
          .toLowerCase();
        if (ans && q.sampleAnswer.toLowerCase().includes(ans)) correct += 1;
        else if (ans.length > 3) correct += 0.5;
      }
    });
    const finalScore = Math.round(correct);
    setScore(finalScore);
    setSubmitted(true);
    if (user) {
      saveQuizAttempt({
        studentId: user.id,
        quizId: quiz.id,
        quizTitle: quiz.title,
        score: finalScore,
        total: quiz.questions.length,
      });
    }
  };

  return (
    <Card className="p-6 mt-4">
      <CardHeader title={quiz.title} subtitle={`${quiz.topic} · ${quiz.difficulty}`} />
      <div className="space-y-4">
        {quiz.questions.map((q, i) => (
          <QuestionBlock
            key={q.id}
            index={i}
            q={q}
            value={answers[q.id]}
            onChange={(v) => setAnswers((prev) => ({ ...prev, [q.id]: v }))}
            disabled={submitted}
          />
        ))}
      </div>
      {!submitted ? (
        <Button variant="accent" className="mt-6" onClick={handleSubmit}>
          <ClipboardCheck className="h-4 w-4" />
          Submit answers
        </Button>
      ) : (
        <Alert variant="success">
          <div className="mt-6">
          Score: {score} / {quiz.questions.length}. Your attempt has been saved.
          <Button variant="ghost" className="mt-2 !py-1" onClick={onDone}>
            Back to quizzes
          </Button>
          </div>
        </Alert>
      )}
    </Card>
  );
}

function QuestionBlock({
  index,
  q,
  value,
  onChange,
  disabled,
}: {
  index: number;
  q: QuizQuestion;
  value: string | number | undefined;
  onChange: (v: string | number) => void;
  disabled: boolean;
}) {
  return (
    <div className="p-4 rounded-xl bg-zinc-100/60 dark:bg-white/[0.03] border border-zinc-200/60 dark:border-white/10">
      <span className="text-xs text-violet-600 dark:text-violet-400 font-medium">
        {q.type === "multiple-choice" ? "Multiple choice" : "Short answer"} · Q{index + 1}
      </span>
      <p className="mt-1 text-sm font-medium">{q.question}</p>
      {q.type === "multiple-choice" && q.options ? (
        <div className="mt-3 space-y-2">
          {q.options.map((opt, i) => (
            <label
              key={opt}
              className={`flex items-center gap-2 text-sm p-2 rounded-lg cursor-pointer ${
                value === i ? "bg-violet-500/10 border border-violet-500/30" : "glass"
              }`}
            >
              <input
                type="radio"
                name={q.id}
                checked={value === i}
                disabled={disabled}
                onChange={() => onChange(i)}
              />
              {opt}
            </label>
          ))}
        </div>
      ) : (
        <input
          className="auth-input w-full mt-3 px-3 py-2 rounded-xl text-sm bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
          placeholder="Type your answer…"
          value={String(value ?? "")}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

export function StudentQuizHub() {
  const { session } = useStudySession();
  const { user } = useAuth();
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [takeGenerated, setTakeGenerated] = useState(false);

  const teacherQuizzes = useMemo(() => {
    if (!session.isMentored || !session.teacherId) return [];
    return getQuizzesForMentoredStudent(session.teacherId, session.subjectId);
  }, [session.isMentored, session.teacherId, session.subjectId]);

  const activeQuiz = activeQuizId ? getTeacherQuizById(activeQuizId) : null;

  if (activeQuiz) {
    return <TakeTeacherQuiz quiz={activeQuiz} onDone={() => setActiveQuizId(null)} />;
  }

  return (
    <div className="space-y-8">
      <QuizGeneratorUI
        interactive
        onStartTake={() => setTakeGenerated(true)}
        takeModeActive={takeGenerated}
        onExitTake={() => setTakeGenerated(false)}
        studentId={user?.id}
      />

      <Card className="p-6">
        <CardHeader
          title="Teacher quizzes"
          subtitle={
            session.isMentored && session.teacherId
              ? `Quizzes from ${getTeacherName(session.teacherId)} for your mentored study`
              : "Enable teacher mentoring to access your instructor's quizzes"
          }
        />
        {!session.isMentored || !session.teacherId ? (
          <Alert variant="info">
            <span className="flex items-start gap-2">
              <Lock className="h-4 w-4 shrink-0 mt-0.5" />
              Teacher quizzes are only available when you study with teacher mentoring enabled and an
              assigned teacher on Study Setup.
            </span>
          </Alert>
        ) : teacherQuizzes.length === 0 ? (
          <p className="text-sm text-zinc-500">No quizzes posted by your teacher yet.</p>
        ) : (
          <ul className="space-y-3">
            {teacherQuizzes.map((q) => (
              <li
                key={q.id}
                className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl glass"
              >
                <div>
                  <p className="font-medium text-sm">{q.title}</p>
                  <p className="text-xs text-zinc-500">
                    {getSubjectName(q.subjectId)} · {q.topic} · {q.difficulty} ·{" "}
                    {q.questions.length} questions
                  </p>
                </div>
                <Button variant="accent" className="!py-2 !px-4 text-sm" onClick={() => setActiveQuizId(q.id)}>
                  <Sparkles className="h-4 w-4" />
                  Take quiz
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
