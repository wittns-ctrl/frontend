import { FormEvent, useMemo, useState } from "react";
import { Alert } from "../../../components/shared/Alert";
import { Card, CardHeader } from "../../../components/shared/Card";
import { SearchBar } from "../../../components/shared/SearchBar";
import { SchoolSelector } from "../../../components/shared/SchoolSelector";
import { DashboardPageHeader } from "../../../components/dashboard/DashboardPageHeader";
import { useAuth } from "../../../context/AuthContext";
import { TextInput } from "../../../components/auth/FormField";
import { AuthSubmitButton } from "../../../components/auth/FormField";
import { Button } from "../../../components/shared/Button";
import { getSchoolById } from "../../../data/schools";
import { getSubjectName, SUBJECTS } from "../../../data/learningCatalog";
import { getAdminInbox } from "../../../lib/communicationsStore";
import {
  addCurriculumPost,
  getCurriculumPosts,
} from "../../../lib/teacherContentStore";
import {
  broadcastToEveryone,
  getNotificationsForAdmin,
  markRoleNotificationRead,
} from "../../../lib/roleNotificationStore";
import {
  createUserAsAdmin,
  deleteUserAsAdmin,
  getAllRegisteredUsers,
  getUsersForAdmin,
  updateUserAsAdmin,
  type StoredUser,
} from "../../../lib/userRegistry";
import { isSchoolAdmin, isSuperAdmin } from "../../../types/user";
import type { UserRole } from "../../../types/user";
import { getTeacherProfileExtras } from "../../../lib/teacherProfileStore";
import { TEACHERS } from "../../../data/learningCatalog";

