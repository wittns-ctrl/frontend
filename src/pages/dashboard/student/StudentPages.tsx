import { Link } from "react-router-dom";
import {
  BookOpen,
  Bot,
  ClipboardList,
  Compass,
  GraduationCap,
  HelpCircle,
  Library,
  LineChart,
  ListTodo,
  Plus,
  RefreshCw,
  Settings2,
  StickyNote,
  Target,
} from "lucide-react";
import { AIChatWindow } from "../../../components/ai/AIChatWindow";
import { ChatHistoryPanel } from "../../../components/student/ChatHistoryPanel";
import { CourseContentPanel } from "../../../components/student/CourseContentPanel";
import { HomeworkLessonPicker, type HomeworkContext } from "../../../components/student/HomeworkLessonPicker";
import { ProfilePhotoUpload } from "../../../components/student/ProfilePhotoUpload";
import { StudentQuizHub } from "../../../components/student/StudentQuizHub";
import { RecommendationCard } from "../../../components/ai/RecommendationCard";
import { DashboardPageHeader } from "../../../components/dashboard/DashboardPageHeader";
import { FileUploadZone, type UploadedFile } from "../../../components/student/FileUploadZone";
import {
  NotesExporter,
  SavedNoteCard,
} from "../../../components/student/NotesExporter";
import {
  StudySessionBanner,
  StudySetupForm,
} from "../../../components/student/StudySetupForm";
import { useNotifications } from "../../../context/NotificationContext";
import { useStudySession } from "../../../context/StudySessionContext";
import { useAuth } from "../../../context/AuthContext";
import { getDisplayName } from "../../../types/user";
import { getBooksForSubject } from "../../../data/curriculumContent";
import {
  getLessonById,
  getSubjectName,
  getTeacherName,
  LEARNING_MODES,
  getLessonsFiltered,
} from "../../../data/learningCatalog";
import { apiHomeworkHelp } from "../../../lib/api/content";
import { exportNote, type ExportFormat } from "../../../lib/exportNotes";
import {
  getQuizAttemptsForStudent,
  getTasksForMentoredStudent,
} from "../../../lib/teacherContentStore";
import {
  getStudentProfileExtras,
  updateStudentProfileExtras,
} from "../../../lib/studentProfileStore";
import { getStudentSchoolSummary } from "../../../lib/schoolMatching";
import {
  getNotificationsForUser,
  markRoleNotificationRead,
  markAllRoleNotificationsRead,
} from "../../../lib/roleNotificationStore";
import { getSuggestionsByStudent } from "../../../lib/mentorSuggestionsStore";
import { PromptInput } from "../../../components/ai/PromptInput";
import { Button } from "../../../components/shared/Button";
import { Card, CardHeader } from "../../../components/shared/Card";
import { SearchBar } from "../../../components/shared/SearchBar";
import { TextInput } from "../../../components/auth/FormField";
import { AuthSubmitButton } from "../../../components/auth/FormField";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { MentorSuggestionForm } from "../../../components/student/MentorSuggestionForm";
import { SchoolSelector } from "../../../components/shared/SchoolSelector";
import { Alert } from "../../../components/shared/Alert";

