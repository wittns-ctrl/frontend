import { FormEvent, useEffect, useMemo, useState } from "react";
import { Building2, MessageSquare, RefreshCw, Sparkles } from "lucide-react";
import { Alert } from "../../../components/shared/Alert";
import { Card, CardHeader } from "../../../components/shared/Card";
import { SearchBar } from "../../../components/shared/SearchBar";
import { DashboardPageHeader } from "../../../components/dashboard/DashboardPageHeader";
import { QuizGeneratorUI } from "../../../components/ai/QuizGeneratorUI";
import { QuizFileUpload } from "../../../components/teacher/QuizFileUpload";
import { SchoolSelector } from "../../../components/shared/SchoolSelector";
import { useAuth } from "../../../context/AuthContext";
import { useNotifications } from "../../../context/NotificationContext";
import { TextInput } from "../../../components/auth/FormField";
import { AuthSubmitButton } from "../../../components/auth/FormField";
import { getMentoredProgressForTeacher } from "../../../lib/mentoredProgress";
import { apiTeacherPerformanceAnalysis } from "../../../lib/api/catalog";
import { Button } from "../../../components/shared/Button";
import {
  addCurriculumPost,
  addTeacherQuiz,
  addTeacherTask,
  getCurriculumPosts,
  getTeacherQuizzes,
  getTeacherTasks,
  type QuizQuestion,
} from "../../../lib/teacherContentStore";
import {
  getTeacherProfileExtras,
  getTeacherLessonOptions,
  updateTeacherProfileExtras,
} from "../../../lib/teacherProfileStore";
import { getSchoolById, getClassesForSchool } from "../../../data/schools";
import { LESSONS, SUBJECTS, TEACHERS, LEARNING_MODES, getSubjectName } from "../../../data/learningCatalog";
import {
  groupMentoredBySubject,
  tierLabel,
  classifyProgress,
} from "../../../lib/performanceAnalytics";
import {
  getNotificationsForUser,
  markRoleNotificationRead,
} from "../../../lib/roleNotificationStore";
import {
  getSuggestionsForTeacher,
  markSuggestionRead,
} from "../../../lib/mentorSuggestionsStore";

