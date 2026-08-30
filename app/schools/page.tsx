"use client";

import { useMemo, useState } from "react";
import { programs } from "@/lib/content";
import { Pager, pageRows } from "@/components/Pager";
import { useTranslation } from "react-i18next";

export default function SchoolsPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return programs;
    return programs.filter((program) =>
      [program.university, program.school, program.focus, program.admissions_email, program.intl_email, program.notes]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [query]);
  const { rows, pages, current } = pageRows(filtered, page);

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-2xl md:text-3xl">{t("schools.title")}</h2>
      <p className="max-w-2xl text-sm text-ink/70">{t("schools.intro")}</p>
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
      {rows.map((program) => (
        <article key={program.id} className="card px-4 py-4 md:px-5 md:py-5">
          <h3 className="font-serif text-xl">{program.university}</h3>
          <p className="text-sm text-ink/70">{program.school}</p>
          <p className="mt-2 text-sm">{program.focus}</p>
          {program.admissions_email ? (
            <p className="mt-2 text-sm">
              {t("schools.admissions")}: {program.admissions_email}
            </p>
          ) : null}
          {program.intl_email ? (
            <p className="text-sm">
              {t("schools.international")}: {program.intl_email}
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            {program.admissions_url ? (
              <a className="ink-link underline" href={program.admissions_url} target="_blank" rel="noreferrer">
                {t("schools.admissions")}
              </a>
            ) : null}
            {program.faculty_url ? (
              <a className="ink-link underline" href={program.faculty_url} target="_blank" rel="noreferrer">
                {t("schools.faculty")}
              </a>
            ) : null}
            {program.contact_form ? (
              <a className="ink-link underline" href={program.contact_form} target="_blank" rel="noreferrer">
                {t("schools.contactForm")}
              </a>
            ) : null}
          </div>
          {program.labs?.map((lab) => (
            <p key={lab.url} className="mt-2 text-sm">
              {t("schools.lab")}:{" "}
              <a className="ink-link underline" href={lab.url} target="_blank" rel="noreferrer">
                {lab.name}
              </a>
              {lab.note ? ` — ${lab.note}` : ""}
            </p>
          ))}
          {program.notes ? <p className="mt-2 text-sm text-ink/70">{program.notes}</p> : null}
        </article>
      ))}
      <Pager page={current} pages={pages} total={filtered.length} onChange={setPage} />
    </div>
  );
}
