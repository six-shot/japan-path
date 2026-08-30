"use client";

import { useEffect, useState } from "react";
import { store } from "@/lib/storage";

export function BoardExtras() {
  const [followups, setFollowups] = useState<string[]>([]);
  const [finds, setFinds] = useState(0);

  useEffect(() => {
    const mail = store.mail().filter((row) => !row.replied);
    const now = Date.now();
    setFollowups(
      mail
        .filter((row) => now - Date.parse(row.sentAt) > 14 * 86400000)
        .map((row) => `Follow up: ${row.name} <${row.to}> — ${row.subject}`),
    );
    setFinds(store.findings().length);
  }, []);

  if (!followups.length && !finds) return null;

  return (
    <section className="grid gap-3 md:grid-cols-2">
      <div className="rounded-xl bg-paper px-4 py-4 shadow-sm">
        <p className="stamp text-stamp">Letters waiting</p>
        {followups.length ? (
          <ul className="mt-2 space-y-1 text-sm">
            {followups.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink/60">No overdue follow-ups.</p>
        )}
      </div>
      <div className="rounded-xl bg-paper px-4 py-4 shadow-sm">
        <p className="stamp text-pine">Hunt log</p>
        <p className="mt-2 text-sm">{finds} saved finding{finds === 1 ? "" : "s"}.</p>
      </div>
    </section>
  );
}
