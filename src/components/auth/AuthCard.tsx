import { ReactNode } from "react";

type AuthCardProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="p-8 sm:p-10 rounded-2xl glass purple-blur-badge">
      <div className="capability-accent mx-auto sm:mx-0" />
      <h1 className="text-2xl sm:text-3xl font-bold text-gradient text-center sm:text-left">
        {title}
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 text-center sm:text-left leading-relaxed">
        {subtitle}
      </p>
      <div className="mt-8">{children}</div>
      {footer && (
        <div className="mt-6 pt-6 border-t border-zinc-200/70 dark:border-white/10 text-center text-sm text-zinc-600 dark:text-zinc-400">
          {footer}
        </div>
      )}
    </div>
  );
}
