import { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

const inputClass =
  "auth-input w-full px-4 py-3 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-400/50 transition-shadow";

type FormFieldProps = {
  label: string;
  id: string;
  error?: string;
  hint?: string;
  children: ReactNode;
};

export function FormField({ label, id, error, hint, children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium mb-1.5 text-zinc-800 dark:text-zinc-200">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-500">{hint}</p>
      )}
      {error && (
        <p className="mt-1.5 text-xs text-red-500 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
};

export function TextInput({ label, id, error, hint, className = "", ...props }: TextInputProps) {
  return (
    <FormField label={label} id={id!} error={error} hint={hint}>
      <input id={id} className={`${inputClass} ${className}`} aria-invalid={!!error} {...props} />
    </FormField>
  );
}

type SelectInputProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  children: ReactNode;
};

export function SelectInput({ label, id, error, children, className = "", ...props }: SelectInputProps) {
  return (
    <FormField label={label} id={id!} error={error}>
      <select id={id} className={`${inputClass} themed-select ${className}`} aria-invalid={!!error} {...props}>
        {children}
      </select>
    </FormField>
  );
}

export function AuthAlert({
  variant,
  children,
}: {
  variant: "success" | "error" | "info";
  children: ReactNode;
}) {
  const styles = {
    success:
      "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300",
    error: "bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300",
    info: "bg-violet-500/10 border-violet-500/30 text-violet-700 dark:text-violet-300",
  };

  return (
    <div
      className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${styles[variant]}`}
      role={variant === "error" ? "alert" : "status"}
    >
      {children}
    </div>
  );
}

export function AuthSubmitButton({
  loading,
  children,
  disabled,
}: {
  loading?: boolean;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className="w-full btn-accent !py-3.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
          Please wait…
        </span>
      ) : (
        children
      )}
    </button>
  );
}
