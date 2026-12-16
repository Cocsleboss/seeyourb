"use client";

import { createContext, Fragment, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { languageChoice, loadLanguage, saveLanguageChoice, systemLanguage, type Language } from "@/lib/i18n";

interface LanguageContextValue {
  /** Active language. */
  language: Language;
  /** The user's choice, null = follow the browser. */
  choice: Language | null;
  setChoice: (lang: Language | null) => Promise<void>;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/** Renders the app once the texts are loaded; a new language remounts it. */
export function I18nProvider({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const [state, setState] = useState<{ language: Language; choice: Language | null } | null>(null);

  const apply = useCallback(async (choice: Language | null) => {
    const language = choice ?? systemLanguage();
    await loadLanguage(language);
    document.documentElement.lang = language;
    setState({ language, choice });
  }, []);

  useEffect(() => {
    apply(languageChoice()).catch(() => apply("fr"));
  }, [apply]);

  const setChoice = useCallback(
    async (lang: Language | null) => {
      await apply(lang);
      saveLanguageChoice(lang);
    },
    [apply]
  );

  if (!state) return <>{fallback}</>;
  return (
    <LanguageContext.Provider value={{ ...state, setChoice }}>
      <Fragment key={state.language}>{children}</Fragment>
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <I18nProvider>");
  return ctx;
}
