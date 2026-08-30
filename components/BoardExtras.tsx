"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { store } from "@/lib/storage";

export function BoardExtras() {
  const { t } = useTranslation();
  const [followups, setFollowups] = useState<string[]>([]);
  const [finds, setFinds] = useState(0);

  useEffect(() => {
    const refresh = () => {
      const mail = store.mail().filter((row) => !row.replied);
      const now = Date.now();
      setFollowups(
        mail
          .filter((row) => now - Date.parse(row.sentAt) > 14 * 86400000)
          .map((row) => t("board.followUpLine", { name: row.name, to: row.to, subject: row.subject })),
      );
      setFinds(store.findings().length);
    };
    refresh();
    window.addEventListener("japan-path-live", refresh);
    return () => window.removeEventListener("japan-path-live", refresh);
  }, [t]);

  if (!followups.length && !finds) return null;

  return (
    <section className="grid gap-3 md:grid-cols-2">
      <div className="card px-4 py-4">
        <p className="stamp text-stamp">{t("board.lettersWaiting")}</p>
        {followups.length ? (
          <ul className="mt-2 space-y-1 text-sm">
            {followups.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink/60">{t("board.noFollowups")}</p>
        )}
      </div>
      <div className="card px-4 py-4">
        <p className="stamp text-pine">{t("board.huntLog")}</p>
        <p className="mt-2 text-sm">{t("board.findings", { count: finds })}</p>
      </div>
    </section>
  );
}
