"use client";

import { useEffect, useMemo, useState } from "react";
import { publicEmails } from "@/lib/content";
import { PullBox } from "@/components/PullBox";
import { Pager, pageRows } from "@/components/Pager";
import { LIVE_EVENT, latestEmails, store } from "@/lib/storage";
import { useTranslation } from "react-i18next";

export default function ContactsPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [live, setLive] = useState(latestEmails(80));
  const [extra, setExtra] = useState(store.extraContacts());

  useEffect(() => {
    const refresh = () => {
      setLive(latestEmails(80));
      setExtra(store.extraContacts());
    };
    refresh();
    window.addEventListener(LIVE_EVENT, refresh);
    return () => window.removeEventListener(LIVE_EVENT, refresh);
  }, []);

  const all = useMemo(() => {
    const rows = [
      ...publicEmails.map((item) => ({
        key: item.email,
        name: item.name,
        email: item.email,
        page: item.page,
        title: item.title,
        notes: item.notes,
      })),
      ...live
        .filter((row) => !publicEmails.some((item) => item.email === row.email))
        .map((row) => ({
          key: row.email,
          name: row.email.split("@")[0],
          email: row.email,
          page: row.url,
          title: row.title,
          notes: t("emails.liveNote"),
        })),
      ...extra
        .filter((row) => !publicEmails.some((item) => item.email === row.email) && !live.some((item) => item.email === row.email))
        .map((row) => ({
          key: row.email,
          name: row.name,
          email: row.email,
          page: row.page,
          title: t("emails.savedFromPages"),
          notes: "",
        })),
    ];
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => `${row.name} ${row.email} ${row.title} ${row.notes}`.toLowerCase().includes(q));
  }, [extra, live, query, t]);

  const { rows, pages, current } = pageRows(all, page);

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-2xl md:text-3xl">{t("emails.title")}</h2>
      <p className="max-w-2xl text-sm text-ink/70">{t("emails.intro")}</p>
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
      {rows.map((item) => (
        <article key={item.key} className="card px-4 py-4 md:px-5">
          <p className="stamp text-stamp">{item.title}</p>
          <h3 className="mt-1 font-serif text-lg">{item.name}</h3>
          <a className="ink-link mt-2 block break-all text-sm underline" href={`mailto:${item.email}`}>
            {item.email}
          </a>
          <a className="ink-link mt-1 block text-sm underline" href={item.page} target="_blank" rel="noreferrer">
            {t("emails.sourcePage")}
          </a>
          {item.notes ? <p className="mt-2 text-sm text-ink/70">{item.notes}</p> : null}
        </article>
      ))}
      <Pager page={current} pages={pages} total={all.length} onChange={setPage} />
      <PullBox />
    </div>
  );
}
