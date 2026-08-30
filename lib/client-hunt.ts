import { store } from "@/lib/storage";
import type { Finding, WatchItem } from "@/lib/types";

type HuntResponse = {
  emails?: string[];
  dates?: string[];
  signals?: string[];
  links?: string[];
  summary?: string;
  error?: string;
};

export async function huntOne(item: WatchItem): Promise<Finding | { error: string }> {
  const response = await fetch("/api/hunt", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: item.url, title: item.title }),
  });
  const data = (await response.json()) as HuntResponse;
  if (data.error) return { error: data.error };
  const finding: Finding = {
    at: new Date().toISOString(),
    title: item.title,
    url: item.url,
    summary: data.summary || "checked",
    emails: data.emails || [],
    dates: data.dates || [],
    signals: data.signals || [],
    links: data.links || [],
  };
  const collected = [...store.findings(), finding];
  store.saveFindings(collected);
  if (finding.emails.length) {
    const extras = [...store.extraContacts()];
    for (const email of finding.emails) {
      if (!extras.some((row) => row.email === email)) {
        extras.push({ name: email.split("@")[0], email, page: item.url });
      }
    }
    store.saveExtraContacts(extras);
  }
  if (finding.links?.length) {
    const seen = new Set(store.seen());
    const queue = store.queue();
    for (const link of finding.links) {
      if (seen.has(link) || queue.includes(link) || link === item.url) continue;
      queue.push(link);
    }
    store.saveQueue(queue);
  }
  return finding;
}

export function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