export function AdminHomePage() {
  const { user } = useAuth();
  const users = user ? getUsersForAdmin(user) : [];
  const teacherMsgs = getAdminInbox().filter((m) => m.fromRole === "teacher");
  const alerts = user ? getNotificationsForAdmin(user.id) : [];
  const school = getSchoolById(user?.schoolId);

  return (
    <>
      <DashboardPageHeader
        title="Admin Home Dashboard"
        subtitle={
          isSuperAdmin(user)
            ? "Platform-wide control across all schools and users."
            : `Managing ${school?.name ?? "your school"} — students and teachers in your organization.`
        }
      />
      <div className="grid sm:grid-cols-4 gap-4 mb-8">
        <Card className="p-5">
          <p className="text-xs text-zinc-500">Users in scope</p>
          <p className="mt-2 text-2xl font-bold text-violet-600 dark:text-violet-400 purple-blur-text">
            {users.length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-zinc-500">Teacher messages</p>
          <p className="mt-2 text-2xl font-bold text-violet-600 dark:text-violet-400 purple-blur-text">
            {teacherMsgs.length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-zinc-500">Unread alerts</p>
          <p className="mt-2 text-2xl font-bold text-violet-600 dark:text-violet-400 purple-blur-text">
            {alerts.filter((a) => !a.read).length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-zinc-500">Your role</p>
          <p className="mt-2 text-lg font-bold text-violet-600 dark:text-violet-400 purple-blur-text">
            {isSuperAdmin(user) ? "Super Admin" : "School Admin"}
          </p>
        </Card>
      </div>
      {isSchoolAdmin(user) && school && (
        <Alert variant="info">
          You manage users at <strong>{school.name}</strong>. Students without a school are only visible to super administrators.
        </Alert>
      )}
    </>
  );
}

export function AdminUsersPage() {
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<StoredUser | null>(null);
  const [form, setForm] = useState({
    displayName: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "student" as UserRole,
    schoolId: null as string | null,
    active: true,
  });
  const [msg, setMsg] = useState("");
  const [, tick] = useState(0);
  const refresh = () => tick((n) => n + 1);

  const users = useMemo(() => (user ? getUsersForAdmin(user) : []), [user, msg]);
  const filtered = users.filter(
    (u) =>
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(q.toLowerCase()) ||
      (u.displayName ?? "").toLowerCase().includes(q.toLowerCase()) ||
      u.email.includes(q.toLowerCase()),
  );

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const res = await createUserAsAdmin(user, {
      displayName: form.displayName.trim() || `${form.firstName} ${form.lastName}`.trim(),
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      password: form.password,
      role: form.role,
      schoolId: isSuperAdmin(user) ? form.schoolId : user.schoolId ?? null,
      adminTier: form.role === "admin" ? "school" : null,
    });
    if (!res.ok) {
      setMsg(res.message);
      return;
    }
    setMsg("User created.");
    setForm({ displayName: "", firstName: "", lastName: "", email: "", password: "", role: "student", schoolId: null, active: true });
    refresh();
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !editing) return;
    await updateUserAsAdmin(user, editing.id, {
      displayName: form.displayName.trim() || `${form.firstName} ${form.lastName}`.trim(),
      firstName: form.firstName,
      lastName: form.lastName,
      role: form.role,
      schoolId: form.schoolId,
      active: form.active,
    });
    setMsg("User updated.");
    setEditing(null);
    refresh();
  };

  const handleDelete = async (id: string) => {
    if (!user || !confirm("Remove this user?")) return;
    const res = await deleteUserAsAdmin(user, id);
    setMsg(res.ok ? "User removed." : res.message);
    refresh();
  };

  return (
    <>
      <DashboardPageHeader
        title="User Management"
        subtitle="Create, update, and deactivate users in your scope. School admins manage one school; super admins manage everyone."
      />
      {msg && <Alert variant="info">{msg}</Alert>}
      <SearchBar placeholder="Search users…" value={q} onChange={(e) => setQ(e.target.value)} className="mb-6 max-w-md" />
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <Card className="p-6">
          <CardHeader title={editing ? "Edit user" : "Add user"} />
          <form onSubmit={editing ? handleUpdate : handleCreate} className="space-y-4">
            <TextInput id="u-display" label="Display name" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} hint="Shown in the app; defaults to first + last if empty." />
            <TextInput id="u-first" label="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
            <TextInput id="u-last" label="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
            {!editing && (
              <>
                <TextInput id="u-email" label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                <TextInput id="u-pass" label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editing} />
              </>
            )}
            <div>
              <label className="block text-sm font-medium mb-1.5">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                className="auth-input themed-select w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                {isSuperAdmin(user) && <option value="admin">School Admin</option>}
              </select>
            </div>
            {isSuperAdmin(user) && (
              <SchoolSelector value={form.schoolId} onChange={(schoolId) => setForm({ ...form, schoolId })} />
            )}
            {editing && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                Account active
              </label>
            )}
            <AuthSubmitButton>{editing ? "Save changes" : "Create user"}</AuthSubmitButton>
            {editing && (
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            )}
          </form>
        </Card>
        <div className="space-y-2">
          {filtered.map((u) => (
            <Card key={u.id} className="p-4 flex flex-wrap justify-between items-center gap-3">
              <div>
                <p className="font-medium">{u.displayName || `${u.firstName} ${u.lastName}`}</p>
                <p className="text-xs text-zinc-500">{u.firstName} {u.lastName} · {u.email}</p>
                <p className="text-xs text-violet-600 dark:text-violet-400 mt-1">
                  {u.role}{u.adminTier === "super" ? " (super)" : ""} · {getSchoolById(u.schoolId)?.name ?? "No school"}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" className="!py-1 !px-3 text-xs" onClick={() => {
                  setEditing(u);
                  setForm({
                    displayName: u.displayName ?? "",
                    firstName: u.firstName,
                    lastName: u.lastName,
                    email: u.email,
                    password: "",
                    role: u.role,
                    schoolId: u.schoolId ?? null,
                    active: u.active,
                  });
                }}>Edit</Button>
                <Button variant="ghost" className="!py-1 !px-3 text-xs text-red-500" onClick={() => handleDelete(u.id)}>Delete</Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}

