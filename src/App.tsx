import { Navigate, Route, Routes } from "react-router-dom";
import { DashboardShell, ProtectedRoute } from "./components/dashboard/ProtectedRoute";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import PrivacyPage from "./pages/PrivacyPage";
import RegisterPage from "./pages/RegisterPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import TermsPage from "./pages/TermsPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import {
  AdminAIModerationPage,
  AdminContentPage,
  AdminHomePage,
  AdminLogsPage,
  AdminMessagesPage,
  AdminMonitoringPage,
  AdminNotificationsPage,
  AdminProfilePage,
  AdminReportsPage,
  AdminSettingsPage,
  AdminUsersPage,
} from "./pages/dashboard/admin/AdminPages";
import {
  StudentChatPage,
  StudentHomeworkPage,
  StudentLessonsPage,
  StudentModesPage,
  StudentNotesPage,
  StudentNotificationsPage,
  StudentProfilePage,
  StudentProgressPage,
  StudentQuizzesPage,
  StudentRecommendationsPage,
  StudentHomePage,
  StudentStudySetupPage,
  StudentBooksPage,
  StudentTasksPage,
  StudentSuggestionsPage,
} from "./pages/dashboard/student/StudentPages";
import {
  TeacherAIInsightsPage,
  TeacherAnalyticsPage,
  TeacherCurriculumPage,
  TeacherHomePage,
  TeacherNotificationsPage,
  TeacherProfilePage,
  TeacherQuizzesPage,
  TeacherReportsPage,
} from "./pages/dashboard/teacher/TeacherPages";
import { TeacherMessagesPage } from "./pages/dashboard/teacher/TeacherMessagesPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/features" element={<Navigate to="/#features" replace />} />
      <Route path="/about" element={<Navigate to="/#about" replace />} />
      <Route path="/contact" element={<Navigate to="/#contact" replace />} />
      <Route path="/faq" element={<Navigate to="/#faq" replace />} />
      <Route path="/capabilities" element={<Navigate to="/#capabilities" replace />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      <Route element={<ProtectedRoute role="student" />}>
        <Route path="/student" element={<DashboardShell role="student" />}>
          <Route index element={<StudentHomePage />} />
          <Route path="study-setup" element={<StudentStudySetupPage />} />
          <Route path="chat" element={<StudentChatPage />} />
          <Route path="lessons" element={<StudentLessonsPage />} />
          <Route path="books" element={<StudentBooksPage />} />
          <Route path="tasks" element={<StudentTasksPage />} />
          <Route path="suggestions" element={<StudentSuggestionsPage />} />
          <Route path="notes" element={<StudentNotesPage />} />
          <Route path="homework" element={<StudentHomeworkPage />} />
          <Route path="quizzes" element={<StudentQuizzesPage />} />
          <Route path="progress" element={<StudentProgressPage />} />
          <Route path="recommendations" element={<StudentRecommendationsPage />} />
          <Route path="modes" element={<StudentModesPage />} />
          <Route path="notifications" element={<StudentNotificationsPage />} />
          <Route path="profile" element={<StudentProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="teacher" />}>
        <Route path="/teacher" element={<DashboardShell role="teacher" />}>
          <Route index element={<TeacherHomePage />} />
          <Route path="analytics" element={<TeacherAnalyticsPage />} />
          <Route path="quizzes" element={<TeacherQuizzesPage />} />
          <Route path="ai-insights" element={<TeacherAIInsightsPage />} />
          <Route path="curriculum" element={<TeacherCurriculumPage />} />
          <Route path="reports" element={<TeacherReportsPage />} />
          <Route path="messages" element={<TeacherMessagesPage />} />
          <Route path="notifications" element={<TeacherNotificationsPage />} />
          <Route path="profile" element={<TeacherProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<DashboardShell role="admin" />}>
          <Route index element={<AdminHomePage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="content" element={<AdminContentPage />} />
          <Route path="notifications" element={<AdminNotificationsPage />} />
          <Route path="messages" element={<AdminMessagesPage />} />
          <Route path="monitoring" element={<AdminMonitoringPage />} />
          <Route path="ai-moderation" element={<AdminAIModerationPage />} />
          <Route path="logs" element={<AdminLogsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="profile" element={<AdminProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
