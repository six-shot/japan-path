import type { Finding, Profile, SentMail } from "./types";

const KEYS = {
  mail: "japan-path-mail",
  findings: "japan-path-findings",
  profile: "japan-path-profile",
  extraContacts: "japan-path-contacts",
};

export const defaultProfile: Profile = {
  name: "Okhuomon Ajayi",
  email: "okhuomonajayi54@gmail.com",
  country: "Nigeria",
  degree: "master's",
  field: "robotics",
  interests: "humanoid robots, robot learning, manipulation",
  school: "",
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

export const store = {
  profile: () => read<Profile>(KEYS.profile, defaultProfile),
  saveProfile: (p: Profile) => write(KEYS.profile, p),
  mail: () => read<SentMail[]>(KEYS.mail, []),
  saveMail: (rows: SentMail[]) => write(KEYS.mail, rows),
  findings: () => read<Finding[]>(KEYS.findings, []),
  saveFindings: (rows: Finding[]) => write(KEYS.findings, rows.slice(-200)),
  extraContacts: () => read<{ name: string; email: string; page: string }[]>(KEYS.extraContacts, []),
  saveExtraContacts: (rows: { name: string; email: string; page: string }[]) => write(KEYS.extraContacts, rows),
};
