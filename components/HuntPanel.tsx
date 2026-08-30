"use client";

import { useEffect, useMemo, useState } from "react";
import type { Finding, WatchItem } from "@/lib/types";
import { huntOne, wait } from "@/lib/client-hunt";
import { Pager, pageRows } from "@/components/Pager";
import { LIVE_EVENT, store } from "@/lib/storage";
import { useTranslation } from "react-i18next";

export function HuntPanel({ items }: { items: WatchItem[] }) {
  const { t } = useTranslation();
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [current, setCurrent] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const refresh = () => setFindings([...store.findings()].reverse());
    refresh();
    window.addEventListener(LIVE_EVENT, refresh);
    return () => window.removeEventListener(LIVE_EVENT, refresh);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return findings;
    return findings.filter((item) =>
      [item.title, item.summary, item.url, item.emails.join(" "), item.dates.join(" ")].join(" ").toLowerCase().includes(q),
    );
  }, [findings, query]);

  const { rows, pages, current: currentPage } = pageRows(filtered, page);

  useEffect(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 3) return;
    const matches = items.filter((item) => `${item.title} ${item.url} ${item.why || ""}`.toLowerCase().includes(q));
    if (!matches.length) return;
    const queued = store.queue();
    for (const item of matches) {
      if (!queued.includes(item.url) && !store.seen().includes(item.url)) queued.push(item.url);
    }
    store.saveQueue(queued);
  }, [items, query]);

  async function huntAll() {
    setRunning(true);
    setLog([]);
    const q = query.trim().toLowerCase();
    const targets = q
      ? items.filter((item) => `${item.title} ${item.url} ${item.why || ""}`.toLowerCase().includes(q))
      : items;
    const list = targets.length ? targets : items;
    if ("Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
    for (const item of list) {
      setCurrent(item.title);
      setLog((rows) => [...rows, t("hunt.readingItem", { name: item.title })]);
      try {
        const result = await huntOne(item);
        if ("error" in result) {
          setLog((rows) => [...rows, t("hunt.miss", { name: item.title, error: result.error })]);
        } else {
          setLog((rows) => [...rows, t("hunt.ok", { summary: result.summary })]);
        }
      } catch (error) {
        setLog((rows) => [...rows, t("hunt.miss", { name: item.title, error: String(error) })]);
      }
      await wait(2000);
    }
    setCurrent("");
    setRunning(false);
    setLog((rows) => [...rows, t("hunt.roundFinished")]);
  }

  return (
    <div className="space-y-4">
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
      {query.trim().length >= 3 ? <p className="text-sm text-ink/60">{t("search.hunting")}</p> : null}
      <button
        disabled={running}
        onClick={huntAll}
        className="btn-red w-full rounded-md px-5 py-2 text-sm disabled:opacity-50 sm:w-auto"
      >
        {running ? t("hunt.huntingOf", { name: current }) : t("hunt.huntAll")}
      </button>
      {log.length ? (
        <pre className="band overflow-x-auto rounded-md p-4 text-xs">{log.join("\n")}</pre>
      ) : null}
      <div className="grid gap-3">
        {rows.map((item, index) => (
          <article key={`${item.at}-${index}`} className="card px-4 py-4">
            <p className="stamp text-stamp">{item.at.slice(0, 16).replace("T", " ")}</p>
            <h3 className="mt-1 font-serif text-lg">{item.title}</h3>
            <p className="text-sm">{item.summary}</p>
            {item.emails.length ? <p className="mt-1 break-all text-sm">{item.emails.join(", ")}</p> : null}
            {item.dates.length ? <p className="mt-1 text-sm text-ink/70">{item.dates.slice(0, 6).join(" · ")}</p> : null}
            <a className="ink-link mt-2 inline-block text-sm underline" href={item.url} target="_blank" rel="noreferrer">
              {t("hunt.openPage")}
            </a>
          </article>
        ))}
      </div>
      <Pager page={currentPage} pages={pages} total={filtered.length} onChange={setPage} />
    </div>
  );
}
