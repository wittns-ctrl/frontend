import { ReactNode } from "react";
import { X } from "lucide-react";

type AlertVariant = "success" | "error" | "info" | "warning";

const styles: Record<AlertVariant, string> = {
  success: "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300",
  error: "bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300",
  info: "bg-violet-500/10 border-violet-500/30 text-violet-700 dark:text-violet-300 purple-blur-badge",
  warning: "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300",
};

export function Alert({
  variant,
  children,
  onDismiss,
}: {
  variant: AlertVariant;
  children: ReactNode;
  onDismiss?: () => void;
}) {
  return (
    <div
      className={`relative rounded-xl border px-4 py-3 text-sm leading-relaxed ${styles[variant]}`}
      role={variant === "error" ? "alert" : "status"}
    >
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="absolute top-2 right-2 p-1 opacity-60 hover:opacity-100"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      )}
      {children}
    </div>
  );
}

export function Toast({
  message,
  variant = "info",
}: {
  message: string;
  variant?: AlertVariant;
}) {
  return (
    <div className="fixed bottom-6 right-6 z-[110] max-w-sm animate-in fade-in">
      <Alert variant={variant}>{message}</Alert>
    </div>
  );
}
