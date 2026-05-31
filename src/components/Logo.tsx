import { Link } from "react-router-dom";

const sizes = {
  sm: { img: "h-8", maxW: "max-w-[148px]" },
  md: { img: "h-9", maxW: "max-w-[168px]" },
  lg: { img: "h-14 sm:h-16", maxW: "max-w-[240px] sm:max-w-[280px]" },
} as const;

type LogoProps = {
  size?: keyof typeof sizes;
  /** Show typed wordmark beside image (image already includes brand on lg) */
  showText?: boolean;
  className?: string;
};

export function Logo({ size = "md", showText = false, className = "" }: LogoProps) {
  const s = sizes[size];

  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2.5 group ${className}`}
      aria-label="AdaptLearn AI home"
    >
      <span
        className={`inline-flex shrink-0 items-center rounded-lg bg-[#0a0c14] px-2 py-1 ring-1 ring-zinc-200/40 shadow-sm dark:bg-transparent dark:ring-0 dark:shadow-none dark:px-0 dark:py-0`}
      >
        <img
          src="/adaptlearn-logo.png"
          alt="AdaptLearn AI — Learn smarter. Grow faster."
          className={`${s.img} ${s.maxW} w-auto object-contain object-left`}
        />
      </span>
      {showText && (
        <span className="font-bold tracking-tight text-lg">
          <span className="text-zinc-900 dark:text-white">Adapt</span>
          <span className="text-violet-600 dark:text-violet-400">Learn</span>
          <span className="ml-1.5 inline-flex items-center rounded-md bg-violet-600 px-1.5 py-0.5 text-[10px] font-bold text-white align-middle">
            AI
          </span>
        </span>
      )}
    </Link>
  );
}
