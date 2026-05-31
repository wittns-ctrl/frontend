import { Download, FileOutput, Sparkles } from "lucide-react";
import { useState } from "react";
import { useChat } from "../../context/ChatContext";
import { useStudySession } from "../../context/StudySessionContext";
import {
  exportNote,
  summarizeDiscussion,
  type ExportFormat,
} from "../../lib/exportNotes";
import { getTopicById } from "../../data/curriculumContent";
import { getLessonById, getSubjectName, LEARNING_MODES } from "../../data/learningCatalog";
import { getCurriculumForStudent } from "../../lib/teacherContentStore";
import { Button } from "../shared/Button";
import { Card, CardHeader } from "../shared/Card";
import { Alert } from "../shared/Alert";

const FORMATS: { id: ExportFormat; label: string }[] = [
  { id: "pdf", label: "PDF (.pdf)" },
  { id: "docx", label: "Word (.docx)" },
  { id: "xlsx", label: "Excel (.xlsx)" },
];

export function NotesExporter() {
  const { messages } = useChat();
  const { courseContentSummary } = useChat();
  const { session, saveNote, savedNotes } = useStudySession();
  const [summary, setSummary] = useState("");
  const [generating, setGenerating] = useState(false);
  const [saved, setSaved] = useState(false);

  const modeLabel = LEARNING_MODES.find((m) => m.id === session.mode)?.title ?? session.mode;
  const hasDiscussion = messages.filter((m) => m.role === "user").length > 0;

  const handleGenerate = async () => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 600));
    const lesson = getLessonById(session.lessonId);
    const topic = session.topicId ? getTopicById(session.topicId) : undefined;
    const sourceLabel = session.isMentored
      ? "Teacher curriculum (mentored)"
      : "International standards (independent)";
    let curriculumNote = "";
    if (session.isMentored && session.teacherId) {
      const posts = getCurriculumForStudent(session.teacherId, session.subjectId, session.lessonId);
      curriculumNote = posts
        .slice(0, 2)
        .map((p) => `**${p.title}:** ${p.content.slice(0, 300)}`)
        .join("\n\n");
    } else {
      curriculumNote = courseContentSummary.slice(0, 600);
    }
    const text = summarizeDiscussion(messages, {
      subject: getSubjectName(session.subjectId),
      level: session.gradeLevel,
      mode: modeLabel,
      lesson: topic?.title ?? lesson?.title,
      curriculumNote,
      sourceLabel,
    });
    setSummary(text);
    setGenerating(false);
    setSaved(false);
  };

  const handleSaveToNotes = () => {
    if (!summary) return;
    saveNote({
      title: `Chat summary — ${getSubjectName(session.subjectId)}`,
      subject: getSubjectName(session.subjectId),
      level: session.gradeLevel,
      mode: modeLabel,
      content: summary,
    });
    setSaved(true);
  };

  const handleExport = async (format: ExportFormat) => {
    const content = summary || summarizeDiscussion(messages, {
      subject: getSubjectName(session.subjectId),
      level: session.gradeLevel,
      mode: modeLabel,
    });
    await exportNote(
      {
        title: `Study Notes — ${getSubjectName(session.subjectId)}`,
        subject: getSubjectName(session.subjectId),
        level: session.gradeLevel,
        mode: modeLabel,
        content,
        createdAt: new Date().toISOString(),
      },
      format,
    );
  };

  return (
    <Card className="p-6">
      <CardHeader
        title="Transform discussion into notes"
        subtitle="Generate a structured summary from your AI chat and export as PDF, Word, or Excel."
      />

      {!hasDiscussion ? (
        <Alert variant="info">Start a conversation in the chat to generate exportable notes.</Alert>
      ) : (
        <>
          <Button
            variant="accent"
            onClick={handleGenerate}
            loading={generating}
            className="mb-4"
          >
            <Sparkles className="h-4 w-4" />
            Generate summary from chat
          </Button>

          {summary && (
            <div className="mb-4">
              <pre className="p-4 rounded-xl bg-zinc-100/80 dark:bg-white/[0.04] text-sm whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto border border-zinc-200/60 dark:border-white/10">
                {summary}
              </pre>
              <div className="flex flex-wrap gap-2 mt-4">
                <Button variant="secondary" onClick={handleSaveToNotes} className="!py-2 !px-4 text-sm">
                  <FileOutput className="h-4 w-4" />
                  Save to Smart Notes
                </Button>
                {saved && (
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 self-center">
                    Saved to your notes library
                  </span>
                )}
              </div>
            </div>
          )}

          <p className="text-sm font-medium mb-2 flex items-center gap-2">
            <Download className="h-4 w-4 text-violet-500" />
            Export format
          </p>
          <div className="flex flex-wrap gap-2">
            {FORMATS.map((f) => (
              <Button
                key={f.id}
                variant="secondary"
                onClick={() => handleExport(f.id)}
                className="!py-2 !px-3 text-xs"
                disabled={!hasDiscussion}
              >
                {f.label}
              </Button>
            ))}
          </div>
        </>
      )}

      {savedNotes.length > 0 && (
        <p className="text-xs text-zinc-500 mt-4">
          {savedNotes.length} note{savedNotes.length !== 1 ? "s" : ""} in your library — view on
          Smart Notes page.
        </p>
      )}
    </Card>
  );
}

export function SavedNoteCard({
  note,
  onExport,
  onDelete,
}: {
  note: {
    id: string;
    title: string;
    subject: string;
    level: string;
    mode: string;
    content: string;
    createdAt: string;
  };
  onExport: (format: ExportFormat) => void | Promise<void>;
  onDelete: () => void;
}) {
  return (
    <Card className="p-5">
      <CardHeader title={note.title} subtitle={`${note.subject} · ${note.level} · ${note.mode}`} />
      <pre className="text-sm text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
        {note.content}
      </pre>
      <div className="flex flex-wrap gap-2 mt-4">
        {FORMATS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onExport(f.id)}
            className="text-xs px-3 py-1.5 rounded-lg glass glass-hover text-violet-600 dark:text-violet-400"
          >
            {f.label}
          </button>
        ))}
        <button
          type="button"
          onClick={onDelete}
          className="text-xs px-3 py-1.5 rounded-lg text-red-500 hover:underline ml-auto"
        >
          Delete
        </button>
      </div>
    </Card>
  );
}
