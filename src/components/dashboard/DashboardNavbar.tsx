import { Bell, LogOut, Menu } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";
import { getRoleLabel } from "../../data/dashboardNav";
import { getDisplayName, type UserRole } from "../../types/user";
import { AccessibilityToolbar } from "../accessibility/AccessibilityToolbar";

type DashboardNavbarProps = {
  role: UserRole;
  onMenuClick: () => void;
};

export function DashboardNavbar({ role, onMenuClick }: DashboardNavbarProps) {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const notifPath = `/${role}/notifications`;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 px-4 sm:px-6 py-3 border-b border-zinc-200/70 dark:border-white/10 bg-white/80 dark:bg-black/80 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg glass text-zinc-600 dark:text-zinc-400"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden sm:block">
          <p className="text-sm font-medium text-zinc-900 dark:text-white">
            {user ? getDisplayName(user) : ""}
          </p>
          <p className="text-xs text-zinc-500">{getRoleLabel(role)}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden md:block">
          <AccessibilityToolbar compact />
        </div>
        <Link
          to={notifPath}
          className="relative p-2.5 rounded-full glass glass-hover text-zinc-600 dark:text-zinc-400"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 rounded-full bg-violet-600 text-[10px] font-bold text-white flex items-center justify-center purple-blur-dot">
              {unreadCount}
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm glass glass-hover text-zinc-600 dark:text-zinc-400"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
