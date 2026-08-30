"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { recommenders } from "@/lib/content";
import { latestEmails, store } from "@/lib/storage";
import type { Referee } from "@/lib/types";

export default function RecommendPage() {
  const { t } = useTranslation();
  const [referees, setReferees] = useState<Referee[]>([]);
  const [liveMail, setLiveMail] = useState(latestEmails());
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Lecturer");
  const [org, setOrg] = useState("");

  useEffect(() => {
    setReferees(store.referees());
    const refresh = () => setLiveMail(latestEmails());
    refresh();
    window.addEventListener("japan-path-live", refresh);
    return () => window.removeEventListener("japan-path-live", refresh);
  }, []);

  function addReferee() {
    if (!name || !email) return;
    const next = [...store.referees(), { id: `ref-${Date.now()}`, name, email, role, org }];
    store.saveReferees(next);
    setReferees(next);
    setName("");
    setEmail("");
  }

  function removeReferee(id: string) {
    const next = store.referees().filter((row) => row.id !== id);
    store.saveReferees(next);
    setReferees(next);
  }

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-2xl md:text-3xl">{t("recommend.title")}</h2>
      <p className="max-w-2xl text-sm text-ink/70">{t("recommend.intro")}</p>

      <section className="card p-5">
        <h3 className="font-serif text-xl">{t("recommend.yourRefs")}</h3>
        <p className="mt-1 text-sm text-ink/70">{t("recommend.yourRefsIntro")}</p>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          <Field label={t("recommend.refName")} value={name} onChange={setName} />
          <Field label={t("recommend.refEmail")} value={email} onChange={setEmail} />
          <Field label={t("recommend.refRole")} value={role} onChange={setRole} />
          <Field label={t("recommend.refOrg")} value={org} onChange={setOrg} />
        </div>
        <button className="btn-red mt-3 rounded-md px-4 py-2 text-sm" onClick={addReferee}>
          {t("recommend.saveRef")}
        </button>
        <ul className="mt-4 space-y-2 text-sm">
          {referees.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-2">
              <span>
                {row.name} · {row.role}
                {row.org ? ` · ${row.org}` : ""} ·{" "}
                <a className="ink-link underline" href={`mailto:${row.email}`}>
                  {row.email}
                </a>
              </span>
              <button className="ink-link underline" onClick={() => removeReferee(row.id)}>
                {t("recommend.remove")}
              </button>
            </li>
          ))}
        </ul>
      </section>

      {recommenders.map((item) => (
        <article key={item.id} className="card px-5 py-4">
          <p className="stamp text-stamp">{item.role}</p>
          <h3 className="mt-1 font-serif text-lg">{item.name}</h3>
          <p className="text-sm text-ink/70">{item.organization}</p>
          <p className="mt-2 text-sm">{item.helps}</p>
          {item.email ? (
            <a className="ink-link mt-2 block text-sm underline" href={`mailto:${item.email}`}>
              {item.email}
            </a>
          ) : (
            <p className="mt-2 text-sm text-ink/60">{t("recommend.noPublicEmail")}</p>
          )}
          {item.page ? (
            <a className="ink-link mt-1 block text-sm underline" href={item.page} target="_blank" rel="noreferrer">
              {t("emails.sourcePage")}
            </a>
          ) : null}
          {item.notes ? <p className="mt-2 text-sm text-ink/70">{item.notes}</p> : null}
        </article>
      ))}

      <section className="card px-5 py-4">
        <h3 className="font-serif text-xl">{t("recommend.liveTitle")}</h3>
        <p className="mt-1 text-sm text-ink/70">{t("recommend.liveIntro")}</p>
        {liveMail.length ? (
          <ul className="mt-3 space-y-2 text-sm">
            {liveMail.map((row) => (
              <li key={row.email}>
                <a className="ink-link underline" href={`mailto:${row.email}`}>
                  {row.email}
                </a>
                <span className="text-ink/60">
                  {" "}
                  · {row.title}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-ink/60">{t("recommend.liveEmpty")}</p>
        )}
      </section>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="stamp text-ink/50">{label}</span>
      <input className="mt-1 w-full rounded-lg border border-black/10 px-3 py-2" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
