import { BookOpen, GraduationCap, Layers, UserCheck, UserX } from "lucide-react";
import {
  GRADE_LEVELS,
  getLessonById,
  getLessonsFiltered,
  getSubjectName,
  getTeacherName,
  LEARNING_MODES,
  SUBJECTS,
  TEACHERS,
  type GradeLevel,
  type LearningModeId,
} from "../../data/learningCatalog";
import { useStudySession } from "../../context/StudySessionContext";
import { useAuth } from "../../context/AuthContext";
import { getTeachersForStudentSchool } from "../../lib/teacherProfileStore";
import { getStudentProfileExtras } from "../../lib/studentProfileStore";
import { Card, CardHeader } from "../shared/Card";
import { Alert } from "../shared/Alert";
import { TopicBrowser } from "./TopicBrowser";
import { StudySetupAssistant } from "./StudySetupAssistant";

export function StudySetupForm({ compact }: { compact?: boolean }) {
  const { session, updateSession, isConfigured } = useStudySession();
  const { user } = useAuth();
  const studentSchoolId = user ? getStudentProfileExtras(user.id).schoolId : null;

  const lessons = getLessonsFiltered(session.subjectId, session.gradeLevel);
  const mentorTeachers = getTeachersForStudentSchool(session.subjectId, studentSchoolId);
  const selectedLesson = lessons.find((l) => l.id === session.lessonId);
  const mentorTeacher = session.teacherId ? getTeacherName(session.teacherId) : null;

  return (
    <>
      {!compact && <StudySetupAssistant />}
      <Card className={`p-6 ${compact ? "" : "mb-8"}`}>
      <CardHeader
        title="Configure your study session"
        subtitle="Choose subject, level, learning mode, and lesson. Enable teacher mentoring to share progress with your instructor."
      />

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div>
          <label htmlFor="study-subject" className="block text-sm font-medium mb-1.5">
            Subject
          </label>
          <select
            id="study-subject"
            value={session.subjectId}
            onChange={(e) =>
              updateSession({ subjectId: e.target.value, lessonId: "", topicId: "" })
            }
            className="auth-input themed-select w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
          >
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="study-level" className="block text-sm font-medium mb-1.5">
            Your level
          </label>
          <select
            id="study-level"
            value={session.gradeLevel}
            onChange={(e) =>
              updateSession({ gradeLevel: e.target.value as GradeLevel, lessonId: "", topicId: "" })
            }
            className="auth-input themed-select w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
          >
            {GRADE_LEVELS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-sm font-medium mb-3 flex items-center gap-2">
        <Layers className="h-4 w-4 text-violet-500" />
        Learning mode
      </p>
      <div className="grid sm:grid-cols-3 gap-3 mb-6">
        {LEARNING_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => updateSession({ mode: m.id as LearningModeId })}
            className={`text-left p-4 rounded-xl border transition-all ${
              session.mode === m.id
                ? "border-violet-500/50 bg-violet-500/10 purple-blur-badge"
                : "border-zinc-200/70 dark:border-white/10 glass glass-hover"
            }`}
          >
            <p className="text-sm font-semibold">{m.title}</p>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">{m.description}</p>
          </button>
        ))}
      </div>

      <TopicBrowser />

      <p className="text-sm font-medium mb-3 flex items-center gap-2">
        <BookOpen className="h-4 w-4 text-violet-500" />
        Choose a lesson
      </p>
      {lessons.length === 0 ? (
        <Alert variant="info">No lessons match this subject and level. Try another combination.</Alert>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3 mb-6">
          {lessons.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() =>
                updateSession({
                  lessonId: l.id,
                  teacherId: session.isMentored ? l.teacherId : null,
                })
              }
              className={`text-left p-4 rounded-xl border transition-all ${
                session.lessonId === l.id
                  ? "border-violet-500/50 bg-violet-500/10 purple-blur-badge"
                  : "border-zinc-200/70 dark:border-white/10 glass glass-hover"
              }`}
            >
              <p className="font-medium text-sm">{l.title}</p>
              <p className="text-xs text-zinc-500 mt-1">
                {getSubjectName(l.subjectId)} · {l.gradeLevel}
              </p>
              <p className="text-xs text-violet-600 dark:text-violet-400 mt-1">
                Teacher: {getTeacherName(l.teacherId)}
              </p>
            </button>
          ))}
        </div>
      )}

      <p className="text-sm font-medium mb-3 flex items-center gap-2">
        <GraduationCap className="h-4 w-4 text-violet-500" />
        Teacher mentoring
      </p>
      <div className="grid sm:grid-cols-2 gap-3 mb-4">
        <button
          type="button"
          onClick={() => updateSession({ isMentored: false, teacherId: null })}
          className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${
            !session.isMentored
              ? "border-violet-500/50 bg-violet-500/10 purple-blur-badge"
              : "border-zinc-200/70 dark:border-white/10 glass glass-hover"
          }`}
        >
          <UserX className="h-5 w-5 text-zinc-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold">Study independently</p>
            <p className="text-xs text-zinc-500 mt-1">
              Your progress stays private and will not appear on any teacher dashboard.
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={() =>
            updateSession({
              isMentored: true,
              teacherId: selectedLesson?.teacherId ?? TEACHERS[0]?.id ?? null,
            })
          }
          className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${
            session.isMentored
              ? "border-violet-500/50 bg-violet-500/10 purple-blur-badge"
              : "border-zinc-200/70 dark:border-white/10 glass glass-hover"
          }`}
        >
          <UserCheck className="h-5 w-5 text-violet-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold">Learn with teacher mentoring</p>
            <p className="text-xs text-zinc-500 mt-1">
              Progress on your chosen lesson is visible to the assigned teacher.
            </p>
          </div>
        </button>
      </div>

      {session.isMentored && (
        <div className="mb-4">
          <label htmlFor="study-teacher" className="block text-sm font-medium mb-1.5">
            Assigned teacher
          </label>
          <select
            id="study-teacher"
            value={session.teacherId ?? ""}
            onChange={(e) => updateSession({ teacherId: e.target.value || null })}
            className="auth-input themed-select w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
          >
            <option value="">Select teacher…</option>
            {mentorTeachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          {studentSchoolId && mentorTeachers.length === 0 && (
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
              No teachers at your school teach this subject yet. Set a different school in Profile or study independently.
            </p>
          )}
        </div>
      )}

      {isConfigured && (
        <Alert variant={session.isMentored ? "success" : "info"}>
          {session.isMentored ? (
            <>
              Studying <strong>{selectedLesson?.title}</strong> in{" "}
              <strong>{LEARNING_MODES.find((m) => m.id === session.mode)?.title}</strong> mode.
              Progress shared with <strong>{mentorTeacher}</strong>.
            </>
          ) : (
            <>
              Studying <strong>{selectedLesson?.title}</strong> privately — progress is not shared
              with teachers.
            </>
          )}
        </Alert>
      )}
    </Card>
    </>
  );
}

export function StudySessionBanner() {
  const { session, isConfigured, lessonProgress } = useStudySession();
  if (!isConfigured) {
    return (
      <Alert variant="warning">
        Set up your study session (subject, level, mode, and lesson) to personalize AI help and
        track progress.
      </Alert>
    );
  }

  const lesson = getLessonById(session.lessonId);
  const progress = lessonProgress[session.lessonId] ?? 0;
  const modeLabel = LEARNING_MODES.find((m) => m.id === session.mode)?.title;

  return (
    <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl glass purple-blur-badge mb-6 text-sm">
      <span className="font-medium text-violet-700 dark:text-violet-300">
        {getSubjectName(session.subjectId)} · {session.gradeLevel}
      </span>
      <span className="text-zinc-400">|</span>
      <span>{modeLabel}</span>
      <span className="text-zinc-400">|</span>
      <span>{lesson?.title}</span>
      <span className="text-zinc-400">|</span>
      <span>{progress}% complete</span>
      <span className="text-zinc-400">|</span>
      <span className={session.isMentored ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-500"}>
        {session.isMentored
          ? `Mentored by ${getTeacherName(session.teacherId!)}`
          : "Private study"}
      </span>
    </div>
  );
}
