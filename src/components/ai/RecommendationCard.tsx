import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "../shared/Card";

type RecommendationCardProps = {
  title: string;
  reason: string;
  actionLabel?: string;
  actionTo?: string;
  priority?: "high" | "medium" | "low";
};

export function RecommendationCard({
  title,
  reason,
  actionLabel = "Start practice",
  actionTo = "#",
  priority = "medium",
}: RecommendationCardProps) {
  const priorityColor = {
    high: "text-red-500 dark:text-red-400",
    medium: "text-violet-600 dark:text-violet-400",
    low: "text-zinc-500",
  };

  return (
    <Card hover className="p-5">
      <span className={`text-xs font-medium uppercase tracking-wider ${priorityColor[priority]}`}>
        {priority === "high" ? "Needs attention" : priority === "medium" ? "Suggested" : "Optional"}
      </span>
      <h4 className="mt-2 font-semibold text-zinc-900 dark:text-white">{title}</h4>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{reason}</p>
      <Link
        to={actionTo}
        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-violet-600 dark:text-violet-400 hover:underline"
      >
        {actionLabel}
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </Card>
  );
}
