import { Link } from "react-router-dom";
import { Bot, MessageSquare, Sparkles } from "lucide-react";
import { useState } from "react";
import { useStudySession } from "../../context/StudySessionContext";
import { getLessonById } from "../../data/learningCatalog";
import { apiStudySetupHelp } from "../../lib/api/catalog";
import { Button } from "../shared/Button";
import { Card, CardHeader } from "../shared/Card";

type SetupMessage = { role: "user" | "assistant"; content: string };

export function StudySetupAssistant() {
  const { session, updateSession } = useStudySession();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<SetupMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I can help you browse K-12 lessons and pick the best course for your study session. Try asking: *What lesson fits Grade 9 math exam prep?* or *Compare biology lessons for my level.*",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    const nextHistory = [...messages, { role: "user" as const, content: userMsg }];
    setMessages(nextHistory);
    setLoading(true);
    try {
      const result = await apiStudySetupHelp({
        message: userMsg,
        subjectId: session.subjectId,
        gradeLevel: session.gradeLevel,
        mode: session.mode,
        lessonId: session.lessonId || undefined,
        isMentored: session.isMentored,
        history: messages.filter((m) => m.role === "user" || m.role === "assistant"),
      });
      setMessages((prev) => [...prev, { role: "assistant", content: result.reply }]);
      if (result.suggestedSubjectId) {
        updateSession({ subjectId: result.suggestedSubjectId, lessonId: "", topicId: "" });
      }
      if (result.suggestedLessonId) {
        const lesson = getLessonById(result.suggestedLessonId);
        updateSession({
          lessonId: result.suggestedLessonId,
          subjectId: lesson?.subjectId ?? session.subjectId,
          gradeLevel: lesson?.gradeLevel ?? session.gradeLevel,
          teacherId: session.isMentored && lesson ? lesson.teacherId : session.teacherId,
        });
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Could not reach the AI server. Check that the backend is running and Gemini is configured.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 mb-6 border-violet-500/20">
      <CardHeader
        title="AI study setup assistant"
        subtitle="Ask me to recommend lessons and courses while you configure your session."
      />
      <div className="max-h-56 overflow-y-auto space-y-3 mb-4 p-3 rounded-xl bg-zinc-100/50 dark:bg-white/[0.03]">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`text-sm p-3 rounded-lg ${
              m.role === "user"
                ? "bg-violet-500/15 ml-8"
                : "bg-white/80 dark:bg-white/5 mr-8"
            }`}
          >
            <p className="whitespace-pre-wrap">{m.content.replace(/\*\*/g, "")}</p>
          </div>
        ))}
        {loading && (
          <p className="text-xs text-zinc-500 animate-pulse">Assistant is thinking…</p>
        )}
      </div>
      <div className="flex gap-2 mb-4">
        <input
          className="flex-1 auth-input px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-sm"
          placeholder="e.g. Which physics lesson is best for Grade 11 exam mode?"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
        />
        <Button onClick={send} disabled={loading || !input.trim()} className="!px-4">
          <Sparkles className="h-4 w-4" />
          Ask
        </Button>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link
          to="/student/chat"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 transition-colors"
        >
          <MessageSquare className="h-4 w-4" />
          Open full AI assistant
        </Link>
        <p className="text-xs text-zinc-500 self-center flex items-center gap-1">
          <Bot className="h-3.5 w-3.5" />
          Suggestions can auto-select lessons in the form above.
        </p>
      </div>
    </Card>
  );
}
