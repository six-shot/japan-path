import { contacts, huntExtra, programs, recommenders, watchlist } from "@/lib/content";
import type { WatchItem } from "@/lib/types";

export function livePages(): WatchItem[] {
  const items: WatchItem[] = [...watchlist, ...huntExtra];
  for (const program of programs) {
    if (program.admissions_url) {
      items.push({ id: `${program.id}-admissions`, title: `${program.university} admissions`, url: program.admissions_url });
    }
    if (program.faculty_url) {
      items.push({ id: `${program.id}-faculty`, title: `${program.university} faculty`, url: program.faculty_url });
    }
    for (const lab of program.labs || []) {
      items.push({ id: `${program.id}-${lab.name}`, title: lab.name, url: lab.url });
    }
  }
  for (const row of [...contacts, ...recommenders]) {
    if (row.page) items.push({ id: row.id, title: row.name, url: row.page });
  }
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.url)) return false;
    seen.add(item.url);
    return true;
  });
}
