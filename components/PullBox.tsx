"use client";

import { useEffect, useState } from "react";
import { store } from "@/lib/storage";
import { useTranslation } from "react-i18next";

type Result = { emails?: string[]; dates?: string[]; summary?: string; error?: string; url?: string };

export function PullBox() {
  const { t } = useTranslation();
  const [url, setUrl] = useState("https://www.jsk.t.u-tokyo.ac.jp/");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [saved, setSaved] = useState<{ name: string; email: string; page: string }[]>([]);

  useEffect(() => {
    setSaved(store.extraContacts());
  }, []);

  async function pull() {
    setBusy(true);
    setResult(null);
    const response = await fetch("/api/hunt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, title: url }),
    });
    const data = (await response.json()) as Result;
    setResult(data);
    if (data.emails?.length) {
      const next = [...store.extraContacts()];
      for (const email of data.emails) {
        if (!next.some((row) => row.email === email)) {
          next.push({ name: email.split("@")[0], email, page: url });
        }
      }
      store.saveExtraContacts(next);
      setSaved(next);
    }
    setBusy(false);
  }

  return (
    <section className="card px-5 py-5">
      <h3 className="font-serif text-xl">{t("emails.pullTitle")}</h3>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
        <button disabled={busy} onClick={pull} className="btn-red w-full shrink-0 rounded-lg px-4 py-2 text-sm disabled:opacity-50 sm:w-auto">
          {busy ? t("emails.reading") : t("emails.readPage")}
        </button>
      </div>
      {result?.error ? <p className="mt-3 text-sm text-stamp">{result.error}</p> : null}
      {result?.emails ? (
        <div className="mt-3 text-sm">
          <p>{result.summary}</p>
          <ul className="mt-2 space-y-1">
            {result.emails.map((email) => (
              <li key={email}>
                <a className="ink-link underline" href={`mailto:${email}`}>
                  {email}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {saved.length ? (
        <div className="mt-4">
          <p className="stamp text-pine">{t("emails.savedFromPages")}</p>
          <ul className="mt-2 space-y-1 text-sm">
            {saved.map((row) => (
              <li key={row.email} className="break-all">
                {row.email} · {row.page}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
