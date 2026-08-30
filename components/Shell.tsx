"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import i18n from "@/i18n/config";

export function Shell({ children }: { children: ReactNode }) {
  const { t, i18n: i18nHook } = useTranslation();
  const locale = i18nHook.language.startsWith("ja") ? "ja" : "en";
  const links = [
    ["/", t("nav.board")],
    ["/scholarships", t("nav.money")],
    ["/schools", t("nav.schools")],
    ["/contacts", t("nav.emails")],
    ["/hunt", t("nav.hunt")],
    ["/letters", t("nav.letters")],
  ] as const;

  function setLocale(next: "en" | "ja") {
    localStorage.setItem("user-language", next);
    void i18n.changeLanguage(next);
  }

  return (
    <div className="min-h-screen">
      <header className="band site-header">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-5 py-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="hinomaru" aria-hidden>
              <svg viewBox="0 0 36 36" width="36" height="36">
                <circle cx="18" cy="18" r="18" fill="#ffffff" />
                <circle cx="18" cy="18" r="8" fill="#bc002d" />
              </svg>
            </span>
            <div>
              <p className="stamp">{t("nav.tag")}</p>
              <h1 className="logo font-display text-4xl tracking-wide">Japan Path</h1>
            </div>
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2">
            <nav className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 text-lg tracking-wide">
              {links.map(([href, label]) => (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ))}
            </nav>
            <div className="flex overflow-hidden rounded-full border-2 border-white text-sm" aria-label={t("nav.language")}>
              <button type="button" className={locale === "en" ? "bg-white px-2 py-0.5 text-[#bc002d]" : "px-2 py-0.5"} onClick={() => setLocale("en")}>
                EN
              </button>
              <button type="button" className={locale === "ja" ? "bg-white px-2 py-0.5 text-[#bc002d]" : "px-2 py-0.5"} onClick={() => setLocale("ja")}>
                日本語
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 pb-8">{children}</main>
    </div>
  );
}
