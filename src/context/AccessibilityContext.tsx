import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";

export type FontSize = "sm" | "md" | "lg";
export type Language = "en" | "fr" | "rw";

type AccessibilityContextValue = {
  fontSize: FontSize;
  language: Language;
  simpleLanguageMode: boolean;
  setFontSize: (size: FontSize) => void;
  setLanguage: (lang: Language) => void;
  setSimpleLanguageMode: (on: boolean) => void;
  speak: (text: string) => void;
};

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

const FONT_CLASS: Record<FontSize, string> = {
  sm: "text-sm",
  md: "",
  lg: "text-lg",
};

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [fontSize, setFontSizeState] = useState<FontSize>(
    () => (localStorage.getItem("studz-font-size") as FontSize) || "md",
  );
  const [language, setLanguageState] = useState<Language>(
    () => (localStorage.getItem("studz-language") as Language) || "en",
  );
  const [simpleLanguageMode, setSimpleLanguageModeState] = useState(
    () => localStorage.getItem("studz-simple-language") === "true",
  );

  useEffect(() => {
    document.documentElement.dataset.fontSize = fontSize;
    localStorage.setItem("studz-font-size", fontSize);
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem("studz-language", language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem("studz-simple-language", String(simpleLanguageMode));
  }, [simpleLanguageMode]);

  const setFontSize = useCallback((size: FontSize) => setFontSizeState(size), []);
  const setLanguage = useCallback((lang: Language) => setLanguageState(lang), []);
  const setSimpleLanguageMode = useCallback(
    (on: boolean) => setSimpleLanguageModeState(on),
    [],
  );

  const speak = useCallback((text: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "fr" ? "fr-FR" : language === "rw" ? "rw-RW" : "en-US";
    window.speechSynthesis.speak(utterance);
  }, [language]);

  return (
    <AccessibilityContext.Provider
      value={{
        fontSize,
        language,
        simpleLanguageMode,
        setFontSize,
        setLanguage,
        setSimpleLanguageMode,
        speak,
      }}
    >
      <div className={FONT_CLASS[fontSize]}>{children}</div>
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error("useAccessibility must be used within AccessibilityProvider");
  return ctx;
}
