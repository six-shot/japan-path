import type { Finding, LiveStatus, Profile, Referee, SentMail } from "./types";

const KEYS = {
  mail: "japan-path-mail",
  findings: "japan-path-findings",
  profile: "japan-path-profile",
  extraContacts: "japan-path-contacts",
  live: "japan-path-live",
  referees: "japan-path-referees",
  queue: "japan-path-queue",
  seen: "japan-path-seen",
};

export const LIVE_EVENT = "japan-path-live";

export const defaultProfile: Profile = {
  name: "Okhuomon Ajayi",
  email: "okhuomonajayi54@gmail.com",
  country: "Nigeria",
  degree: "master's",
  field: "robotics",
  interests: "humanoid robots, robot learning, manipulation",
  school: "",
};

const defaultLive: LiveStatus = {
  running: false,
  lastAt: null,
  lastTitle: "",
  lastSummary: "",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function notifyLive() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(LIVE_EVENT));
}

export const store = {
  profile: () => read<Profile>(KEYS.profile, defaultProfile),
  saveProfile: (p: Profile) => write(KEYS.profile, p),
  mail: () => read<SentMail[]>(KEYS.mail, []),
  saveMail: (rows: SentMail[]) => write(KEYS.mail, rows),
  findings: () => read<Finding[]>(KEYS.findings, []),
  saveFindings: (rows: Finding[]) => {
    write(KEYS.findings, rows.slice(-500));
    notifyLive();
  },
  queue: () => read<string[]>(KEYS.queue, []),
  saveQueue: (rows: string[]) => write(KEYS.queue, rows.slice(0, 200)),
  seen: () => read<string[]>(KEYS.seen, []),
  saveSeen: (rows: string[]) => write(KEYS.seen, rows.slice(-400)),
  extraContacts: () => read<{ name: string; email: string; page: string }[]>(KEYS.extraContacts, []),
  saveExtraContacts: (rows: { name: string; email: string; page: string }[]) => write(KEYS.extraContacts, rows),
  live: () => read<LiveStatus>(KEYS.live, defaultLive),
  saveLive: (status: LiveStatus) => {
    write(KEYS.live, status);
    notifyLive();
  },
  referees: () => read<Referee[]>(KEYS.referees, []),
  saveReferees: (rows: Referee[]) => write(KEYS.referees, rows),
};

export function latestEmails(limit = 80) {
  const seen = new Set<string>();
  const rows: { email: string; title: string; url: string; at: string }[] = [];
  for (const finding of [...store.findings()].reverse()) {
    for (const email of finding.emails) {
      if (seen.has(email)) continue;
      seen.add(email);
      rows.push({ email, title: finding.title, url: finding.url, at: finding.at });
      if (rows.length >= limit) return rows;
    }
  }
  return rows;
}

export function latestDates(limit = 12) {
  const rows: { date: string; title: string; url: string; at: string }[] = [];
  const seen = new Set<string>();
  for (const finding of [...store.findings()].reverse()) {
    for (const date of finding.dates) {
      const key = `${finding.url}:${date}`;
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({ date, title: finding.title, url: finding.url, at: finding.at });
      if (rows.length >= limit) return rows;
    }
  }
  return rows;
}
