"use client";

import { contacts } from "@/lib/content";
import { PullBox } from "@/components/PullBox";
import { useTranslation } from "react-i18next";

export default function ContactsPage() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl">{t("emails.title")}</h2>
      <p className="max-w-2xl text-sm text-ink/70">{t("emails.intro")}</p>
      {contacts.map((item) => (
        <article key={item.id} className="card px-5 py-4">
          <h3 className="font-serif text-lg">{item.name}</h3>
          <p className="text-sm text-ink/70">
            {item.role} · {item.organization}
          </p>
          <a className="ink-link mt-1 block text-sm underline" href={`mailto:${item.email}`}>
            {item.email}
          </a>
          {item.page ? (
            <a className="ink-link mt-1 block text-sm underline" href={item.page} target="_blank" rel="noreferrer">
              {t("emails.sourcePage")}
            </a>
          ) : null}
          <p className="mt-2 text-sm text-ink/70">{item.notes}</p>
        </article>
      ))}
      <PullBox />
    </div>
  );
}
