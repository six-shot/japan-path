"use client";

import { rankScholarships } from "@/lib/calendar";
import { scholarships } from "@/lib/content";
import { useTranslation } from "react-i18next";

export default function ScholarshipsPage() {
  const { t } = useTranslation();
  const ranked = rankScholarships(scholarships);
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl">{t("scholarships.title")}</h2>
      <p className="max-w-2xl text-sm text-ink/70">{t("scholarships.intro")}</p>
      {ranked.map((row) => (
        <article key={row.id} className={`card urgency-${row.urgency} px-5 py-5`}>
          <p className="stamp text-stamp">
            {t(`urgency.${row.urgency}`)} · {row.kind}
          </p>
          <h3 className="mt-1 font-serif text-xl">{row.name}</h3>
          <p className="mt-2 text-sm">{row.deadline_note}</p>
          <p className="mt-2 text-sm text-ink/80">{row.covers}</p>
          <p className="mt-1 text-sm text-ink/80">{row.who}</p>
          <p className="mt-2 text-sm">
            {t("scholarships.opens")} {row.opens || "—"} · {t("scholarships.due")} {row.deadline || "—"}
            {row.dueIn !== null ? ` (${row.dueIn} ${t("board.days")})` : ""}
          </p>
          {row.contact_email ? <p className="mt-1 text-sm">{row.contact_email}</p> : null}
          <p className="mt-2 text-sm text-ink/70">{row.notes}</p>
          <a className="ink-link mt-3 inline-block text-sm underline" href={row.url} target="_blank" rel="noreferrer">
            {t("board.officialPage")}
          </a>
        </article>
      ))}
    </div>
  );
}
