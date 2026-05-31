import { ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { UserRole } from "../../types/user";
import { ROLE_DASHBOARD } from "../../types/user";
import { DashboardLayout } from "./DashboardLayout";

type ProtectedRouteProps = {
  role: UserRole;
  children?: ReactNode;
};

export function ProtectedRoute({ role, children }: ProtectedRouteProps) {
  const { isAuthenticated, user, hasRole } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (user.emailVerified === false) {
    const params = new URLSearchParams({ email: user.email });
    return <Navigate to={`/verify-email?${params.toString()}`} replace />;
  }

  if (!hasRole(role)) {
    const redirect = ROLE_DASHBOARD[user.role] ?? "/student";
    return <Navigate to={redirect} replace />;
  }

  return children ?? <Outlet />;
}

export function DashboardShell({ role }: { role: UserRole }) {
  return (
    <DashboardLayout role={role}>
      <Outlet />
    </DashboardLayout>
  );
}
