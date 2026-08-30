"use client";

import { useEffect, useState } from "react";
import type { Finding, WatchItem } from "@/lib/types";
import { store } from "@/lib/storage";
import { useTranslation } from "react-i18next";

type HuntResponse = {
  title?: string;
  url?: string;
  emails?: string[];
  dates?: string[];
  signals?: string[];
  summary?: string;
  error?: string;
};

export function HuntPanel({ items }: { items: WatchItem[] }) {
  const { t } = useTranslation();
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    setFindings(store.findings());
  }, []);

  async function huntAll() {
    setRunning(true);
    setLog([]);
    if ("Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
    const collected = [...store.findings()];
    for (const item of items) {
      setCurrent(item.title);
      setLog((rows) => [...rows, t("hunt.readingItem", { name: item.title })]);
      try {
        const response = await fetch("/api/hunt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: item.url, title: item.title }),
        });
        const data = (await response.json()) as HuntResponse;
        if (data.error) {
          setLog((rows) => [...rows, t("hunt.miss", { name: item.title, error: data.error })]);
        } else {
          const finding: Finding = {
            at: new Date().toISOString(),
            title: item.title,
            url: item.url,
            summary: data.summary || "checked",
            emails: data.emails || [],
            dates: data.dates || [],
            signals: data.signals || [],
          };
          collected.push(finding);
          store.saveFindings(collected);
          setFindings([...collected].reverse());
          if (finding.emails.length || finding.signals.includes("window just opened")) {
            if (Notification.permission === "granted") {
              new Notification("Japan hunt", { body: finding.summary });
            }
          }
          setLog((rows) => [...rows, t("hunt.ok", { summary: finding.summary })]);
        }
      } catch (error) {
        setLog((rows) => [...rows, t("hunt.miss", { name: item.title, error: String(error) })]);
      }
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
    setCurrent("");
    setRunning(false);
    setLog((rows) => [...rows, t("hunt.roundFinished")]);
  }

  return (
    <div className="space-y-4">
      <button
        disabled={running}
        onClick={huntAll}
        className="btn-red rounded-full px-5 py-2 text-sm disabled:opacity-50"
      >
        {running ? t("hunt.huntingOf", { name: current }) : t("hunt.huntAll")}
      </button>
      {log.length ? (
        <pre className="band overflow-x-auto rounded-xl p-4 text-xs">{log.join("\n")}</pre>
      ) : null}
      <div className="grid gap-3">
        {findings.map((item, index) => (
          <article key={`${item.at}-${index}`} className="card px-4 py-4">
            <p className="stamp text-stamp">{item.at.slice(0, 16).replace("T", " ")}</p>
            <h3 className="mt-1 font-serif text-lg">{item.title}</h3>
            <p className="text-sm">{item.summary}</p>
            {item.emails.length ? <p className="mt-1 text-sm">{item.emails.join(", ")}</p> : null}
            {item.dates.length ? <p className="mt-1 text-sm text-ink/70">{item.dates.slice(0, 6).join(" · ")}</p> : null}
            <a className="ink-link mt-2 inline-block text-sm underline" href={item.url} target="_blank" rel="noreferrer">
              {t("hunt.openPage")}
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
