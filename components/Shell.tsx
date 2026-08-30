"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import { LiveSync } from "@/components/LiveSync";
import i18n from "@/i18n/config";

export function Shell({ children }: { children: ReactNode }) {
  const { t, i18n: i18nHook } = useTranslation();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const locale = i18nHook.language.startsWith("ja") ? "ja" : "en";
  const links = [
    ["/", t("nav.board")],
    ["/scholarships", t("nav.money")],
    ["/schools", t("nav.schools")],
    ["/contacts", t("nav.emails")],
    ["/recommend", t("nav.recommend")],
    ["/hunt", t("nav.hunt")],
    ["/letters", t("nav.letters")],
  ] as const;

  function setLocale(next: "en" | "ja") {
    localStorage.setItem("user-language", next);
    void i18n.changeLanguage(next);
  }

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const langToggle = (
    <div className="lang-toggle" aria-label={t("nav.language")}>
      <button type="button" className={locale === "en" ? "is-on" : undefined} onClick={() => setLocale("en")}>
        EN
      </button>
      <span aria-hidden>/</span>
      <button type="button" className={locale === "ja" ? "is-on" : undefined} onClick={() => setLocale("ja")}>
        日本語
      </button>
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-hidden">
      <LiveSync />
      <header className="site-header">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 md:px-5">
          <Link href="/" className="flex min-w-0 items-center gap-2">
            <span className="hinomaru" aria-hidden>
              <svg viewBox="0 0 36 36" width="28" height="28">
                <circle cx="18" cy="18" r="18" fill="#ffffff" />
                <circle cx="18" cy="18" r="8" fill="#bc002d" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="stamp hidden sm:block">{t("nav.tag")}</p>
              <h1 className="logo text-2xl leading-none md:text-3xl">Japan Path</h1>
            </div>
          </Link>
          <div className="hidden items-center justify-end gap-x-4 gap-y-2 md:flex">
            <nav className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-sm">
              {links.map(([href, label]) => (
                <Link key={href} href={href} className={pathname === href ? "underline" : undefined}>
                  {label}
                </Link>
              ))}
            </nav>
            {langToggle}
          </div>
          <div className="flex items-center gap-2 md:hidden">
            {langToggle}
            <button
              type="button"
              className="menu-btn"
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? t("nav.close") : t("nav.menu")}
            </button>
          </div>
        </div>
        {open ? (
          <nav id="mobile-nav" className="mobile-nav md:hidden">
            {links.map(([href, label]) => (
              <Link key={href} href={href} className={pathname === href ? "is-current" : undefined}>
                {label}
              </Link>
            ))}
          </nav>
        ) : null}
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 pb-10 md:px-5 md:pb-8">{children}</main>
    </div>
  );
}
