"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import {
  Language,
  translations,
  Translations,
} from "@/lib/translations";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

const STORAGE_KEY = "br_lang";

function isLanguage(value: string | null): value is Language {
  return value === "en" || value === "tk" || value === "ru";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLanguage(saved)) {
      setLanguage(saved);
    }
  }, []);

  const changeLanguage = useCallback(
    (lang: Language) => {
      setLanguage(lang);
      if (isClient) {
        localStorage.setItem(STORAGE_KEY, lang);
      }
    },
    [isClient],
  );

  const value = useMemo(
    () => ({
      language,
      setLanguage: changeLanguage,
      t: translations[language],
    }),
    [language, changeLanguage],
  );

  if (!isClient) {
    return (
      <LanguageContext.Provider
        value={{
          language: "en",
          setLanguage: () => {},
          t: translations.en,
        }}
      >
        {children}
      </LanguageContext.Provider>
    );
  }

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
