import { Globe, Moon, Sun, Type, Volume2 } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAccessibility, type FontSize, type Language } from "../../context/AccessibilityContext";

export function AccessibilityToolbar({ compact }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const {
    fontSize,
    setFontSize,
    language,
    setLanguage,
    simpleLanguageMode,
    setSimpleLanguageMode,
    speak,
  } = useAccessibility();

  const wrapper = compact
    ? "flex flex-wrap items-center gap-2"
    : "flex flex-wrap items-center gap-3 p-3 rounded-xl glass";

  return (
    <div className={wrapper} aria-label="Accessibility controls">
      <button
        type="button"
        onClick={toggleTheme}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium glass glass-hover"
        title="Dark / light mode"
      >
        {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        {!compact && "Theme"}
      </button>

      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium glass">
        <Type className="h-3.5 w-3.5" />
        <select
          value={fontSize}
          onChange={(e) => setFontSize(e.target.value as FontSize)}
          className="bg-transparent border-none text-xs focus:outline-none"
          aria-label="Font size"
        >
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </select>
      </label>

      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium glass">
        <Globe className="h-3.5 w-3.5" />
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as Language)}
          className="bg-transparent border-none text-xs focus:outline-none"
          aria-label="Language"
        >
          <option value="en">English</option>
          <option value="fr">Français</option>
          <option value="rw">Kinyarwanda</option>
        </select>
      </label>

      <button
        type="button"
        onClick={() => speak("Accessibility features are enabled on AdaptLearn.")}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium glass glass-hover"
        title="Text-to-speech"
      >
        <Volume2 className="h-3.5 w-3.5" />
        {!compact && "TTS"}
      </button>

      <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium glass cursor-pointer">
        <input
          type="checkbox"
          checked={simpleLanguageMode}
          onChange={(e) => setSimpleLanguageMode(e.target.checked)}
          className="rounded text-violet-600 focus:ring-violet-500/40"
        />
        Simple language
      </label>
    </div>
  );
}
