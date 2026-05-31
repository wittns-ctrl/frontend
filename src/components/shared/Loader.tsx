export function Loader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12" role="status">
      <span className="h-10 w-10 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin purple-blur-ring" />
      <span className="text-sm text-zinc-500 dark:text-zinc-400">{label}</span>
    </div>
  );
}

export function InlineLoader() {
  return (
    <span
      className="inline-block h-4 w-4 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin"
      role="status"
      aria-label="Loading"
    />
  );
}
