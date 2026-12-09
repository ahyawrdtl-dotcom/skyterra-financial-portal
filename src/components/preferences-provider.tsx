"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { DICT, type Lang, type Theme } from "@/lib/i18n";

interface PreferencesContextValue {
  lang: Lang;
  theme: Theme;
  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
  toggleLang: () => void;
  toggleTheme: () => void;
  t: (typeof DICT)[Lang];
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("id");
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("skyterra_lang");
      if (savedLang === "en" || savedLang === "id") {
        setLangState(savedLang);
        document.documentElement.lang = savedLang;
      }
      const savedTheme = localStorage.getItem("skyterra_theme");
      if (savedTheme === "dark" || savedTheme === "light") {
        setThemeState(savedTheme);
        document.documentElement.classList.toggle("dark", savedTheme === "dark");
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem("skyterra_lang", next);
    } catch {
      // ignore
    }
  };

  const setTheme = (next: Theme) => {
    setThemeState(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("skyterra_theme", next);
    } catch {
      // ignore
    }
  };

  const toggleLang = () => setLang(lang === "id" ? "en" : "id");
  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  return (
    <PreferencesContext.Provider
      value={{ lang, theme, setLang, setTheme, toggleLang, toggleTheme, t: DICT[lang] }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used inside PreferencesProvider");
  }
  return ctx;
}
