import { FormEvent, useMemo, useState } from "react";
import { Megaphone, Send, Shield } from "lucide-react";
import { Alert } from "../../../components/shared/Alert";
import { Card, CardHeader } from "../../../components/shared/Card";
import { DashboardPageHeader } from "../../../components/dashboard/DashboardPageHeader";
import { TextInput } from "../../../components/auth/FormField";
import { AuthSubmitButton } from "../../../components/auth/FormField";
import { Button } from "../../../components/shared/Button";
import { useAuth } from "../../../context/AuthContext";
import { getMentoredProgressForTeacher } from "../../../lib/mentoredProgress";
import {
  getMessagesForUser,
  sendTeacherToAdmin,
  sendTeacherToStudent,
} from "../../../lib/communicationsStore";
import { broadcastToStudents, notifyAdminsFromTeacher } from "../../../lib/roleNotificationStore";
import { getDisplayName } from "../../../types/user";

export function TeacherMessagesPage() {
  const { user, teacherId: authTeacherId } = useAuth();
  const teacherId = authTeacherId ?? user?.id ?? "teacher-1";
  const teacherName = user ? getDisplayName(user) : "Teacher";
  const mentored = useMemo(() => getMentoredProgressForTeacher(teacherId), [teacherId]);
  const uniqueStudents = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();
    mentored.forEach((m) => map.set(m.studentId, { id: m.studentId, name: m.studentName }));
    return Array.from(map.values());
  }, [mentored]);

  const [adminSubject, setAdminSubject] = useState("");
  const [adminBody, setAdminBody] = useState("");
  const [studentId, setStudentId] = useState("");
  const [studentSubject, setStudentSubject] = useState("");
  const [studentBody, setStudentBody] = useState("");
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMsg, setBroadcastMsg] = useState("");
  const [feedback, setFeedback] = useState("");

  const messages = user ? getMessagesForUser(teacherId, "teacher") : [];

  const flash = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 2500);
  };

  const handleAdmin = (e: FormEvent) => {
    e.preventDefault();
    sendTeacherToAdmin(teacherId, teacherName, adminSubject, adminBody);
    notifyAdminsFromTeacher(teacherName, adminSubject, adminBody);
    setAdminSubject("");
    setAdminBody("");
    flash("Message sent to administrator.");
  };

  const handleStudent = (e: FormEvent) => {
    e.preventDefault();
    const student = uniqueStudents.find((s) => s.id === studentId);
    if (!student) return;
    sendTeacherToStudent(teacherId, teacherName, student.id, student.name, studentSubject, studentBody);
    broadcastToStudents(teacherId, teacherName, [student.id], studentSubject, studentBody);
    setStudentSubject("");
    setStudentBody("");
    flash(`Message sent to ${student.name}.`);
  };

  const handleBroadcast = (e: FormEvent) => {
    e.preventDefault();
    const ids = uniqueStudents.map((s) => s.id);
    if (ids.length === 0) return;
    broadcastToStudents(teacherId, teacherName, ids, broadcastTitle, broadcastMsg);
    setBroadcastTitle("");
    setBroadcastMsg("");
    flash(`Notification sent to ${ids.length} mentored student(s).`);
  };

  return (
    <>
      <DashboardPageHeader
        title="Communications"
        subtitle="Message the admin, individual mentored students, or broadcast to all your mentored learners."
      />
      {feedback && <Alert variant="success">{feedback}</Alert>}

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <Card className="p-6">
          <CardHeader
            title="Contact administrator"
            subtitle="Send requests, reports, or issues to the platform admin"
          />
          <form onSubmit={handleAdmin} className="space-y-4">
            <TextInput
              id="admin-subject"
              label="Subject"
              value={adminSubject}
              onChange={(e) => setAdminSubject(e.target.value)}
              required
            />
            <div>
              <label className="block text-sm font-medium mb-1.5">Message</label>
              <textarea
                value={adminBody}
                onChange={(e) => setAdminBody(e.target.value)}
                required
                rows={4}
                className="auth-input w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
              />
            </div>
            <AuthSubmitButton>
              <Shield className="h-4 w-4 inline mr-1" />
              Send to admin
            </AuthSubmitButton>
          </form>
        </Card>

        <Card className="p-6">
          <CardHeader
            title="Message a mentored student"
            subtitle="Only students currently mentored by you appear here"
          />
          {uniqueStudents.length === 0 ? (
            <Alert variant="info">No mentored students to message yet.</Alert>
          ) : (
            <form onSubmit={handleStudent} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Student</label>
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  required
                  className="auth-input w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
                >
                  <option value="">Select mentored student…</option>
                  {uniqueStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <TextInput
                id="stu-subject"
                label="Subject"
                value={studentSubject}
                onChange={(e) => setStudentSubject(e.target.value)}
                required
              />
              <div>
                <label className="block text-sm font-medium mb-1.5">Message</label>
                <textarea
                  value={studentBody}
                  onChange={(e) => setStudentBody(e.target.value)}
                  required
                  rows={3}
                  className="auth-input w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
                />
              </div>
              <Button type="submit" variant="accent">
                <Send className="h-4 w-4" />
                Send to student
              </Button>
            </form>
          )}
        </Card>
      </div>

      <Card className="p-6 mb-8">
        <CardHeader
          title="Notify all mentored students"
          subtitle="Broadcast appears in each student's Notifications page"
        />
        {uniqueStudents.length === 0 ? (
          <Alert variant="info">No mentored students to notify.</Alert>
        ) : (
          <form onSubmit={handleBroadcast} className="space-y-4 max-w-2xl">
            <TextInput
              id="bc-title"
              label="Notification title"
              value={broadcastTitle}
              onChange={(e) => setBroadcastTitle(e.target.value)}
              required
            />
            <div>
              <label className="block text-sm font-medium mb-1.5">Message</label>
              <textarea
                value={broadcastMsg}
                onChange={(e) => setBroadcastMsg(e.target.value)}
                required
                rows={3}
                className="auth-input w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
              />
            </div>
            <Button type="submit" variant="accent">
              <Megaphone className="h-4 w-4" />
              Notify {uniqueStudents.length} student(s)
            </Button>
          </form>
        )}
      </Card>

      <Card className="p-6">
        <CardHeader title="Recent messages" subtitle="Your communication history" />
        {messages.length === 0 ? (
          <p className="text-sm text-zinc-500">No messages yet.</p>
        ) : (
          <ul className="space-y-3">
            {messages.slice(0, 10).map((m) => (
              <li key={m.id} className="p-3 rounded-xl glass text-sm">
                <div className="flex justify-between gap-2 mb-1">
                  <span className="font-medium">{m.subject}</span>
                  <span className="text-xs text-zinc-500">
                    {new Date(m.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-zinc-600 dark:text-zinc-400">{m.body}</p>
                <p className="text-xs text-violet-600 dark:text-violet-400 mt-1">
                  {m.fromRole === "teacher" ? "You →" : ""}{" "}
                  {m.toRole === "admin" ? "Admin" : m.toName ?? m.toRole}
                  {m.fromRole !== "teacher" ? ` ← ${m.fromName}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
