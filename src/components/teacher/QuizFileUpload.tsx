import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import type { QuizQuestion } from "../../lib/teacherContentStore";
import { Alert } from "../shared/Alert";
import { Button } from "../shared/Button";

type ParsedQuiz = {
  title: string;
  topic: string;
  difficulty: string;
  questions: QuizQuestion[];
};

type Props = {
  onParsed: (quiz: ParsedQuiz) => void;
};

export function QuizFileUpload({ onParsed }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");

  const parseTextQuiz = (text: string, name: string): ParsedQuiz => {
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const questions: QuizQuestion[] = [];
    let title = name.replace(/\.[^.]+$/, "");
    let topic = title;
    let difficulty = "medium";

    lines.forEach((line) => {
      if (line.startsWith("# ")) title = line.slice(2);
      else if (line.toLowerCase().startsWith("topic:")) topic = line.split(":").slice(1).join(":").trim();
      else if (line.toLowerCase().startsWith("difficulty:")) difficulty = line.split(":")[1]?.trim() ?? "medium";
      else if (line.match(/^(Q\d+[:.]|\d+\.)/i)) {
        questions.push({
          id: crypto.randomUUID(),
          question: line.replace(/^(Q\d+[:.]|\d+\.)\s*/i, ""),
          type: "short-answer",
          sampleAnswer: "",
        });
      } else if (line.includes("|") && line.split("|").length >= 2) {
        const [q, ...opts] = line.split("|").map((s) => s.trim());
        questions.push({
          id: crypto.randomUUID(),
          question: q,
          type: "multiple-choice",
          options: opts.filter(Boolean),
          correctIndex: 0,
        });
      }
    });

    if (questions.length === 0) {
      questions.push({
        id: crypto.randomUUID(),
        question: `Review material from ${title}`,
        type: "short-answer",
        sampleAnswer: "Open response",
      });
    }

    return { title, topic, difficulty, questions };
  };

  const handleFile = async (file: File) => {
    setError("");
    setFileName(file.name);
    try {
      const text = await file.text();
      let parsed: ParsedQuiz;
      if (file.name.endsWith(".json")) {
        const data = JSON.parse(text) as {
          title?: string;
          topic?: string;
          difficulty?: string;
          questions?: QuizQuestion[];
        };
        parsed = {
          title: data.title ?? file.name,
          topic: data.topic ?? data.title ?? "Imported",
          difficulty: data.difficulty ?? "medium",
          questions: (data.questions ?? []).map((q) => ({ ...q, id: q.id || crypto.randomUUID() })),
        };
        if (parsed.questions.length === 0) throw new Error("No questions in JSON file");
      } else {
        parsed = parseTextQuiz(text, file.name);
      }
      onParsed(parsed);
    } catch {
      setError("Could not parse quiz file. Use .json or .txt with questions (one per line, or Q1: …).");
    }
  };

  return (
    <div className="p-4 rounded-xl border border-dashed border-violet-500/30 bg-violet-500/5">
      <p className="text-sm font-medium mb-2 flex items-center gap-2">
        <Upload className="h-4 w-4 text-violet-500" />
        Upload quiz from your computer
      </p>
      <p className="text-xs text-zinc-500 mb-3">
        Supports .json (structured) or .txt (one question per line, or MCQ as Question|A|B|C|D).
      </p>
      <input
        ref={inputRef}
        type="file"
        accept=".json,.txt,.csv"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />
      <Button variant="secondary" type="button" onClick={() => inputRef.current?.click()} className="!py-2 text-sm">
        Choose file
      </Button>
      {fileName && <p className="text-xs text-zinc-500 mt-2">Last file: {fileName}</p>}
      {error && (
        <div className="mt-3">
          <Alert variant="warning">{error}</Alert>
        </div>
      )}
    </div>
  );
}
