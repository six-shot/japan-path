import type { Scholarship } from "./types";

export type Ranked = Scholarship & {
  dueIn: number | null;
  openIn: number | null;
  urgency: "today" | "soon" | "upcoming" | "later" | "watch" | "passed";
};

export function daysUntil(value: string | null | undefined, today = new Date()): number | null {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((target.getTime() - start.getTime()) / 86400000);
}

export function urgencyOf(days: number | null): Ranked["urgency"] {
  if (days === null) return "watch";
  if (days < 0) return "passed";
  if (days <= 3) return "today";
  if (days <= 14) return "soon";
  if (days <= 45) return "upcoming";
  return "later";
}

export function rankScholarships(items: Scholarship[], today = new Date()): Ranked[] {
  const order = { today: 0, soon: 1, upcoming: 2, later: 3, watch: 4, passed: 5 };
  return items
    .map((item) => {
      const dueIn = daysUntil(item.deadline, today);
      const openIn = daysUntil(item.opens, today);
      const due = urgencyOf(dueIn);
      const opening = urgencyOf(openIn);
      let urgency = due;
      if (!["today", "soon"].includes(due) && ["today", "soon"].includes(opening) && due !== "passed") {
        urgency = opening;
      }
      return { ...item, dueIn, openIn, urgency };
    })
    .sort((a, b) => {
      const nearby = (row: Ranked) => {
        const vals = [row.dueIn, row.openIn].filter((n): n is number => n !== null);
        return vals.length ? Math.min(...vals) : 9999;
      };
      return order[a.urgency] - order[b.urgency] || nearby(a) - nearby(b);
    });
}

export function nextActions(
  items: Scholarship[],
  followups: string[] = [],
  copy?: { honjo: string; tcens: string; apply: string; window: string; emailProfs: string },
): string[] {
  const today = new Date();
  const ranked = rankScholarships(items, today);
  const actions: string[] = [];
  const honjo = daysUntil("2026-09-01", today);
  const text = copy || {
    honjo: "Honjo opens 1 Sep 2026 — apply at entry.hisf.or.jp by 31 Oct.",
    tcens: "UTokyo T-cens (1–2 Sep) only if you already passed the 2026 embassy exam.",
    apply: "Apply",
    window: "Window opening",
    emailProfs: "Email robotics professors now for MEXT university recommendation. Embassy 2027 is closed.",
  };
  if (honjo !== null && honjo >= -1 && honjo <= 7) {
    actions.push(text.honjo);
  }
  for (const row of ranked) {
    if (row.id === "utokyo-tcens-mext-2027") {
      if (row.urgency === "today" || row.urgency === "soon") {
        actions.push(text.tcens);
      }
      continue;
    }
    if ((row.urgency === "today" || row.urgency === "soon") && row.dueIn !== null && row.dueIn <= 14 && row.deadline) {
      actions.push(`${text.apply}: ${row.name} by ${row.deadline}.`);
    } else if (row.openIn !== null && row.openIn >= 0 && row.openIn <= 7) {
      actions.push(`${text.window}: ${row.name} on ${row.opens}.`);
    }
  }
  const month = today.getMonth() + 1;
  if ([8, 9, 10, 11].includes(month)) {
    actions.push(text.emailProfs);
  }
  actions.push(...followups.slice(0, 3));
  return [...new Set(actions)].slice(0, 8);
}
