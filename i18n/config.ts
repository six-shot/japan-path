"use client";

import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import commonEN from "./locales/en/common.json";
import commonJA from "./locales/ja/common.json";

export const supportedLngs = ["en", "ja"] as const;
export type Locale = (typeof supportedLngs)[number];

function readStoredLanguage(): Locale {
  if (typeof window === "undefined") return "en";
  const stored = localStorage.getItem("user-language") || localStorage.getItem("japan-path-locale");
  if (stored === "en" || stored === "ja") return stored;
  return "en";
}

const userLanguageDetector = {
  name: "userLanguageDetector",
  lookup(): string {
    return readStoredLanguage();
  },
  cacheUserLanguage(language: string): void {
    if (typeof window === "undefined") return;
    const baseLanguage = language.split("-")[0];
    if (baseLanguage === "en" || baseLanguage === "ja") {
      localStorage.setItem("user-language", baseLanguage);
    }
  },
};

const languageDetector = new LanguageDetector();
languageDetector.addDetector(userLanguageDetector);

if (!i18n.isInitialized) {
  void i18n.use(languageDetector).use(initReactI18next).init({
    resources: {
      en: { common: commonEN },
      ja: { common: commonJA },
    },
    fallbackLng: "en",
    debug: false,
    load: "languageOnly",
    supportedLngs: [...supportedLngs],
    nonExplicitSupportedLngs: false,
    detection: {
      order: ["userLanguageDetector", "localStorage", "htmlTag"],
      caches: ["localStorage"],
      lookupLocalStorage: "user-language",
    },
    defaultNS: "common",
    ns: ["common"],
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });
}

export default i18n;
