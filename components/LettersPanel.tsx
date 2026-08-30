"use client";

import { useEffect, useState } from "react";
import { admissionsDraft, professorColdMessage, professorDraft } from "@/lib/drafts";
import { defaultProfile, store } from "@/lib/storage";
import type { Profile, SentMail } from "@/lib/types";
import { useTranslation } from "react-i18next";

export function LettersPanel() {
  const { t } = useTranslation();
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [person, setPerson] = useState("Okada");
  const [lab, setLab] = useState("JSK Lab");
  const [paper, setPaper] = useState("");
  const [university, setUniversity] = useState("The University of Tokyo");
  const [labUrl, setLabUrl] = useState("https://www.jsk.t.u-tokyo.ac.jp/");
  const [extra, setExtra] = useState("");
  const [draft, setDraft] = useState("");
  const [ready, setReady] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [usedModel, setUsedModel] = useState("");
  const [mail, setMail] = useState<SentMail[]>([]);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");

  useEffect(() => {
    setProfile(store.profile());
    setMail(store.mail());
    const saved = store.profile();
    const text = professorColdMessage(saved, person, lab, paper);
    setDraft(text);
    const subjectLine = text.match(/^Subject:\s*(.+)$/im)?.[1];
    if (subjectLine) setSubject(subjectLine.trim());
    fetch("/api/draft")
      .then((response) => response.json())
      .then((data: { ready?: boolean }) => setReady(Boolean(data.ready)))
      .catch(() => setReady(false));
  }, []);

  function saveProfile(next: Profile) {
    setProfile(next);
    store.saveProfile(next);
  }

  function useStatic(kind: "cold" | "professor" | "admissions") {
    const text =
      kind === "admissions"
        ? admissionsDraft(profile, university)
        : kind === "cold"
          ? professorColdMessage(profile, person, lab, paper)
          : professorDraft(profile, person, lab, paper, extra);
    setDraft(text);
    setUsedModel("");
    setError("");
    const subjectLine = text.match(/^Subject:\s*(.+)$/im)?.[1];
    if (subjectLine) setSubject(subjectLine.trim());
  }

  async function writeAi(kind: "professor" | "admissions") {
    setBusy(true);
    setError("");
    setUsedModel("");
    const response = await fetch("/api/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, profile, person, lab, university, paper, labUrl, extra }),
    });
    const data = (await response.json()) as { text?: string; model?: string; error?: string };
    if (!response.ok || !data.text) {
      setError(data.error || t("letters.couldNotWrite"));
      setBusy(false);
      return;
    }
    setDraft(data.text);
    setUsedModel(data.model || "");
    const subjectLine = data.text.match(/^Subject:\s*(.+)$/im)?.[1];
    if (subjectLine) setSubject(subjectLine.trim());
    setBusy(false);
  }

  function logSent() {
    if (!to || !subject) return;
    const row: SentMail = {
      id: `mail-${Date.now()}`,
      to,
      name: person,
      subject,
      kind: "professor",
      sentAt: new Date().toISOString(),
      replied: false,
    };
    const next = [...store.mail(), row];
    store.saveMail(next);
    setMail(next);
    setTo("");
  }

  function markReplied(id: string) {
    const next = store.mail().map((row) => (row.id === id ? { ...row, replied: true } : row));
    store.saveMail(next);
    setMail(next);
  }

  return (
    <div className="space-y-6">
      <section className="card grid gap-3 p-5 md:grid-cols-2">
        <Field label={t("letters.yourName")} value={profile.name} onChange={(name) => saveProfile({ ...profile, name })} />
        <Field label={t("letters.yourEmail")} value={profile.email} onChange={(email) => saveProfile({ ...profile, email })} />
        <Field label={t("letters.professorName")} value={person} onChange={setPerson} />
        <Field label={t("letters.labName")} value={lab} onChange={setLab} />
        <Field label={t("letters.university")} value={university} onChange={setUniversity} />
        <Field label={t("letters.paperRead")} value={paper} onChange={setPaper} />
        <div className="md:col-span-2">
          <Field label={t("letters.labPage")} value={labUrl} onChange={setLabUrl} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm">
            <span className="stamp text-ink/50">{t("letters.anythingElse")}</span>
            <input
              className="mt-1 w-full rounded-lg border border-black/10 px-3 py-2"
              value={extra}
              onChange={(event) => setExtra(event.target.value)}
              placeholder={t("letters.extraPlaceholder")}
            />
          </label>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-red w-full rounded-md px-4 py-2 text-sm sm:w-auto" onClick={() => useStatic("cold")}>
          {t("letters.coldMessage")}
        </button>
        <button className="w-full rounded-md border border-ink/20 px-4 py-2 text-sm sm:w-auto" onClick={() => useStatic("professor")}>
          {t("letters.professorTemplate")}
        </button>
        <button className="w-full rounded-md border border-ink/20 px-4 py-2 text-sm sm:w-auto" onClick={() => useStatic("admissions")}>
          {t("letters.admissionsTemplate")}
        </button>
        {ready ? (
          <>
            <button
              disabled={busy}
              className="btn-red rounded-md px-4 py-2 text-sm disabled:opacity-50"
              onClick={() => writeAi("professor")}
            >
              {busy ? t("letters.writing") : t("letters.aiProfessor")}
            </button>
            <button
              disabled={busy}
              className="rounded-md border border-persimmon/40 px-4 py-2 text-sm disabled:opacity-50"
              onClick={() => writeAi("admissions")}
            >
              {t("letters.aiAdmissions")}
            </button>
          </>
        ) : null}
      </div>
      {error ? <p className="text-sm text-stamp">{error}</p> : null}
      {usedModel ? <p className="stamp text-pine">{t("letters.writtenForLab")} · {usedModel}</p> : null}
      {draft ? (
        <textarea
          className="min-h-64 w-full rounded-xl border border-black/10 bg-paper p-3 font-sans text-sm leading-relaxed md:min-h-80 md:p-4"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
      ) : null}

      <section className="card p-5">
        <h3 className="font-serif text-xl">{t("letters.logSent")}</h3>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          <Field label={t("letters.to")} value={to} onChange={setTo} />
          <Field label={t("letters.subject")} value={subject} onChange={setSubject} />
        </div>
        <button className="btn-red mt-3 rounded-md px-4 py-2 text-sm" onClick={logSent}>
          {t("letters.saveTracker")}
        </button>
        <ul className="mt-4 space-y-2 text-sm">
          {mail.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-2">
              <span className="min-w-0 break-all">
                [{row.replied ? t("letters.replied") : t("letters.sent")}] {row.to} — {row.subject}
              </span>
              {!row.replied ? (
                <button className="ink-link underline" onClick={() => markReplied(row.id)}>
                  {t("letters.theyReplied")}
                </button>
              ) : null}
            </li>
          ))}
        </ul>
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
