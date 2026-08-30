"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { LIVE_EVENT, latestDates, latestEmails, store } from "@/lib/storage";
import type { LiveStatus } from "@/lib/types";

export function LivePulse() {
  const { t } = useTranslation();
  const [live, setLive] = useState<LiveStatus>(store.live());
  const [emails, setEmails] = useState(latestEmails(8));
  const [dates, setDates] = useState(latestDates(8));

  useEffect(() => {
    const refresh = () => {
      setLive(store.live());
      setEmails(latestEmails(8));
      setDates(latestDates(8));
    };
    refresh();
    window.addEventListener(LIVE_EVENT, refresh);
    return () => window.removeEventListener(LIVE_EVENT, refresh);
  }, []);

  const when = live.lastAt ? live.lastAt.slice(0, 16).replace("T", " ") : t("live.never");

  return (
    <section className="card px-5 py-4">
      <p className="stamp text-stamp">{live.running ? t("live.checking") : t("live.ready")}</p>
      <h3 className="mt-1 font-serif text-xl">{t("live.title")}</h3>
      <p className="mt-1 text-sm text-ink/70">
        {t("live.last")}: {when}
        {live.lastTitle ? ` · ${live.lastTitle}` : ""}
        {live.lastSummary ? ` · ${live.lastSummary}` : ""}
      </p>
      {dates.length ? (
        <div className="mt-3">
          <p className="stamp text-stamp">{t("live.dates")}</p>
          <ul className="mt-1 space-y-1 text-sm">
            {dates.map((row) => (
              <li key={`${row.url}-${row.date}`}>
                {row.date} · {row.title}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {emails.length ? (
        <div className="mt-3">
          <p className="stamp text-stamp">{t("live.emails")}</p>
          <ul className="mt-1 space-y-1 text-sm">
            {emails.map((row) => (
              <li key={row.email}>
                <a className="ink-link underline" href={`mailto:${row.email}`}>
                  {row.email}
                </a>
                <span className="text-ink/60"> · {row.title}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-3 text-sm text-ink/60">{t("live.waiting")}</p>
      )}
    </section>
  );
}
