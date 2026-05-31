import { Camera, Circle } from "lucide-react";
import { useRef } from "react";
import type { StudentProfileExtras } from "../../lib/studentProfileStore";

type Props = {
  extras: StudentProfileExtras;
  displayName: string;
  onPhotoChange: (dataUrl: string | null) => void;
  onActiveChange: (active: boolean) => void;
};

export function ProfilePhotoUpload({
  extras,
  displayName,
  onPhotoChange,
  onActiveChange,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => onPhotoChange(reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-wrap items-center gap-6 mb-6">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="relative h-24 w-24 rounded-full overflow-hidden border-2 border-violet-500/30 bg-zinc-100 dark:bg-white/5 flex items-center justify-center group"
      >
        {extras.photoDataUrl ? (
          <img src={extras.photoDataUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="text-2xl font-bold text-violet-600 dark:text-violet-400">
            {displayName.charAt(0)}
          </span>
        )}
        <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
          <Camera className="h-6 w-6 text-white" />
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <div>
        <p className="font-medium">{displayName}</p>
        <p className="text-sm text-zinc-500 flex items-center gap-2 mt-1">
          <Circle
            className={`h-2.5 w-2.5 fill-current ${
              extras.isActive ? "text-emerald-500" : "text-zinc-400"
            }`}
          />
          {extras.isActive ? "Active" : "Away"}
          <span className="text-zinc-400">· Last seen {new Date(extras.lastActiveAt).toLocaleString()}</span>
        </p>
        <label className="flex items-center gap-2 mt-3 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={extras.isActive}
            onChange={(e) => onActiveChange(e.target.checked)}
            className="rounded border-zinc-300"
          />
          Show me as active on the platform
        </label>
        {extras.photoDataUrl && (
          <button
            type="button"
            className="text-xs text-red-500 mt-2 hover:underline"
            onClick={() => onPhotoChange(null)}
          >
            Remove photo
          </button>
        )}
      </div>
    </div>
  );
}
