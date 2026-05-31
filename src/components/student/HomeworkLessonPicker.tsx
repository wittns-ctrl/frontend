import { BookOpen } from "lucide-react";
import {
  getLessonById,
  getLessonsFiltered,
  getSubjectName,
  GRADE_LEVELS,
  SUBJECTS,
  type GradeLevel,
} from "../../data/learningCatalog";

export type HomeworkContext = {
  subjectId: string;
  gradeLevel: GradeLevel;
  lessonId: string;
};

type Props = {
  value: HomeworkContext;
  onChange: (ctx: HomeworkContext) => void;
};

export function HomeworkLessonPicker({ value, onChange }: Props) {
  const lessons = getLessonsFiltered(value.subjectId, value.gradeLevel);
  const selected = value.lessonId ? getLessonById(value.lessonId) : null;

  return (
    <div className="p-4 rounded-xl border border-zinc-200/70 dark:border-white/10 glass mb-4">
      <p className="text-sm font-medium mb-3 flex items-center gap-2">
        <BookOpen className="h-4 w-4 text-violet-500" />
        Homework lesson (independent of study setup)
      </p>
      <div className="grid sm:grid-cols-3 gap-3 mb-3">
        <div>
          <label className="block text-xs font-medium mb-1">Subject</label>
          <select
            value={value.subjectId}
            onChange={(e) =>
              onChange({ ...value, subjectId: e.target.value, lessonId: "" })
            }
            className="auth-input themed-select w-full px-3 py-2 rounded-xl text-sm bg-zinc-100/80 dark:bg-white/5 border border-zinc-200/60 dark:border-white/10"
          >
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Level</label>
          <select
            value={value.gradeLevel}
            onChange={(e) =>
              onChange({ ...value, gradeLevel: e.target.value as GradeLevel, lessonId: "" })
            }
            className="auth-input themed-select w-full px-3 py-2 rounded-xl text-sm bg-zinc-100/80 dark:bg-white/5 border border-zinc-200/60 dark:border-white/10"
          >
            {GRADE_LEVELS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Lesson</label>
          <select
            value={value.lessonId}
            onChange={(e) => onChange({ ...value, lessonId: e.target.value })}
            className="auth-input themed-select w-full px-3 py-2 rounded-xl text-sm bg-zinc-100/80 dark:bg-white/5 border border-zinc-200/60 dark:border-white/10"
          >
            <option value="">Select lesson…</option>
            {lessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>
        </div>
      </div>
      {selected && (
        <p className="text-xs text-zinc-500">
          {getSubjectName(selected.subjectId)} · {selected.gradeLevel} — {selected.description}
        </p>
      )}
    </div>
  );
}
