import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  BookOpen,
  ClipboardList,
  GraduationCap,
  Home,
  LayoutDashboard,
  LineChart,
  Mail,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import type { UserRole } from "../types/user";

export type NavLinkItem = {
  type: "link";
  label: string;
  path: string;
  icon: LucideIcon;
};

export type NavGroupItem = {
  type: "group";
  label: string;
  icon: LucideIcon;
  children: { label: string; path: string }[];
};

export type NavEntry = NavLinkItem | NavGroupItem;

export const STUDENT_NAV: NavEntry[] = [
  { type: "link", label: "Home", path: "/student", icon: Home },
  {
    type: "group",
    label: "Learning",
    icon: BookOpen,
    children: [
      { label: "Study Setup", path: "/student/study-setup" },
      { label: "AI Chat", path: "/student/chat" },
      { label: "Lessons", path: "/student/lessons" },
      { label: "Curriculum Books", path: "/student/books" },
      { label: "Learning Modes", path: "/student/modes" },
      { label: "Homework Help", path: "/student/homework" },
      { label: "Quizzes", path: "/student/quizzes" },
    ],
  },
  {
    type: "group",
    label: "Progress & Notes",
    icon: LineChart,
    children: [
      { label: "Progress", path: "/student/progress" },
      { label: "Smart Notes", path: "/student/notes" },
      { label: "Recommendations", path: "/student/recommendations" },
    ],
  },
  {
    type: "group",
    label: "School & Mentor",
    icon: GraduationCap,
    children: [
      { label: "Teacher Tasks", path: "/student/tasks" },
      { label: "Mentor Suggestions", path: "/student/suggestions" },
    ],
  },
  {
    type: "group",
    label: "Account",
    icon: Settings,
    children: [
      { label: "Notifications", path: "/student/notifications" },
      { label: "Profile", path: "/student/profile" },
    ],
  },
];

export const TEACHER_NAV: NavEntry[] = [
  { type: "link", label: "Home", path: "/teacher", icon: LayoutDashboard },
  {
    type: "group",
    label: "Students",
    icon: BarChart3,
    children: [
      { label: "Analytics", path: "/teacher/analytics" },
      { label: "AI Insights", path: "/teacher/ai-insights" },
    ],
  },
  {
    type: "group",
    label: "Teaching",
    icon: ClipboardList,
    children: [
      { label: "Quizzes", path: "/teacher/quizzes" },
      { label: "Curriculum", path: "/teacher/curriculum" },
    ],
  },
  {
    type: "group",
    label: "Communications",
    icon: Mail,
    children: [
      { label: "Messages", path: "/teacher/messages" },
      { label: "Reports & Tasks", path: "/teacher/reports" },
    ],
  },
  {
    type: "group",
    label: "Account",
    icon: Settings,
    children: [
      { label: "Notifications", path: "/teacher/notifications" },
      { label: "Profile", path: "/teacher/profile" },
    ],
  },
];

export const ADMIN_NAV: NavEntry[] = [
  { type: "link", label: "Home", path: "/admin", icon: Home },
  { type: "link", label: "Users", path: "/admin/users", icon: Users },
  {
    type: "group",
    label: "Content & Alerts",
    icon: Bell,
    children: [
      { label: "Curriculum", path: "/admin/content" },
      { label: "Notifications", path: "/admin/notifications" },
      { label: "Teacher Messages", path: "/admin/messages" },
    ],
  },
  {
    type: "group",
    label: "System",
    icon: Shield,
    children: [
      { label: "Monitoring", path: "/admin/monitoring" },
      { label: "AI Moderation", path: "/admin/ai-moderation" },
      { label: "Logs & Security", path: "/admin/logs" },
      { label: "Reports", path: "/admin/reports" },
      { label: "Settings", path: "/admin/settings" },
    ],
  },
  {
    type: "group",
    label: "Account",
    icon: Settings,
    children: [{ label: "Profile", path: "/admin/profile" }],
  },
];

export const NAV_BY_ROLE: Record<UserRole, NavEntry[]> = {
  student: STUDENT_NAV,
  teacher: TEACHER_NAV,
  admin: ADMIN_NAV,
};

export function getRoleLabel(role: UserRole): string {
  return role === "admin" ? "Administrator" : role === "teacher" ? "Teacher" : "Student";
}