export function TeacherHomePage() {
  const { user, teacherId: authTeacherId } = useAuth();
  const teacherId = authTeacherId ?? user?.id ?? "teacher-1";
  const profile = getTeacherProfileExtras(teacherId);
  const school = getSchoolById(profile.schoolId);
  const mentored = getMentoredProgressForTeacher(teacherId);
  const atRisk = mentored.filter((s) => s.progress < 50).length;
  const suggestions = getSuggestionsForTeacher(teacherId).filter((s) => !s.read);
  const subjectGroups = groupMentoredBySubject(mentored);

  return (
    <>
      <DashboardPageHeader title="Teacher Dashboard Home" subtitle="Overview of mentored student activity on your lessons." />
      <Alert variant="info">
        Only students who chose <strong>teacher mentoring</strong> on a lesson you teach appear here.
        Independent learners stay private.
      </Alert>
      <Card className="p-5 mt-6 mb-6">
        <CardHeader title="Your teaching profile" subtitle="School matching helps students from the same school find you" />
        <div className="grid sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-zinc-500 uppercase">School</p>
            <p className="font-semibold text-violet-600 dark:text-violet-400 mt-1 flex items-center gap-1">
              <Building2 className="h-4 w-4" />
              {school?.name ?? "Not set (optional)"}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 uppercase">Classes</p>
            <p className="mt-1">{profile.classIds.length || "—"} selected</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 uppercase">Lessons you teach</p>
            <p className="mt-1">{profile.lessonIds.length} lessons</p>
          </div>
        </div>
        <p className="text-xs text-zinc-500 mt-3">
          Update school, classes, and lessons in Profile Settings.
        </p>
      </Card>
      {suggestions.length > 0 && (
        <Card className="p-5 mb-6 border-violet-500/30">
          <CardHeader title="New student suggestions" subtitle="Feedback from mentored learners" />
          <ul className="space-y-2 text-sm">
            {suggestions.slice(0, 3).map((s) => (
              <li key={s.id} className="p-3 rounded-xl glass">
                <p className="font-medium">{s.studentName} · {s.subjectName}</p>
                <p className="text-zinc-600 dark:text-zinc-400 mt-1">{s.message}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {subjectGroups.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {subjectGroups.map((g) => (
            <Card key={g.subjectId} className="p-4">
              <p className="text-xs text-zinc-500">{g.subjectName}</p>
              <p className="text-lg font-bold text-violet-600 dark:text-violet-400 mt-1">{g.averageProgress}% avg</p>
              <p className="text-xs text-zinc-500 mt-2">
                {g.high.length} high · {g.intermediate.length} intermediate · {g.struggling.length} struggling
              </p>
            </Card>
          ))}
        </div>
      )}
      <div className="grid sm:grid-cols-3 gap-4 mb-8 mt-6">
        <Card className="p-5">
          <p className="text-xs text-zinc-500">Mentored students</p>
          <p className="text-3xl font-bold text-violet-600 dark:text-violet-400 purple-blur-text mt-2">{mentored.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-zinc-500">Need attention (&lt;50%)</p>
          <p className="text-3xl font-bold text-violet-600 dark:text-violet-400 purple-blur-text mt-2">{atRisk}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-zinc-500">Active lessons</p>
          <p className="text-3xl font-bold text-violet-600 dark:text-violet-400 purple-blur-text mt-2">
            {new Set(mentored.map((m) => m.lessonId)).size}
          </p>
        </Card>
      </div>
      <Card className="p-6">
        <CardHeader title="Recent mentored activity" subtitle="Students who shared progress with you" />
        {mentored.length === 0 ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No mentored students yet. Students must enable mentoring and select one of your lessons.
          </p>
        ) : (
          <ul className="space-y-2 text-sm">
            {mentored.slice(0, 5).map((s) => (
              <li key={`${s.studentId}-${s.lessonId}`} className="flex justify-between gap-4 p-3 rounded-xl glass">
                <span>{s.studentName} — {s.lessonTitle}</span>
                <span className="text-violet-600 dark:text-violet-400 font-medium">{s.progress}%</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

export function TeacherAnalyticsPage() {
  const { user, teacherId: authTeacherId } = useAuth();
  const teacherId = authTeacherId ?? user?.id ?? "teacher-1";
  const mentored = useMemo(() => getMentoredProgressForTeacher(teacherId), [teacherId]);
  const [filter, setFilter] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const subjectGroups = useMemo(() => groupMentoredBySubject(mentored), [mentored]);

  const filtered = mentored.filter(
    (s) =>
      (subjectFilter === "all" || s.subjectId === subjectFilter) &&
      (s.studentName.toLowerCase().includes(filter.toLowerCase()) ||
        s.lessonTitle.toLowerCase().includes(filter.toLowerCase())),
  );

  return (
    <>
      <DashboardPageHeader
        title="Student Analytics"
        subtitle="Performance of mentored students by subject — high, intermediate, and struggling tiers."
      />
      <Alert variant="info" >
        Students studying independently without mentoring do not appear in this view.
      </Alert>

      {subjectGroups.map((group) => (
        <Card key={group.subjectId} className="p-6 my-6">
          <CardHeader
            title={`${group.subjectName} — overall performance`}
            subtitle={`Average progress: ${group.averageProgress}% across ${group.high.length + group.intermediate.length + group.struggling.length} records`}
          />
          <div className="grid md:grid-cols-3 gap-4">
            {(["high", "intermediate", "struggling"] as const).map((tier) => {
              const list =
                tier === "high" ? group.high : tier === "intermediate" ? group.intermediate : group.struggling;
              const unique = Array.from(new Map(list.map((r) => [r.studentId, r])).values());
              return (
                <div key={tier} className="p-4 rounded-xl glass">
                  <p className="text-sm font-semibold">{tierLabel(tier)}</p>
                  <p className="text-2xl font-bold text-violet-600 dark:text-violet-400 mt-1">{unique.length}</p>
                  <ul className="mt-3 space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                    {unique.slice(0, 5).map((s) => (
                      <li key={s.studentId}>{s.studentName} — {s.progress}%</li>
                    ))}
                    {unique.length === 0 && <li>No students in this tier</li>}
                  </ul>
                </div>
              );
            })}
          </div>
        </Card>
      ))}

      <div className="flex flex-wrap gap-4 my-6">
        <SearchBar placeholder="Search students or lessons…" value={filter} onChange={(e) => setFilter(e.target.value)} className="max-w-md flex-1" />
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="auth-input px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-sm themed-select"
        >
          <option value="all">All subjects</option>
          {SUBJECTS.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>
      {filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-zinc-600 dark:text-zinc-400">
            No mentored student progress to display yet.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((s) => {
            const status =
              classifyProgress(s.progress) === "high"
                ? "High performer"
                : classifyProgress(s.progress) === "intermediate"
                  ? "Intermediate"
                  : "Struggling";
            const modeLabel = LEARNING_MODES.find((m) => m.id === s.mode)?.title ?? s.mode;
            return (
              <Card key={`${s.studentId}-${s.lessonId}`} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <p className="font-medium">{s.studentName}</p>
                    <p className="text-xs text-zinc-500">{s.lessonTitle} · {s.subjectName} · {s.gradeLevel}</p>
                    <p className="text-xs text-violet-600 dark:text-violet-400 mt-1">{modeLabel} mode · {status}</p>
                  </div>
                  <span className="text-lg font-bold text-violet-600 dark:text-violet-400">{s.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
                  <div className="h-full bg-violet-500 purple-blur-dot rounded-full" style={{ width: `${s.progress}%` }} />
                </div>
                <p className="text-xs text-zinc-500 mt-2">
                  {s.completedUnits}/{s.totalUnits} units · Last active {new Date(s.lastActive).toLocaleDateString()}
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}

export function TeacherQuizzesPage() {
  const { user, teacherId: authTeacherId } = useAuth();
  const teacherId = authTeacherId ?? user?.id ?? "teacher-1";
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [subjectId, setSubjectId] = useState("math");
  const [posted, setPosted] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");
  const quizzes = getTeacherQuizzes(teacherId);

  const publishQuiz = (data: {
    title: string;
    topic: string;
    difficulty: string;
    questions: QuizQuestion[];
  }) => {
    addTeacherQuiz({
      teacherId,
      subjectId,
      title: data.title,
      topic: data.topic,
      difficulty: data.difficulty,
      questions: data.questions,
    });
    setPosted(true);
    setTimeout(() => setPosted(false), 2000);
  };

  const handlePublish = (e: FormEvent) => {
    e.preventDefault();
    const questions: QuizQuestion[] = [
      {
        id: crypto.randomUUID(),
        question: `Sample question on ${topic || title}`,
        type: "multiple-choice",
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctIndex: 0,
      },
      {
        id: crypto.randomUUID(),
        question: `Explain ${topic || title} in your own words.`,
        type: "short-answer",
        sampleAnswer: "Open-ended response reviewed by teacher.",
      },
    ];
    publishQuiz({ title: title || `Quiz: ${topic}`, topic: topic || title, difficulty: "medium", questions });
    setTitle("");
    setTopic("");
  };

  return (
    <>
      <DashboardPageHeader title="Quiz Management" subtitle="Upload quizzes from your computer, publish manually, or generate with AI." />
      {posted && <Alert variant="success">Quiz published for your mentored students.</Alert>}
      {uploadMsg && <Alert variant="success">{uploadMsg}</Alert>}
      <Card className="p-6 mb-8">
        <CardHeader title="Upload quiz file" subtitle="Import .json or .txt from your local machine" />
        <QuizFileUpload
          onParsed={(quiz) => {
            publishQuiz(quiz);
            setUploadMsg(`Uploaded "${quiz.title}" with ${quiz.questions.length} questions.`);
            setTimeout(() => setUploadMsg(""), 3000);
          }}
        />
      </Card>
      <Card className="p-6 mb-8">
        <CardHeader title="Publish quiz to students" subtitle="Mentored students will see this under Quizzes" />
        <form onSubmit={handlePublish} className="grid sm:grid-cols-2 gap-4 max-w-2xl">
          <TextInput id="quiz-title" label="Quiz title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <TextInput id="quiz-topic" label="Topic" value={topic} onChange={(e) => setTopic(e.target.value)} required />
          <div>
            <label className="block text-sm font-medium mb-1.5">Subject</label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="auth-input themed-select w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
            >
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <AuthSubmitButton>Publish to mentored students</AuthSubmitButton>
          </div>
        </form>
        {quizzes.length > 0 && (
          <ul className="mt-6 space-y-2 text-sm">
            {quizzes.slice(0, 5).map((q) => (
              <li key={q.id} className="p-3 rounded-xl glass flex justify-between">
                <span>{q.title}</span>
                <span className="text-zinc-500">{q.questions.length} questions</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card className="p-6 mb-8">
        <CardHeader title="AI Quiz Generator" subtitle="Generate draft quizzes then publish from the form above" />
      </Card>
      <QuizGeneratorUI />
    </>
  );
}

export function TeacherAIInsightsPage() {
  const { user, teacherId: authTeacherId } = useAuth();
  const teacherId = authTeacherId ?? user?.id ?? "teacher-1";
  const mentored = getMentoredProgressForTeacher(teacherId);
  const [analysis, setAnalysis] = useState<string>("");
  const [summary, setSummary] = useState<{
    totalStudents: number;
    struggling: number;
    averageProgress: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadAnalysis = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiTeacherPerformanceAnalysis(teacherId);
      setAnalysis(result.analysis);
      setSummary(result.summary);
    } catch {
      setError("Could not load AI analysis. Ensure the backend is running and GEMINI_API_KEY is set.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalysis();
  }, [teacherId]);

  return (
    <>
      <DashboardPageHeader
        title="AI Insights Panel"
        subtitle="Gemini-powered analysis of your mentored students' progress, quiz performance, and intervention priorities."
      />
      <div className="flex flex-wrap gap-3 mb-6">
        <Button variant="accent" onClick={loadAnalysis} loading={loading}>
          <RefreshCw className="h-4 w-4" />
          Refresh analysis
        </Button>
        <Button variant="secondary" onClick={() => window.location.assign("/teacher/analytics")}>
          View rule-based analytics
        </Button>
      </div>
      {error && <Alert variant="warning">{error}</Alert>}
      {summary && (
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          <Card className="p-5 text-center">
            <p className="text-2xl font-bold text-violet-600 dark:text-violet-400">{summary.totalStudents}</p>
            <p className="text-xs text-zinc-500 mt-1">Mentored students</p>
          </Card>
          <Card className="p-5 text-center">
            <p className="text-2xl font-bold text-amber-600">{summary.struggling}</p>
            <p className="text-xs text-zinc-500 mt-1">Below 50% progress</p>
          </Card>
          <Card className="p-5 text-center">
            <p className="text-2xl font-bold text-emerald-600">{summary.averageProgress}%</p>
            <p className="text-xs text-zinc-500 mt-1">Average lesson progress</p>
          </Card>
        </div>
      )}
      <Card className="p-6 mb-6">
        <CardHeader
          title="AI mentor report"
          subtitle={`Based on ${mentored.length} active progress record(s) and quiz attempts`}
        />
        {loading && !analysis ? (
          <p className="text-sm text-zinc-500 animate-pulse flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Generating detailed analysis…
          </p>
        ) : analysis ? (
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <pre className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 font-sans">
              {analysis.replace(/\*\*/g, "")}
            </pre>
          </div>
        ) : (
          <p className="text-sm text-zinc-500">No analysis yet. Click refresh to generate insights.</p>
        )}
      </Card>
      <Card className="p-6">
        <CardHeader title="Quick snapshot" />
        <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
          {mentored.filter((s) => s.progress < 50).length > 0 ? (
            <li>
              • {mentored.filter((s) => s.progress < 50).length} mentored student(s) below 50% — see AI report
              above for recommended actions.
            </li>
          ) : (
            <li>• All mentored students are above 50% progress on their active lessons.</li>
          )}
          <li>• AI supports learning — teachers remain responsible for guidance and grading.</li>
        </ul>
      </Card>
    </>
  );
}

export function TeacherCurriculumPage() {
  const { user, teacherId: authTeacherId } = useAuth();
  const teacherId = authTeacherId ?? user?.id ?? "teacher-1";
  const teacherLessons = getTeacherLessonOptions(teacherId);
  const [q, setQ] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [subjectId, setSubjectId] = useState("math");
  const [lessonId, setLessonId] = useState("");
  const [saved, setSaved] = useState(false);
  const posts = getCurriculumPosts(teacherId);

  const filtered = posts.filter(
    (p) =>
      p.title.toLowerCase().includes(q.toLowerCase()) ||
      p.content.toLowerCase().includes(q.toLowerCase()),
  );

  const handlePost = (e: FormEvent) => {
    e.preventDefault();
    addCurriculumPost({ teacherId, subjectId, lessonId: lessonId || undefined, title, content });
    setTitle("");
    setContent("");
    setLessonId("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      <DashboardPageHeader title="Curriculum Management" subtitle="Post syllabus content aligned to the lessons and classes you teach." />
      {saved && <Alert variant="success">Curriculum unit posted.</Alert>}
      <Card className="p-6 mb-6">
        <CardHeader title="Your assigned lessons" subtitle="Curriculum posts should match these lessons" />
        <div className="flex flex-wrap gap-2">
          {teacherLessons.map((l) => (
            <span key={l.id} className="text-xs px-3 py-1.5 rounded-full glass text-violet-600 dark:text-violet-400">
              {l.title} · {l.gradeLevel}
            </span>
          ))}
          {teacherLessons.length === 0 && (
            <p className="text-sm text-zinc-500">Set lessons you teach in Profile Settings.</p>
          )}
        </div>
      </Card>
      <Card className="p-6 mb-8">
        <CardHeader title="Post curriculum content" subtitle="Appears in student AI assistant and smart notes when mentored" />
        <form onSubmit={handlePost} className="space-y-4 max-w-2xl">
          <TextInput id="cur-title" label="Unit title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Subject</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="auth-input themed-select w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
              >
                {SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Lesson (from your teaching profile)</label>
              <select
                value={lessonId}
                onChange={(e) => setLessonId(e.target.value)}
                className="auth-input themed-select w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
              >
                <option value="">General / all lessons</option>
                {teacherLessons.filter((l) => l.subjectId === subjectId).map((l) => (
                  <option key={l.id} value={l.id}>{l.title}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Content</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={5}
              className="auth-input themed-select w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
              placeholder="Learning objectives, readings, and class notes…"
            />
          </div>
          <AuthSubmitButton>Post to curriculum</AuthSubmitButton>
        </form>
      </Card>
      <SearchBar placeholder="Search posted topics…" value={q} onChange={(e) => setQ(e.target.value)} className="mb-6 max-w-md" />
      <div className="grid sm:grid-cols-2 gap-3">
        {filtered.map((p) => (
          <Card key={p.id} className="p-4">
            <p className="font-medium">{p.title}</p>
            <p className="text-xs text-zinc-500 mt-1">
              {SUBJECTS.find((s) => s.id === p.subjectId)?.name} · Posted {new Date(p.postedAt).toLocaleDateString()}
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 line-clamp-3">{p.content}</p>
          </Card>
        ))}
      </div>
    </>
  );
}

export function TeacherReportsPage() {
  const { user, teacherId: authTeacherId } = useAuth();
  const teacherId = authTeacherId ?? user?.id ?? "teacher-1";
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [subjectId, setSubjectId] = useState("math");
  const [taskSaved, setTaskSaved] = useState(false);
  const tasks = getTeacherTasks(teacherId);

  const handleTask = (e: FormEvent) => {
    e.preventDefault();
    addTeacherTask({
      teacherId,
      subjectId,
      title: taskTitle,
      description: taskDesc,
      dueDate: dueDate || new Date().toISOString().slice(0, 10),
    });
    setTaskTitle("");
    setTaskDesc("");
    setTaskSaved(true);
    setTimeout(() => setTaskSaved(false), 2000);
  };

  return (
    <>
      <DashboardPageHeader title="Reports & Tasks" subtitle="Generate reports and post tasks for mentored students." />
      {taskSaved && <Alert variant="success">Task posted for students.</Alert>}
      <Card className="p-6 mb-8">
        <CardHeader title="Post student task" subtitle="Students see this under Teacher Tasks when mentored" />
        <form onSubmit={handleTask} className="space-y-4 max-w-2xl">
          <TextInput id="task-title" label="Task title" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} required />
          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              required
              rows={4}
              className="auth-input themed-select w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
            />
          </div>
          <TextInput id="task-due" label="Due date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
          <div>
            <label className="block text-sm font-medium mb-1.5">Subject</label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="auth-input themed-select w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
            >
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <AuthSubmitButton>Post task</AuthSubmitButton>
        </form>
        {tasks.length > 0 && (
          <ul className="mt-6 space-y-2 text-sm">
            {tasks.slice(0, 5).map((t) => (
              <li key={t.id} className="p-3 rounded-xl glass flex justify-between">
                <span>{t.title}</span>
                <span className="text-zinc-500">Due {t.dueDate}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card className="p-6">
        <CardHeader title="Available reports" />
        <ul className="space-y-2 text-sm">
          <li className="p-3 rounded-xl glass">Mentored student progress report</li>
          <li className="p-3 rounded-xl glass">Class performance summary</li>
          <li className="p-3 rounded-xl glass">Quiz results export</li>
        </ul>
      </Card>
    </>
  );
}

export function TeacherNotificationsPage() {
  const { user, teacherId: authTeacherId } = useAuth();
  const teacherId = authTeacherId ?? user?.id ?? "teacher-1";
  const { notifications, markRead } = useNotifications();
  const roleNotes = getNotificationsForUser(teacherId, "teacher");
  const suggestions = getSuggestionsForTeacher(teacherId);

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

  return (
    <>
      <DashboardPageHeader title="Notifications" subtitle="Admin alerts, system updates, and mentored student suggestions." />
      {suggestions.filter((s) => !s.read).length > 0 && (
        <Card className="p-5 mb-6">
          <CardHeader title="Student suggestions to you" />
          <ul className="space-y-2 text-sm">
            {suggestions.filter((s) => !s.read).map((s) => (
              <li
                key={s.id}
                className="p-3 rounded-xl glass cursor-pointer"
                onClick={() => markSuggestionRead(s.id)}
              >
                <p className="font-medium flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-violet-500" />
                  {s.studentName} · {s.subjectName}
                </p>
                <p className="text-zinc-600 dark:text-zinc-400 mt-1">{s.message}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <div className="space-y-3">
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

export function TeacherProfilePage() {
  const { user, teacherId: authTeacherId } = useAuth();
  const teacherId = authTeacherId ?? user?.id ?? "teacher-1";
  const [profile, setProfile] = useState(() => getTeacherProfileExtras(teacherId));
  const [saved, setSaved] = useState(false);
  const schoolClasses = profile.schoolId ? getClassesForSchool(profile.schoolId) : [];

  const onSave = (e: FormEvent) => {
    e.preventDefault();
    updateTeacherProfileExtras(teacherId, profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const toggleClass = (classId: string) => {
    setProfile((p) => ({
      ...p,
      classIds: p.classIds.includes(classId)
        ? p.classIds.filter((id) => id !== classId)
        : [...p.classIds, classId],
    }));
  };

  const toggleLesson = (lessonId: string) => {
    setProfile((p) => ({
      ...p,
      lessonIds: p.lessonIds.includes(lessonId)
        ? p.lessonIds.filter((id) => id !== lessonId)
        : [...p.lessonIds, lessonId],
    }));
  };

  return (
    <>
      <DashboardPageHeader title="Profile Settings" subtitle="School, classes, and lessons you teach (school is optional)." />
      {saved && <Alert variant="success">Teaching profile saved.</Alert>}
      <Card className="p-6 mt-4 mb-6 max-w-2xl">
        <form onSubmit={onSave} className="space-y-6">
          <TextInput id="t-first" label="First name" defaultValue={user?.firstName} />
          <TextInput id="t-last" label="Last name" defaultValue={user?.lastName} />
          <TextInput id="t-email" label="Email" defaultValue={user?.email} disabled />
          <SchoolSelector
            value={profile.schoolId}
            onChange={(schoolId) => setProfile((p) => ({ ...p, schoolId, classIds: [] }))}
          />
          {schoolClasses.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-2">Classes you teach</p>
              <div className="flex flex-wrap gap-2">
                {schoolClasses.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleClass(c.id)}
                    className={`text-xs px-3 py-1.5 rounded-full border ${
                      profile.classIds.includes(c.id)
                        ? "border-violet-500/50 bg-violet-500/10 text-violet-700 dark:text-violet-300"
                        : "border-zinc-200/70 dark:border-white/10 glass"
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div>
            <p className="text-sm font-medium mb-2">Lessons you teach</p>
            <div className="grid sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {LESSONS.filter((l) => TEACHERS.find((t) => t.id === teacherId)?.subjects.includes(l.subjectId) ?? true).map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => toggleLesson(l.id)}
                  className={`text-left text-xs p-3 rounded-xl border ${
                    profile.lessonIds.includes(l.id)
                      ? "border-violet-500/50 bg-violet-500/10"
                      : "border-zinc-200/70 dark:border-white/10 glass"
                  }`}
                >
                  {l.title}
                  <span className="block text-zinc-500 mt-0.5">{getSubjectName(l.subjectId)} · {l.gradeLevel}</span>
                </button>
              ))}
            </div>
          </div>
          <AuthSubmitButton>Save teaching profile</AuthSubmitButton>
        </form>
      </Card>
    </>
  );
}
