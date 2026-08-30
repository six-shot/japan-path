"use client";

import { useEffect, useState } from "react";
import type { Finding, WatchItem } from "@/lib/types";
import { store } from "@/lib/storage";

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
      setLog((rows) => [...rows, `Reading ${item.title}`]);
      try {
        const response = await fetch("/api/hunt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: item.url, title: item.title }),
        });
        const data = (await response.json()) as HuntResponse;
        if (data.error) {
          setLog((rows) => [...rows, `Miss: ${item.title} — ${data.error}`]);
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
          setLog((rows) => [...rows, `OK: ${finding.summary}`]);
        }
      } catch (error) {
        setLog((rows) => [...rows, `Miss: ${item.title} — ${String(error)}`]);
      }
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
    setCurrent("");
    setRunning(false);
    setLog((rows) => [...rows, "Round finished."]);
  }

  return (
    <div className="space-y-4">
      <button
        disabled={running}
        onClick={huntAll}
        className="rounded-full bg-persimmon px-5 py-2 text-sm text-white disabled:opacity-50"
      >
        {running ? `Hunting ${current}…` : "Hunt all official pages"}
      </button>
      {log.length ? (
        <pre className="overflow-x-auto rounded-xl bg-ink p-4 text-xs text-washi">{log.join("\n")}</pre>
      ) : null}
      <div className="grid gap-3">
        {findings.map((item, index) => (
          <article key={`${item.at}-${index}`} className="rounded-xl bg-paper px-4 py-4 shadow-sm">
            <p className="stamp text-stamp">{item.at.slice(0, 16).replace("T", " ")}</p>
            <h3 className="mt-1 font-serif text-lg">{item.title}</h3>
            <p className="text-sm">{item.summary}</p>
            {item.emails.length ? <p className="mt-1 text-sm">{item.emails.join(", ")}</p> : null}
            {item.dates.length ? <p className="mt-1 text-sm text-ink/70">{item.dates.slice(0, 6).join(" · ")}</p> : null}
            <a className="mt-2 inline-block text-sm text-pine underline" href={item.url} target="_blank" rel="noreferrer">
              Open page
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