export function StudentHomePage() {
  const { user } = useAuth();
  const { session, lessonProgress, isConfigured } = useStudySession();
  const progress = session.lessonId ? (lessonProgress[session.lessonId] ?? 0) : 0;
  const schoolId = user ? getStudentProfileExtras(user.id).schoolId : null;
  const schoolSummary = getStudentSchoolSummary(schoolId, session.subjectId);

  const links = [
    { label: "Study Setup", path: "/student/study-setup", icon: Settings2 },
    { label: "AI Chat", path: "/student/chat", icon: Bot },
    { label: "Lessons", path: "/student/lessons", icon: BookOpen },
    { label: "Curriculum Books", path: "/student/books", icon: Library },
    { label: "Homework", path: "/student/homework", icon: HelpCircle },
    { label: "Teacher Tasks", path: "/student/tasks", icon: ListTodo },
    { label: "Notes", path: "/student/notes", icon: StickyNote },
    { label: "Quizzes", path: "/student/quizzes", icon: ClipboardList },
    { label: "Progress", path: "/student/progress", icon: LineChart },
    { label: "Recommendations", path: "/student/recommendations", icon: Target },
  ];

  return (
    <>
      <DashboardPageHeader
        title="Student Home Dashboard"
        subtitle="Configure what you learn, how you learn, and whether your teacher sees your progress."
      />
      <StudySessionBanner />
      <Card className="p-5 mb-6">
        <CardHeader
          title="Your school & mentoring match"
          subtitle="Students and teachers from the same school are matched for mentoring (school is optional)"
        />
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-zinc-500 text-xs uppercase tracking-wider">Your school</p>
            <p className="font-semibold text-violet-600 dark:text-violet-400 mt-1">
              {schoolSummary.schoolName}
            </p>
            {!schoolId && (
              <Link to="/student/profile" className="text-xs text-violet-600 dark:text-violet-400 hover:underline mt-1 inline-block">
                Set your school in Profile →
              </Link>
            )}
          </div>
          <div>
            <p className="text-zinc-500 text-xs uppercase tracking-wider">
              Teachers for {schoolSummary.subjectName}
            </p>
            {schoolSummary.teachersAtSchool.length === 0 ? (
              <p className="text-zinc-500 mt-1">No teachers listed for this subject yet.</p>
            ) : (
              <ul className="mt-1 space-y-1">
                {schoolSummary.teachersAtSchool.slice(0, 3).map((t) => (
                  <li key={t.id} className="text-sm">
                    {t.name}
                    <span className="text-zinc-400 text-xs"> · {t.schoolName}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {session.isMentored && session.teacherId && (
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-3">
            Currently mentored by {getTeacherName(session.teacherId)} in {getSubjectName(session.subjectId)}.
          </p>
        )}
      </Card>
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <MentorSuggestionForm compact />
      </div>
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <Card className="p-5">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">Current subject</p>
          <p className="mt-2 text-xl font-bold text-violet-600 dark:text-violet-400 purple-blur-text">
            {isConfigured ? getSubjectName(session.subjectId) : "Not set"}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">Lesson progress</p>
          <p className="mt-2 text-xl font-bold text-violet-600 dark:text-violet-400 purple-blur-text">
            {isConfigured ? `${progress}%` : "—"}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">Mentoring</p>
          <p className="mt-2 text-xl font-bold text-violet-600 dark:text-violet-400 purple-blur-text">
            {session.isMentored ? "Shared" : "Private"}
          </p>
        </Card>
      </div>
      {!isConfigured && (
        <div className="mb-8">
          <Link to="/student/study-setup">
            <Button variant="accent" className="w-full sm:w-auto">
              <Plus className="h-4 w-4" />
              Set up your first study session
            </Button>
          </Link>
        </div>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {links.map((l) => (
          <Link key={l.path} to={l.path}>
            <Card hover className="p-4">
              <l.icon className="h-5 w-5 text-violet-500 mb-2 purple-blur-text" />
              <p className="text-sm font-medium">{l.label}</p>
            </Card>
          </Link>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <RecommendationCard
          title="Configure study session"
          reason="Pick subject, level, mode, and mentoring before you start."
          actionTo="/student/study-setup"
          priority="high"
        />
        <RecommendationCard
          title="Export chat as notes"
          reason="Turn AI discussions into downloadable summaries."
          actionTo="/student/chat"
          priority="medium"
        />
      </div>
    </>
  );
}

export function StudentStudySetupPage() {
  return (
    <>
      <DashboardPageHeader
        title="Study session setup"
        subtitle="Choose your subject, level, learning mode, lesson, and whether a teacher mentors your progress."
      />
      <StudySetupForm />
    </>
  );
}

export function StudentChatPage() {
  return (
    <>
      <DashboardPageHeader
        title="AI Chat Assistant"
        subtitle="Course content follows your teacher's curriculum when mentored, or international standards when independent. Export chats as notes."
      />
      <StudySessionBanner />
      <div className="grid lg:grid-cols-4 gap-6">
        <div className="lg:col-span-2 h-[calc(100vh-16rem)] max-h-[680px]">
          <AIChatWindow />
        </div>
        <div className="space-y-4">
          <CourseContentPanel />
          <NotesExporter />
        </div>
        <div>
          <ChatHistoryPanel />
        </div>
      </div>
    </>
  );
}

export function StudentLessonsPage() {
  const { session, lessonProgress, setLessonProgress, updateSession } = useStudySession();
  const [query, setQuery] = useState("");
  const lessons = getLessonsFiltered(session.subjectId, session.gradeLevel).filter((l) =>
    l.title.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <>
      <DashboardPageHeader
        title="Lessons"
        subtitle="Select a lesson to study. When mentored, your teacher sees progress on their dashboard."
      />
      <StudySessionBanner />
      <SearchBar
        placeholder="Search lessons…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="mb-6 max-w-md"
      />
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {lessons.map((l) => {
          const progress = lessonProgress[l.id] ?? 0;
          const isActive = session.lessonId === l.id;
          return (
            <Card
              key={l.id}
              hover
              className={`p-5 ${isActive ? "border-violet-500/40 purple-blur-badge" : ""}`}
              onClick={() =>
                updateSession({
                  lessonId: l.id,
                  subjectId: l.subjectId,
                  gradeLevel: l.gradeLevel,
                  teacherId: session.isMentored ? l.teacherId : null,
                })
              }
            >
              <CardHeader
                title={l.title}
                subtitle={`${getSubjectName(l.subjectId)} · ${l.gradeLevel}`}
              />
              <p className="text-xs text-violet-600 dark:text-violet-400 mb-3">
                Teacher: {getTeacherName(l.teacherId)}
              </p>
              <div className="h-2 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden mb-2">
                <div
                  className="h-full bg-violet-500 purple-blur-dot rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-zinc-500">{progress}% complete</span>
                <Button
                  variant="ghost"
                  className="!py-1 !px-2 text-xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLessonProgress(l.id, Math.min(100, progress + 10));
                  }}
                >
                  +10%
                </Button>
              </div>
              {isActive && session.isMentored && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2">
                  Progress visible to {getTeacherName(l.teacherId)}
                </p>
              )}
              {isActive && !session.isMentored && (
                <p className="text-xs text-zinc-500 mt-2">Private study — not shared with teacher</p>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}

export function StudentNotesPage() {
  const { savedNotes, deleteNote, session } = useStudySession();

  return (
    <>
      <DashboardPageHeader
        title="Smart Notes"
        subtitle="When mentored, notes align with your teacher's posted curriculum. Download as PDF, Word, or Excel."
      />
      <StudySessionBanner />
      <div className="mb-6">
        <Link to="/student/chat">
          <Button variant="accent">
            Generate notes from AI chat
          </Button>
        </Link>
      </div>
      {savedNotes.length === 0 ? (
        <Alert variant="info">
          No saved notes yet. Chat with the AI assistant and use &ldquo;Transform discussion into
          notes&rdquo; to create and export summaries.
        </Alert>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {savedNotes.map((note) => (
            <SavedNoteCard
              key={note.id}
              note={note}
              onExport={async (format: ExportFormat) =>
                exportNote(
                  {
                    title: note.title,
                    subject: note.subject,
                    level: note.level,
                    mode: note.mode,
                    content: note.content,
                    createdAt: note.createdAt,
                  },
                  format,
                )
              }
              onDelete={() => deleteNote(note.id)}
            />
          ))}
        </div>
      )}
      {!savedNotes.length && session.lessonId && (
        <p className="text-sm text-zinc-500 mt-4">
          Current lesson: {getLessonById(session.lessonId)?.title}
        </p>
      )}
    </>
  );
}

export function StudentHomeworkPage() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [hint, setHint] = useState("");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const { session } = useStudySession();
  const [hwContext, setHwContext] = useState<HomeworkContext>({
    subjectId: session.subjectId,
    gradeLevel: session.gradeLevel,
    lessonId: session.lessonId || "",
  });

  useEffect(() => {
    if (!hwContext.lessonId && session.lessonId) {
      setHwContext({
        subjectId: session.subjectId,
        gradeLevel: session.gradeLevel,
        lessonId: session.lessonId,
      });
    }
  }, [session.subjectId, session.gradeLevel, session.lessonId, hwContext.lessonId]);

  const handleHelp = async (msg: string) => {
    setQuestion(msg);
    setLoading(true);
    const fileContext = files.length
      ? `\n\nUploaded files:\n${files.map((f) => `- ${f.name}:\n${f.contentPreview.slice(0, 500)}`).join("\n")}`
      : "";
    const lesson = hwContext.lessonId ? getLessonById(hwContext.lessonId) : undefined;
    try {
      const { reply } = await apiHomeworkHelp({
        prompt: `${msg}${fileContext}`,
        subjectId: hwContext.subjectId,
        gradeLevel: hwContext.gradeLevel,
        lessonId: hwContext.lessonId || undefined,
        isMentored: session.isMentored,
        teacherId: session.teacherId ?? undefined,
      });
      const lessonLine = lesson ? `\n\nLesson: **${lesson.title}**` : "";
      setHint(`${reply}${lessonLine}`);
    } catch {
      setHint("Could not reach the AI server. Start the backend and set your Gemini API key.");
    }
    setLoading(false);
  };

  return (
    <>
      <DashboardPageHeader
        title="Homework Help"
        subtitle="Pick any lesson, upload files, and chat with guided AI hints — independent of study setup."
      />
      <HomeworkLessonPicker value={hwContext} onChange={setHwContext} />
      <Card className="p-6 space-y-6">
        <FileUploadZone files={files} onFilesChange={setFiles} />
        <div>
          <CardHeader
            title="Ask the homework assistant"
            subtitle="Same AI engine as your chat — tailored to the lesson you selected above."
          />
          <PromptInput
            onSend={handleHelp}
            disabled={loading}
            placeholder="Describe your homework question or reference an uploaded file…"
          />
        </div>
        {hint && (
          <Alert variant="info">
            {question && (
              <p className="font-medium mb-2 text-violet-700 dark:text-violet-300">
                Question: {question}
              </p>
            )}
            <pre className="whitespace-pre-wrap font-sans text-sm">{hint.replace(/\*\*/g, "")}</pre>
          </Alert>
        )}
      </Card>
    </>
  );
}

export function StudentQuizzesPage() {
  const { user } = useAuth();
  const attempts = user ? getQuizAttemptsForStudent(user.id) : [];

  return (
    <>
      <DashboardPageHeader
        title="Quizzes"
        subtitle="Generate AI quizzes, take them on this platform, and access your teacher's quizzes when mentored."
      />
      <StudySessionBanner />
      {attempts.length > 0 && (
        <Card className="p-4 mb-6">
          <CardHeader title="Recent attempts" />
          <ul className="space-y-2 text-sm">
            {attempts.slice(0, 5).map((a) => (
              <li key={a.id} className="flex justify-between gap-4">
                <span>{a.quizTitle}</span>
                <span className="text-violet-600 dark:text-violet-400 font-medium">
                  {a.score}/{a.total} · {new Date(a.submittedAt).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <StudentQuizHub />
    </>
  );
}

export function StudentBooksPage() {
  const { session } = useStudySession();
  const [subjectFilter, setSubjectFilter] = useState(session.subjectId);
  const books = getBooksForSubject(subjectFilter, session.gradeLevel);

  return (
    <>
      <DashboardPageHeader
        title="Curriculum Books"
        subtitle="Textbooks and reference materials for your subjects."
      />
      <StudySessionBanner />
      <div className="mb-6 max-w-xs">
        <label className="block text-sm font-medium mb-1.5">Filter by subject</label>
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="auth-input themed-select w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
        >
          {["math", "physics", "biology", "chemistry", "english", "cs", "history"].map((id) => (
            <option key={id} value={id}>
              {getSubjectName(id)}
            </option>
          ))}
        </select>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {books.map((b) => (
          <Card key={b.id} className="p-5">
            <CardHeader title={b.title} subtitle={`by ${b.author}`} />
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">{b.summary}</p>
            <p className="text-xs font-medium text-violet-600 dark:text-violet-400 mb-2">Chapters</p>
            <ul className="text-xs text-zinc-500 space-y-1">
              {b.chapters.map((c) => (
                <li key={c}>• {c}</li>
              ))}
            </ul>
          </Card>
        ))}
        {books.length === 0 && (
          <Alert variant="info">No books listed for this subject at your grade level.</Alert>
        )}
      </div>
    </>
  );
}

export function StudentTasksPage() {
  const { session } = useStudySession();
  const tasks = useMemo(() => {
    if (!session.isMentored || !session.teacherId) return [];
    return getTasksForMentoredStudent(session.teacherId, session.subjectId);
  }, [session.isMentored, session.teacherId, session.subjectId]);

  return (
    <>
      <DashboardPageHeader
        title="Teacher Tasks"
        subtitle="View previous and current assignments posted by your mentoring teacher."
      />
      <StudySessionBanner />
      {!session.isMentored || !session.teacherId ? (
        <Alert variant="info">
          Enable teacher mentoring on Study Setup to see tasks from your assigned teacher.
        </Alert>
      ) : tasks.length === 0 ? (
        <Alert variant="info">No tasks posted yet.</Alert>
      ) : (
        <div className="space-y-3">
          {tasks.map((t) => {
            const lesson = t.lessonId ? getLessonById(t.lessonId) : null;
            const overdue = new Date(t.dueDate) < new Date();
            return (
              <Card key={t.id} className="p-5">
                <div className="flex flex-wrap justify-between gap-2 mb-2">
                  <p className="font-medium">{t.title}</p>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      overdue ? "bg-red-500/10 text-red-600" : "bg-emerald-500/10 text-emerald-600"
                    }`}
                  >
                    Due {t.dueDate}
                  </span>
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{t.description}</p>
                <p className="text-xs text-zinc-500 mt-2">
                  {getSubjectName(t.subjectId)}
                  {lesson ? ` · ${lesson.title}` : ""} · Posted{" "}
                  {new Date(t.postedAt).toLocaleDateString()}
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}

export function StudentProgressPage() {
  const { session, lessonProgress, isConfigured } = useStudySession();
  const lesson = getLessonById(session.lessonId);
  const progress = session.lessonId ? (lessonProgress[session.lessonId] ?? 0) : 0;

  const allProgress = Object.entries(lessonProgress).map(([id, p]) => {
    const l = getLessonById(id);
    return l ? { ...l, progress: p } : null;
  }).filter(Boolean) as Array<{ id: string; title: string; subjectId: string; progress: number }>;

  return (
    <>
      <DashboardPageHeader
        title="Progress Tracking"
        subtitle={
          session.isMentored
            ? "Your mentored lesson progress is visible to your teacher."
            : "You are studying privately — progress is not shared with teachers."
        }
      />
      <StudySessionBanner />
      {isConfigured && lesson && (
        <Card className="p-6 mb-6">
          <CardHeader title={lesson.title} subtitle={`${getSubjectName(lesson.subjectId)} · ${session.gradeLevel}`} />
          <div className="h-3 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden mb-2">
            <div className="h-full bg-violet-500 purple-blur-dot rounded-full" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {progress}% complete
            {session.isMentored && session.teacherId && (
              <> · Shared with {getTeacherName(session.teacherId)}</>
            )}
          </p>
        </Card>
      )}
      <div className="space-y-3">
        {allProgress.map((t) => (
          <Card key={t.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium">{t.title}</p>
              <p className="text-xs text-zinc-500">{getSubjectName(t.subjectId)}</p>
            </div>
            <span className="text-sm font-medium text-violet-600 dark:text-violet-400">{t.progress}%</span>
          </Card>
        ))}
        {allProgress.length === 0 && (
          <Alert variant="info">Complete lessons to see your progress history here.</Alert>
        )}
      </div>
    </>
  );
}

export function StudentRecommendationsPage() {
  return (
    <>
      <DashboardPageHeader title="Recommendations" subtitle="Personalized study plans based on performance." />
      <StudySessionBanner />
      <div className="grid md:grid-cols-2 gap-4">
        <RecommendationCard title="Set up mentoring" reason="Let your teacher track progress on assigned lessons." actionTo="/student/study-setup" priority="high" />
        <RecommendationCard title="Practice Mechanics" reason="Low quiz scores in Physics." actionTo="/student/quizzes" priority="high" />
        <RecommendationCard title="Export chat notes" reason="Save AI discussions as revision material." actionTo="/student/chat" priority="medium" />
      </div>
    </>
  );
}

export function StudentModesPage() {
  const { session, updateSession } = useStudySession();
  const icons = { exam: GraduationCap, exploration: Compass, revision: RefreshCw };

  return (
    <>
      <DashboardPageHeader
        title="Learning Modes"
        subtitle="Switch between exam prep, exploration, and revision. Configure mentoring on the study setup page."
      />
      <StudySessionBanner />
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        {LEARNING_MODES.map((m) => {
          const Icon = icons[m.id];
          const active = session.mode === m.id;
          return (
            <Card
              key={m.id}
              hover
              className={`p-6 ${active ? "border-violet-500/40 purple-blur-badge" : ""}`}
              onClick={() => updateSession({ mode: m.id })}
            >
              <Icon className="h-8 w-8 text-violet-500 mb-4 purple-blur-text" />
              <h3 className="font-semibold">{m.title}</h3>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{m.description}</p>
              {active && (
                <span className="mt-4 inline-block text-xs font-medium text-violet-600 dark:text-violet-400">
                  Active mode
                </span>
              )}
            </Card>
          );
        })}
      </div>
      <StudySetupForm compact />
    </>
  );
}

export function StudentNotificationsPage() {
  const { user } = useAuth();
  const { notifications, markRead, markAllRead } = useNotifications();
  const roleNotes = user ? getNotificationsForUser(user.id, "student") : [];
  const allNotes = [
    ...roleNotes.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      read: n.read,
      source: n.source,
      onRead: () => markRoleNotificationRead(n.id),
    })),
    ...notifications.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      read: n.read,
      source: "system" as const,
      onRead: () => markRead(n.id),
    })),
  ];

  const markAll = () => {
    markAllRead();
    if (user) markAllRoleNotificationsRead(user.id, "student");
  };

  return (
    <>
      <DashboardPageHeader title="Notifications" subtitle="Alerts from teachers, admin, and the system." actions={
        <button type="button" onClick={markAll} className="text-sm text-violet-600 dark:text-violet-400 hover:underline">Mark all read</button>
      } />
      <div className="space-y-3">
        {allNotes.length === 0 && (
          <Alert variant="info">No notifications yet.</Alert>
        )}
        {allNotes.map((n) => (
          <Card key={n.id} className={`p-4 ${!n.read ? "border-violet-500/30 purple-blur-badge" : ""}`} onClick={n.onRead}>
            <div className="flex justify-between gap-2">
              <p className="font-medium text-sm">{n.title}</p>
              <span className="text-[10px] uppercase text-zinc-400">{n.source}</span>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">{n.message}</p>
          </Card>
        ))}
      </div>
    </>
  );
}

export function StudentSuggestionsPage() {
  const { user } = useAuth();
  const past = user ? getSuggestionsByStudent(user.id) : [];

  return (
    <>
      <DashboardPageHeader
        title="Suggestions to mentor"
        subtitle="Share feedback with your teacher when you are studying with mentoring enabled."
      />
      <StudySessionBanner />
      <MentorSuggestionForm />
      {past.length > 0 && (
        <Card className="p-6 mt-6">
          <CardHeader title="Your previous suggestions" />
          <ul className="space-y-3 text-sm">
            {past.map((s) => (
              <li key={s.id} className="p-3 rounded-xl glass">
                <p className="font-medium">{s.subjectName} → {s.teacherName}</p>
                <p className="text-zinc-600 dark:text-zinc-400 mt-1">{s.message}</p>
                <p className="text-xs text-zinc-500 mt-1">{new Date(s.createdAt).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

export function StudentProfilePage() {
  const { user } = useAuth();
  const { session } = useStudySession();
  const [saved, setSaved] = useState(false);
  const [extras, setExtras] = useState(() =>
    user ? getStudentProfileExtras(user.id) : { photoDataUrl: null, isActive: true, lastActiveAt: "", schoolId: null },
  );

  useEffect(() => {
    if (user) setExtras(getStudentProfileExtras(user.id));
  }, [user]);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (user) updateStudentProfileExtras(user.id, extras);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      <DashboardPageHeader title="Profile Settings" subtitle="Update your account and learning preferences." />
      {saved && <Alert variant="success">Profile updated successfully.</Alert>}
      <Card className="p-6 mb-6">
        {user && (
          <>
            <ProfilePhotoUpload
              extras={extras}
              displayName={getDisplayName(user)}
              onPhotoChange={(photoDataUrl) => {
                const next = { ...extras, photoDataUrl };
                setExtras(next);
                updateStudentProfileExtras(user.id, { photoDataUrl });
              }}
              onActiveChange={(isActive) => {
                const next = { ...extras, isActive };
                setExtras(next);
                updateStudentProfileExtras(user.id, { isActive });
              }}
            />
            <div className="mt-6 max-w-md">
              <SchoolSelector
                value={extras.schoolId}
                onChange={(schoolId) => {
                  const next = { ...extras, schoolId };
                  setExtras(next);
                  updateStudentProfileExtras(user.id, { schoolId });
                }}
              />
            </div>
          </>
        )}
      </Card>
      <Card className="p-6 mt-4 mb-6">
        <CardHeader title="Current study preferences" />
        <ul className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
          <li>Subject: {getSubjectName(session.subjectId)}</li>
          <li>Level: {session.gradeLevel}</li>
          <li>Mode: {LEARNING_MODES.find((m) => m.id === session.mode)?.title}</li>
          <li>Mentoring: {session.isMentored ? "Enabled (progress shared)" : "Disabled (private study)"}</li>
        </ul>
        <Link to="/student/study-setup" className="inline-block mt-4 text-sm text-violet-600 dark:text-violet-400 hover:underline">
          Change study setup →
        </Link>
      </Card>
      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-4 max-w-md">
          <TextInput id="profile-first" label="First name" defaultValue={user?.firstName} name="firstName" />
          <TextInput id="profile-last" label="Last name" defaultValue={user?.lastName} name="lastName" />
          <TextInput id="profile-email" label="Email" type="email" defaultValue={user?.email} name="email" disabled />
          <AuthSubmitButton loading={false}>Save profile</AuthSubmitButton>
        </form>
      </Card>
    </>
  );
}
