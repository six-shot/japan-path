"use client";

import { useMemo, useState } from "react";
import { rankScholarships } from "@/lib/calendar";
import { scholarships } from "@/lib/content";
import { Pager, pageRows } from "@/components/Pager";
import { useTranslation } from "react-i18next";

export default function ScholarshipsPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const ranked = rankScholarships(scholarships);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ranked;
    return ranked.filter((row) =>
      [row.name, row.kind, row.covers, row.who, row.notes, row.contact_email, row.deadline_note]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [ranked, query]);
  const { rows, pages, current } = pageRows(filtered, page);

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-2xl md:text-3xl">{t("scholarships.title")}</h2>
      <p className="max-w-2xl text-sm text-ink/70">{t("scholarships.intro")}</p>
      <input
        className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setPage(1);
        }}
        placeholder={t("search.placeholder")}
        aria-label={t("search.label")}
      />
      {rows.map((row) => (
        <article key={row.id} className={`card urgency-${row.urgency} px-4 py-4 md:px-5 md:py-5`}>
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
      <Pager page={current} pages={pages} total={filtered.length} onChange={setPage} />
    </div>
  );
}