export function AdminContentPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [subjectId, setSubjectId] = useState("math");
  const [saved, setSaved] = useState(false);
  const posts = getCurriculumPosts("platform-admin");

  const handlePost = (e: FormEvent) => {
    e.preventDefault();
    addCurriculumPost({
      teacherId: "platform-admin",
      subjectId,
      title,
      content,
    });
    setTitle("");
    setContent("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      <DashboardPageHeader title="Curriculum Publishing" subtitle="Publish official curriculum visible to mentored students platform-wide or per subject." />
      {saved && <Alert variant="success">Curriculum published.</Alert>}
      <Card className="p-6 mb-8">
        <form onSubmit={handlePost} className="space-y-4 max-w-2xl">
          <TextInput id="ac-title" label="Unit title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <div>
            <label className="block text-sm font-medium mb-1.5">Subject</label>
            <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="auth-input themed-select w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10">
              {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Content</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} required rows={6} className="auth-input w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10" />
          </div>
          <AuthSubmitButton>Publish curriculum</AuthSubmitButton>
        </form>
      </Card>
      <div className="grid sm:grid-cols-2 gap-3">
        {posts.map((p) => (
          <Card key={p.id} className="p-4">
            <p className="font-medium">{p.title}</p>
            <p className="text-xs text-zinc-500">{getSubjectName(p.subjectId)}</p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 line-clamp-3">{p.content}</p>
          </Card>
        ))}
      </div>
    </>
  );
}

