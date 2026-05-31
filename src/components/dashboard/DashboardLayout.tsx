import { ReactNode, useState } from "react";
import type { UserRole } from "../../types/user";
import { DashboardNavbar } from "./DashboardNavbar";
import { DashboardSidebar } from "./DashboardSidebar";

type DashboardLayoutProps = {
  role: UserRole;
  children: ReactNode;
};

export function DashboardLayout({ role, children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-white">
      <div className="pointer-events-none fixed inset-0 light-ambient dark:hidden" aria-hidden />
      <div
        className="pointer-events-none fixed inset-0 hidden dark:block bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(124,58,237,0.12),transparent)]"
        aria-hidden
      />

      <div className="relative flex min-h-screen">
        <DashboardSidebar
          role={role}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <div className="flex-1 flex flex-col min-w-0">
          <DashboardNavbar role={role} onMenuClick={() => setSidebarOpen(true)} />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">{children}</main>
          <footer className="px-6 py-4 border-t border-zinc-200/70 dark:border-white/10 text-center text-xs text-zinc-500">
            AdaptLearn AI · AI supports learning and does not replace teachers
          </footer>
        </div>
      </div>
    </div>
  );
}
