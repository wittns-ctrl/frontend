import { BookMarked, Globe2, GraduationCap } from "lucide-react";
import { useChat } from "../../context/ChatContext";
import { useStudySession } from "../../context/StudySessionContext";
import { getSubjectName } from "../../data/learningCatalog";
import { Card, CardHeader } from "../shared/Card";
import { Alert } from "../shared/Alert";

export function CourseContentPanel() {
  const { courseContentSummary } = useChat();
  const { session } = useStudySession();

  return (
    <Card className="p-5 mb-4">
      <CardHeader
        title="Course content"
        subtitle={
          session.isMentored
            ? "Content from your teacher's posted curriculum"
            : "International standards for independent study"
        }
      />
      <div className="flex items-center gap-2 text-xs text-zinc-500 mb-3">
        {session.isMentored ? (
          <>
            <GraduationCap className="h-3.5 w-3.5 text-emerald-500" />
            Mentored · {getSubjectName(session.subjectId)}
          </>
        ) : (
          <>
            <Globe2 className="h-3.5 w-3.5 text-violet-500" />
            Independent · {getSubjectName(session.subjectId)}
          </>
        )}
      </div>
      {!session.subjectId ? (
        <Alert variant="info">Set up your study session to load course content.</Alert>
      ) : (
        <pre className="text-sm whitespace-pre-wrap leading-relaxed text-zinc-600 dark:text-zinc-400 max-h-48 overflow-y-auto">
          {courseContentSummary.replace(/\*\*/g, "")}
        </pre>
      )}
      <p className="text-[11px] text-zinc-500 mt-3 flex items-center gap-1">
        <BookMarked className="h-3 w-3" />
        Updates when you change subject, lesson, mentoring, or topic.
      </p>
    </Card>
  );
}