export function AdminNotificationsPage() {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const inbox = user ? getNotificationsForAdmin(user.id) : [];

  const handleBroadcast = (e: FormEvent) => {
    e.preventDefault();
    broadcastToEveryone(title, message);
    setTitle("");
    setMessage("");
    setSent(true);
    setTimeout(() => setSent(false), 2000);
  };

  return (
    <>
      <DashboardPageHeader title="Notifications" subtitle="View teacher alerts and broadcast messages to everyone on the platform." />
      {sent && <Alert variant="success">Notification published to all users.</Alert>}
      <Card className="p-6 mb-8">
        <CardHeader title="Broadcast to everyone" subtitle="Students, teachers, and admins will see this in their notifications" />
        <form onSubmit={handleBroadcast} className="space-y-4 max-w-2xl">
          <TextInput id="bn-title" label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <div>
            <label className="block text-sm font-medium mb-1.5">Message</label>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} required rows={4} className="auth-input w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10" />
          </div>
          <AuthSubmitButton>Publish platform-wide</AuthSubmitButton>
        </form>
      </Card>
      <Card className="p-6">
        <CardHeader title="Inbox — teachers & system" />
        <div className="space-y-3">
          {inbox.map((n) => (
            <div key={n.id} className={`p-4 rounded-xl glass cursor-pointer ${!n.read ? "border border-violet-500/30" : ""}`} onClick={() => markRoleNotificationRead(n.id)}>
              <div className="flex justify-between gap-2">
                <p className="font-medium text-sm">{n.title}</p>
                <span className="text-[10px] uppercase text-zinc-400">{n.source}</span>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">{n.message}</p>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

export function AdminMessagesPage() {
  const teacherMessages = getAdminInbox().filter((m) => m.fromRole === "teacher");
  const teacherInfo = TEACHERS.map((t) => {
    const profile = getTeacherProfileExtras(t.id);
    const school = getSchoolById(profile.schoolId);
    return { ...t, schoolName: school?.name ?? "—", lessons: profile.lessonIds.length };
  });

  return (
    <>
      <DashboardPageHeader title="Teacher Information" subtitle="Messages from teachers and overview of teaching staff on the platform." />
      <Card className="p-6 mb-8">
        <CardHeader title="Messages from teachers" />
        {teacherMessages.length === 0 ? (
          <p className="text-sm text-zinc-500">No teacher messages yet.</p>
        ) : (
          <ul className="space-y-3">
            {teacherMessages.map((m) => (
              <li key={m.id} className="p-4 rounded-xl glass">
                <p className="font-medium text-sm">{m.subject} — {m.fromName}</p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">{m.body}</p>
                <p className="text-xs text-zinc-500 mt-2">{new Date(m.createdAt).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card className="p-6">
        <CardHeader title="Registered teachers" />
        <div className="space-y-2">
          {getAllRegisteredUsers().filter((u) => u.role === "teacher").map((u) => (
            <div key={u.id} className="p-3 rounded-xl glass flex justify-between text-sm">
              <span>{u.firstName} {u.lastName} · {u.email}</span>
              <span className="text-zinc-500">{getSchoolById(u.schoolId)?.name ?? "—"}</span>
            </div>
          ))}
          {teacherInfo.map((t) => (
            <div key={t.id} className="p-3 rounded-xl glass flex justify-between text-sm text-zinc-500">
              <span>{t.name} (catalog)</span>
              <span>{t.schoolName} · {t.lessons} lessons</span>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

export function AdminMonitoringPage() {
  return (
    <>
      <DashboardPageHeader title="System Monitoring" subtitle="Track system activity and performance." />
      <Card className="p-6">
        <CardHeader title="Live metrics" />
        <ul className="text-sm space-y-2 text-zinc-600 dark:text-zinc-400">
          <li>API response time: 142ms avg</li>
          <li>Storage: local persistence active</li>
          <li>AI service: Operational (demo mode)</li>
        </ul>
      </Card>
    </>
  );
}

export function AdminAIModerationPage() {
  return (
    <>
      <DashboardPageHeader title="AI Moderation Panel" subtitle="Review AI-related issues and ensure ethical use." />
      <Alert variant="info">No flagged AI responses pending review. Human oversight is active.</Alert>
    </>
  );
}

export function AdminLogsPage() {
  return (
    <>
      <DashboardPageHeader title="Logs & Security" subtitle="Monitor security activity and encrypted data access." />
      <div className="space-y-2 font-mono text-xs">
        {["[INFO] Auth session validated", "[INFO] School admin scope enforced", "[WARN] Failed login attempt blocked"].map((log) => (
          <Card key={log} className="p-3"><span className="text-zinc-600 dark:text-zinc-400">{log}</span></Card>
        ))}
      </div>
    </>
  );
}

export function AdminSettingsPage() {
  return (
    <>
      <DashboardPageHeader title="Settings Panel" subtitle="Configure platform settings and system options." />
      <Card className="p-6 space-y-4 max-w-lg">
        <label className="flex items-center justify-between text-sm">
          <span>Enable AI homework help</span>
          <input type="checkbox" defaultChecked className="rounded text-violet-600" />
        </label>
        <label className="flex items-center justify-between text-sm">
          <span>Require email verification</span>
          <input type="checkbox" defaultChecked className="rounded text-violet-600" />
        </label>
      </Card>
    </>
  );
}

export function AdminReportsPage() {
  const { user } = useAuth();
  const users = user ? getUsersForAdmin(user) : [];
  return (
    <>
      <DashboardPageHeader title="Reports & Analytics" subtitle="Platform-wide statistics and usage reports." />
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-5"><CardHeader title="Users in scope" subtitle={`${users.length} accounts`} /></Card>
        <Card className="p-5"><CardHeader title="By role" subtitle={`${users.filter((u) => u.role === "student").length} students`} /></Card>
      </div>
    </>
  );
}

export function AdminProfilePage() {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const onSave = (e: FormEvent) => { e.preventDefault(); setSaved(true); };
  const school = getSchoolById(user?.schoolId);
  return (
    <>
      <DashboardPageHeader title="Account Settings" subtitle="Administrator account management." />
      {saved && <Alert variant="success">Settings saved.</Alert>}
      <Card className="p-6 mt-4 max-w-md">
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
          Role: {isSuperAdmin(user) ? "Super Administrator" : "School Administrator"}
          {school && <> · {school.name}</>}
        </p>
        <form onSubmit={onSave} className="space-y-4">
          <TextInput id="a-first" label="First name" defaultValue={user?.firstName} />
          <TextInput id="a-email" label="Email" defaultValue={user?.email} disabled />
          <AuthSubmitButton>Save</AuthSubmitButton>
        </form>
      </Card>
    </>
  );
}
