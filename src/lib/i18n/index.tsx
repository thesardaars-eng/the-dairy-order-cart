import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { en, ur, type Dictionary } from "./dictionary";

export type Lang = "en" | "ur";
const STORAGE_KEY = "dairy-co-lang";

type I18n = {
  lang: Lang;
  dir: "ltr" | "rtl";
  t: Dictionary;
  setLang: (lang: Lang) => void;
  toggle: () => void;
  /** Picks the English or Urdu value of a bilingual record. */
  pick: (enValue: string, urValue: string) => string;
};

const I18nContext = createContext<I18n | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  // The server always renders English; the saved choice is applied after mount.
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "ur") setLangState("ur");
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const value = useMemo<I18n>(
    () => ({
      lang,
      dir: lang === "ur" ? "rtl" : "ltr",
      t: lang === "ur" ? ur : en,
      setLang,
      toggle: () => setLang(lang === "ur" ? "en" : "ur"),
      pick: (enValue, urValue) => (lang === "ur" ? urValue : enValue),
    }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside LanguageProvider");
  return ctx;
}
