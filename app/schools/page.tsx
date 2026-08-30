"use client";

import { programs } from "@/lib/content";
import { useTranslation } from "react-i18next";

export default function SchoolsPage() {
  const { t } = useTranslation();
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl">{t("schools.title")}</h2>
      <p className="max-w-2xl text-sm text-ink/70">{t("schools.intro")}</p>
      {programs.map((program) => (
        <article key={program.id} className="card px-5 py-5">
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
    </div>
  );
}
