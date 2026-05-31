import type { MentoredProgressRecord } from "./mentoredProgress";
import { classifyProgress, tierLabel, type PerformanceTier } from "./schoolMatching";
import { getSubjectName } from "../data/learningCatalog";

export type SubjectPerformanceGroup = {
  subjectId: string;
  subjectName: string;
  high: MentoredProgressRecord[];
  intermediate: MentoredProgressRecord[];
  struggling: MentoredProgressRecord[];
  averageProgress: number;
};

export function groupMentoredBySubject(records: MentoredProgressRecord[]): SubjectPerformanceGroup[] {
  const bySubject = new Map<string, MentoredProgressRecord[]>();
  records.forEach((r) => {
    const list = bySubject.get(r.subjectId) ?? [];
    list.push(r);
    bySubject.set(r.subjectId, list);
  });

  return Array.from(bySubject.entries()).map(([subjectId, list]) => {
    const high: MentoredProgressRecord[] = [];
    const intermediate: MentoredProgressRecord[] = [];
    const struggling: MentoredProgressRecord[] = [];
    list.forEach((r) => {
      const tier = classifyProgress(r.progress);
      if (tier === "high") high.push(r);
      else if (tier === "intermediate") intermediate.push(r);
      else struggling.push(r);
    });
    const averageProgress =
      list.length > 0 ? Math.round(list.reduce((s, r) => s + r.progress, 0) / list.length) : 0;
    return {
      subjectId,
      subjectName: getSubjectName(subjectId),
      high,
      intermediate,
      struggling,
      averageProgress,
    };
  });
}

export function uniqueStudentsByTier(group: SubjectPerformanceGroup, tier: PerformanceTier) {
  const list =
    tier === "high" ? group.high : tier === "intermediate" ? group.intermediate : group.struggling;
  const seen = new Set<string>();
  return list.filter((r) => {
    if (seen.has(r.studentId)) return false;
    seen.add(r.studentId);
    return true;
  });
}

export { tierLabel, classifyProgress };
