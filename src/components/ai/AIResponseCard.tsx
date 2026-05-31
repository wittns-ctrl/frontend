import { Volume2 } from "lucide-react";
import { useAccessibility } from "../../context/AccessibilityContext";

type AIResponseCardProps = {
  role: "user" | "assistant";
  content: string;
  style?: string;
};

export function AIResponseCard({ role, content, style }: AIResponseCardProps) {
  const { speak } = useAccessibility();
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? "bg-violet-600/90 text-white purple-blur-accent"
            : "glass text-zinc-700 dark:text-zinc-200"
        }`}
      >
        {style && !isUser && (
          <span className="inline-block mb-2 text-[10px] uppercase tracking-wider text-violet-500 dark:text-violet-400 font-medium">
            {style} style
          </span>
        )}
        <p className="whitespace-pre-wrap">{content}</p>
        {!isUser && (
          <button
            type="button"
            onClick={() => speak(content)}
            className="mt-2 inline-flex items-center gap-1 text-xs text-violet-600 dark:text-violet-400 hover:underline"
          >
            <Volume2 className="h-3 w-3" />
            Listen
          </button>
        )}
      </div>
    </div>
  );
}
