import { Volume2 } from "lucide-react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { Card, CardHeader } from "../shared/Card";

type SmartSummaryViewerProps = {
  title: string;
  topic: string;
  level: string;
  summary: string;
};

export function SmartSummaryViewer({ title, topic, level, summary }: SmartSummaryViewerProps) {
  const { speak, simpleLanguageMode } = useAccessibility();

  return (
    <Card className="p-6">
      <CardHeader
        title={title}
        subtitle={`${topic} · ${level}${simpleLanguageMode ? " · Simple language mode" : ""}`}
      />
      <div className="prose prose-sm dark:prose-invert max-w-none">
        <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
          {summary}
        </p>
      </div>
      <button
        type="button"
        onClick={() => speak(summary)}
        className="mt-4 inline-flex items-center gap-1.5 text-sm text-violet-600 dark:text-violet-400 hover:underline"
      >
        <Volume2 className="h-4 w-4" />
        Text-to-speech
      </button>
    </Card>
  );
}
