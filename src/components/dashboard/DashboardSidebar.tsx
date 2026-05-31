import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { NAV_BY_ROLE, getRoleLabel, type NavEntry } from "../../data/dashboardNav";
import type { UserRole } from "../../types/user";
import { Logo } from "../Logo";

type DashboardSidebarProps = {
  role: UserRole;
  open: boolean;
  onClose: () => void;
};

function NavGroup({
  item,
  onClose,
}: {
  item: Extract<NavEntry, { type: "group" }>;
  onClose: () => void;
}) {
  const location = useLocation();
  const isChildActive = item.children.some((c) => location.pathname === c.path);
  const [expanded, setExpanded] = useState(isChildActive);

  return (
    <div>
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
          isChildActive
            ? "bg-violet-600/10 text-violet-700 dark:text-violet-300"
            : "text-zinc-600 dark:text-zinc-400 hover:text-violet-600 dark:hover:text-violet-300 hover:bg-zinc-100/80 dark:hover:bg-white/[0.04]"
        }`}
      >
        <span className="flex items-center gap-3">
          <item.icon className="h-4 w-4 shrink-0" />
          {item.label}
        </span>
        <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>
      {expanded && (
        <div className="ml-4 mt-0.5 pl-3 border-l border-zinc-200/70 dark:border-white/10 space-y-0.5">
          {item.children.map((child) => (
            <NavLink
              key={child.path}
              to={child.path}
              onClick={onClose}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "text-violet-700 dark:text-violet-300 font-medium bg-violet-600/10"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-violet-600 dark:hover:text-violet-300"
                }`
              }
            >
              {child.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

export function DashboardSidebar({ role, open, onClose }: DashboardSidebarProps) {
  const nav = NAV_BY_ROLE[role];

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 lg:z-auto h-screen w-64 shrink-0 flex flex-col border-r border-zinc-200/70 dark:border-white/10 bg-white/90 dark:bg-black/90 backdrop-blur-xl transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-5 border-b border-zinc-200/70 dark:border-white/10">
          <Logo size="sm" />
          <p className="mt-2 text-xs text-violet-600 dark:text-violet-400 font-medium purple-blur-text">
            {getRoleLabel(role)} Dashboard
          </p>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {nav.map((item) =>
            item.type === "link" ? (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === `/${role}`}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-violet-600/15 text-violet-700 dark:text-violet-300 purple-blur-badge"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-violet-600 dark:hover:text-violet-300 hover:bg-zinc-100/80 dark:hover:bg-white/[0.04]"
                  }`
                }
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            ) : (
              <NavGroup key={item.label} item={item} onClose={onClose} />
            ),
          )}
        </nav>
      </aside>
    </>
  );
}
