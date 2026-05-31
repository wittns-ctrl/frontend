import { FormEvent, useState } from "react";
import { MessageSquarePlus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getDisplayName } from "../../types/user";
import { useStudySession } from "../../context/StudySessionContext";
import { getSubjectName, getTeacherName } from "../../data/learningCatalog";
import { submitMentorSuggestion } from "../../lib/mentorSuggestionsStore";
import { addRoleNotification } from "../../lib/roleNotificationStore";
import { Alert } from "../shared/Alert";
import { Button } from "../shared/Button";
import { Card, CardHeader } from "../shared/Card";

export function MentorSuggestionForm({ compact }: { compact?: boolean }) {
  const { user } = useAuth();
  const { session } = useStudySession();
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  if (!session.isMentored || !session.teacherId || !user) {
    return (
      <Card className={`p-5 ${compact ? "" : "mb-6"}`}>
        <CardHeader
          title="Suggestion to your mentor"
          subtitle="Enable teacher mentoring on a subject to send feedback to your instructor."
        />
        <Alert variant="info">
          You must be studying with teacher mentoring enabled to send suggestions to your mentor.
        </Alert>
      </Card>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    submitMentorSuggestion({
      studentId: user.id,
      studentName: getDisplayName(user),
      teacherId: session.teacherId!,
      teacherName: getTeacherName(session.teacherId!),
      subjectId: session.subjectId,
      subjectName: getSubjectName(session.subjectId),
      message: message.trim(),
    });
    addRoleNotification({
      title: "New mentor suggestion",
      message: `${getDisplayName(user)} sent a suggestion for ${getSubjectName(session.subjectId)}.`,
      type: "info",
      source: "teacher",
      targetRole: "teacher",
      targetUserId: session.teacherId!,
    });
    setMessage("");
    setSent(true);
    setTimeout(() => setSent(false), 2500);
  };

  return (
    <Card className={`p-5 ${compact ? "" : "mb-6"}`}>
      <CardHeader
        title="Suggestion to your mentor"
        subtitle={`Send feedback or requests to ${getTeacherName(session.teacherId!)} for ${getSubjectName(session.subjectId)}`}
      />
      {sent && <Alert variant="success">Your suggestion was sent to your mentor.</Alert>}
      <form onSubmit={handleSubmit} className="space-y-3 mt-3">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={compact ? 3 : 4}
          placeholder="Share how mentoring could help, topics you want covered, or feedback on curriculum…"
          className="auth-input w-full px-4 py-3 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-sm"
        />
        <Button type="submit" variant="accent" className="!py-2 text-sm">
          <MessageSquarePlus className="h-4 w-4" />
          Send to mentor
        </Button>
      </form>
    </Card>
  );
}
