"use client";

import { useState } from "react";
import { nextActions, rankScholarships } from "@/lib/calendar";
import { scholarships } from "@/lib/content";
import { BoardExtras } from "@/components/BoardExtras";
import { LivePulse } from "@/components/LivePulse";
import { Pager, pageRows } from "@/components/Pager";
import { useTranslation } from "react-i18next";
import Link from "next/link";

export default function Page() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const ranked = rankScholarships(scholarships);
  const { rows, pages, current } = pageRows(ranked, page);
  const actions = nextActions(scholarships, [], {
    honjo: t("actions.honjo"),
    tcens: t("actions.tcens"),
    apply: t("actions.apply"),
    window: t("actions.window"),
    emailProfs: t("actions.emailProfs"),
  });

  return (
    <div className="space-y-8">
      <section className="border-b border-black/10 pb-6">
        <p className="stamp">{t("hero.stamp")}</p>
        <h2 className="mt-2 max-w-3xl text-2xl leading-snug md:text-3xl">{t("hero.title")}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/70">{t("hero.body")}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link href="/hunt" className="btn-red">
            {t("hero.huntPages")}
          </Link>
          <Link href="/letters" className="btn-on-red-ghost">
            {t("hero.writeProfessor")}
          </Link>
        </div>
      </section>

      <section>
        <h3 className="font-serif text-xl">{t("board.doNext")}</h3>
        <ol className="mt-3 space-y-2">
          {actions.map((action) => (
            <li key={action} className="card px-4 py-3">
              {action}
            </li>
          ))}
        </ol>
      </section>

      <LivePulse />

      <BoardExtras />

      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h3 className="font-serif text-xl">{t("board.windows")}</h3>
          <Link href="/scholarships" className="ink-link text-sm underline">
            {t("board.allAwards")}
          </Link>
        </div>
        <div className="mt-3 grid gap-3">
          {rows.map((row) => (
            <article key={row.id} className={`card urgency-${row.urgency} px-4 py-4`}>
              <p className="stamp text-stamp">
                {t(`urgency.${row.urgency}`)} · {row.kind}
              </p>
              <h4 className="mt-1 font-serif text-lg">{row.name}</h4>
              <p className="mt-1 text-sm text-ink/70">{row.deadline_note}</p>
              <p className="mt-2 text-sm">
                {t("board.deadline")} {row.deadline || "—"}
                {row.dueIn !== null ? ` · ${row.dueIn} ${t("board.days")}` : ""}
                {row.contact_email ? ` · ${row.contact_email}` : ""}
              </p>
              <a className="ink-link mt-2 inline-block text-sm underline" href={row.url} target="_blank" rel="noreferrer">
                {t("board.officialPage")}
              </a>
            </article>
          ))}
        </div>
        <Pager page={current} pages={pages} total={ranked.length} onChange={setPage} />
      </section>
    </div>
  );
}
