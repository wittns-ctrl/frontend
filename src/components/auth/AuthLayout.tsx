import { Moon, Sun } from "lucide-react";
import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { Logo } from "../Logo";

type AuthLayoutProps = {
  children: ReactNode;
};

export function AuthLayout({ children }: AuthLayoutProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="relative min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-white transition-colors duration-300">
      <div className="pointer-events-none fixed inset-0 light-ambient dark:hidden" aria-hidden />
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 h-1/2 light-ambient-bottom dark:hidden"
        aria-hidden
      />
      <div
        className="pointer-events-none fixed inset-0 hidden dark:block bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(124,58,237,0.15),transparent)]"
        aria-hidden
      />

      <header className="relative z-10 section-padding flex items-center justify-between py-6">
        <Logo size="md" />
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2.5 rounded-full glass glass-hover text-zinc-600 dark:text-zinc-400"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </header>

      <main className="relative z-10 section-padding pb-12 flex flex-col items-center justify-center min-h-[calc(100vh-5.5rem)]">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="relative z-10 section-padding pb-8 text-center text-xs text-zinc-500">
        <p>
          By continuing, you agree to our{" "}
          <Link to="/terms" className="text-violet-600 dark:text-violet-400 hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link to="/privacy" className="text-violet-600 dark:text-violet-400 hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </footer>
    </div>
  );
}
