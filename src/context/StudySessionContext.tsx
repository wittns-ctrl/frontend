import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  getLessonById,
  getSubjectName,
  getTeacherName,
  type GradeLevel,
  type LearningModeId,
} from "../data/learningCatalog";
import { useAuth } from "./AuthContext";
import {
  removeMentoredProgress,
  upsertMentoredProgress,
} from "../lib/mentoredProgress";
import { getStudentProfileExtras } from "../lib/studentProfileStore";
import { getDisplayName } from "../types/user";

export type SavedNote = {
  id: string;
  title: string;
  subject: string;
  level: string;
  mode: string;
  content: string;
  createdAt: string;
};

export type StudySessionConfig = {
  subjectId: string;
  gradeLevel: GradeLevel;
  mode: LearningModeId;
  lessonId: string;
  topicId: string;
  isMentored: boolean;
  teacherId: string | null;
};

const DEFAULT_SESSION: StudySessionConfig = {
  subjectId: "math",
  gradeLevel: "Grade 9",
  mode: "exam",
  lessonId: "",
  topicId: "",
  isMentored: false,
  teacherId: null,
};

type StudySessionContextValue = {
  session: StudySessionConfig;
  isConfigured: boolean;
  lessonProgress: Record<string, number>;
  savedNotes: SavedNote[];
  updateSession: (patch: Partial<StudySessionConfig>) => void;
  setLessonProgress: (lessonId: string, progress: number) => void;
  saveNote: (note: Omit<SavedNote, "id" | "createdAt">) => SavedNote;
  deleteNote: (id: string) => void;
  resetSession: () => void;
};

const SESSION_KEY = "studz-study-session";
const PROGRESS_KEY = "studz-lesson-progress";
const NOTES_KEY = "studz-saved-notes";

const StudySessionContext = createContext<StudySessionContextValue | null>(null);

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StudySessionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [session, setSession] = useState<StudySessionConfig>(() =>
    loadJson(SESSION_KEY, DEFAULT_SESSION),
  );
  const [lessonProgress, setLessonProgressState] = useState<Record<string, number>>(() =>
    loadJson(PROGRESS_KEY, {}),
  );
  const [savedNotes, setSavedNotes] = useState<SavedNote[]>(() => loadJson(NOTES_KEY, []));

  useEffect(() => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }, [session]);

  useEffect(() => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(lessonProgress));
  }, [lessonProgress]);

  useEffect(() => {
    localStorage.setItem(NOTES_KEY, JSON.stringify(savedNotes));
  }, [savedNotes]);

  const syncMentoredProgress = useCallback(
    (lessonId: string, progress: number, cfg: StudySessionConfig) => {
      if (!user || !cfg.isMentored || !cfg.teacherId || !lessonId) {
        if (user && lessonId) removeMentoredProgress(user.id, lessonId);
        return;
      }
      const lesson = getLessonById(lessonId);
      if (!lesson) return;
      const completedUnits = Math.round((progress / 100) * lesson.totalUnits);
      const schoolId = getStudentProfileExtras(user.id).schoolId;
      void upsertMentoredProgress({
        studentId: user.id,
        studentName: getDisplayName(user),
        lessonId,
        lessonTitle: lesson.title,
        subjectId: cfg.subjectId,
        subjectName: getSubjectName(cfg.subjectId),
        gradeLevel: cfg.gradeLevel,
        mode: cfg.mode,
        teacherId: cfg.teacherId,
        teacherName: getTeacherName(cfg.teacherId),
        schoolId,
        progress,
        completedUnits,
        totalUnits: lesson.totalUnits,
      });
    },
    [user],
  );

  const updateSession = useCallback(
    (patch: Partial<StudySessionConfig>) => {
      setSession((prev) => {
        const next = { ...prev, ...patch };
        if (patch.isMentored === false) {
          next.teacherId = null;
          if (user && prev.lessonId) void removeMentoredProgress(user.id, prev.lessonId);
        }
        if (patch.lessonId && patch.lessonId !== prev.lessonId) {
          const lesson = getLessonById(patch.lessonId);
          if (lesson) {
            next.subjectId = lesson.subjectId;
            next.gradeLevel = lesson.gradeLevel;
            if (next.isMentored) next.teacherId = lesson.teacherId;
          }
        }
        return next;
      });
    },
    [user],
  );

  const setLessonProgress = useCallback(
    (lessonId: string, progress: number) => {
      const clamped = Math.min(100, Math.max(0, progress));
      setLessonProgressState((prev) => ({ ...prev, [lessonId]: clamped }));
      setSession((cfg) => {
        syncMentoredProgress(lessonId, clamped, cfg);
        return cfg;
      });
    },
    [syncMentoredProgress],
  );

  useEffect(() => {
    if (session.lessonId && session.isMentored && session.teacherId && user) {
      const p = lessonProgress[session.lessonId] ?? 0;
      syncMentoredProgress(session.lessonId, p, session);
    }
  }, [session.isMentored, session.teacherId, session.lessonId, user, lessonProgress, syncMentoredProgress]);

  const saveNote = useCallback((note: Omit<SavedNote, "id" | "createdAt">) => {
    const saved: SavedNote = {
      ...note,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setSavedNotes((prev) => [saved, ...prev]);
    return saved;
  }, []);

  const deleteNote = useCallback((id: string) => {
    setSavedNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const resetSession = useCallback(() => {
    if (user && session.lessonId) void removeMentoredProgress(user.id, session.lessonId);
    setSession(DEFAULT_SESSION);
  }, [user, session.lessonId]);

  const isConfigured = Boolean(session.lessonId && session.subjectId);

  const value = useMemo(
    () => ({
      session,
      isConfigured,
      lessonProgress,
      savedNotes,
      updateSession,
      setLessonProgress,
      saveNote,
      deleteNote,
      resetSession,
    }),
    [
      session,
      isConfigured,
      lessonProgress,
      savedNotes,
      updateSession,
      setLessonProgress,
      saveNote,
      deleteNote,
      resetSession,
    ],
  );

  return (
    <StudySessionContext.Provider value={value}>{children}</StudySessionContext.Provider>
  );
}

export function useStudySession() {
  const ctx = useContext(StudySessionContext);
  if (!ctx) throw new Error("useStudySession must be used within StudySessionProvider");
  return ctx;
}
