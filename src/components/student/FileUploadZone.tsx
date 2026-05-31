import { FileText, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "../shared/Button";
import { Alert } from "../shared/Alert";

export type UploadedFile = {
  id: string;
  name: string;
  size: number;
  type: string;
  contentPreview: string;
  uploadedAt: string;
};

type FileUploadZoneProps = {
  files: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
  accept?: string;
  label?: string;
};

const MAX_SIZE = 5 * 1024 * 1024; // 5MB

async function readFilePreview(file: File): Promise<string> {
  const textTypes = ["text/", "application/json", "application/pdf"];
  const isTextLike =
    textTypes.some((t) => file.type.startsWith(t)) ||
    /\.(txt|md|csv|json)$/i.test(file.name);

  if (isTextLike && file.size < 500_000) {
    try {
      return await file.text();
    } catch {
      return `[Could not read ${file.name} as text]`;
    }
  }
  if (file.type.startsWith("image/")) {
    return `[Image uploaded: ${file.name} — describe what you need help with in the text field]`;
  }
  return `[File: ${file.name} (${(file.size / 1024).toFixed(1)} KB)]`;
}

export function FileUploadZone({
  files,
  onFilesChange,
  accept = ".pdf,.doc,.docx,.txt,.md,.png,.jpg,.jpeg,.webp",
  label = "Upload homework files",
}: FileUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const processFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setError("");
    const next = [...files];

    for (const file of Array.from(list)) {
      if (file.size > MAX_SIZE) {
        setError(`${file.name} exceeds 5 MB limit.`);
        continue;
      }
      const preview = await readFilePreview(file);
      next.push({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        contentPreview: preview.slice(0, 8000),
        uploadedAt: new Date().toISOString(),
      });
    }
    onFilesChange(next);
  };

  const removeFile = (id: string) => {
    onFilesChange(files.filter((f) => f.id !== id));
  };

  return (
    <div className="space-y-4">
      <p className="text-sm font-medium">{label}</p>
      <div
        role="button"
        tabIndex={0}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          processFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        className={`flex flex-col items-center justify-center gap-3 p-8 rounded-xl border-2 border-dashed cursor-pointer transition-colors ${
          dragging
            ? "border-violet-500 bg-violet-500/10 purple-blur-badge"
            : "border-zinc-300 dark:border-white/15 glass glass-hover"
        }`}
      >
        <Upload className="h-8 w-8 text-violet-500 purple-blur-text" />
        <div className="text-center">
          <p className="text-sm font-medium">Drop files here or click to browse</p>
          <p className="text-xs text-zinc-500 mt-1">PDF, Word, images, or text — max 5 MB each</p>
        </div>
        <Button variant="secondary" className="!py-2 !px-4 text-sm pointer-events-none">
          Choose files
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          className="hidden"
          onChange={(e) => processFiles(e.target.files)}
        />
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f) => (
            <li
              key={f.id}
              className="flex items-center justify-between gap-3 p-3 rounded-xl glass text-sm"
            >
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="h-4 w-4 text-violet-500 shrink-0" />
                <span className="truncate font-medium">{f.name}</span>
                <span className="text-xs text-zinc-500 shrink-0">
                  ({(f.size / 1024).toFixed(1)} KB)
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeFile(f.id)}
                className="p-1 text-zinc-500 hover:text-red-500"
                aria-label={`Remove ${f.name}`}
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
