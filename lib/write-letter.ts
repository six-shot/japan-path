import type { Profile } from "./types";
import { hostAllowed } from "./allowlist";
import { visibleText } from "./extract";

export type DraftKind = "professor" | "admissions";

export type DraftRequest = {
  kind: DraftKind;
  profile: Profile;
  person: string;
  lab: string;
  university: string;
  paper: string;
  labUrl?: string;
  extra?: string;
};

function credentials() {
  if (process.env.GROQ_API_KEY) {
    return {
      key: process.env.GROQ_API_KEY,
      url: "https://api.groq.com/openai/v1/chat/completions",
      model: process.env.OPENAI_MODEL || "llama-3.3-70b-versatile",
    };
  }
  if (process.env.OPENAI_API_KEY) {
    return {
      key: process.env.OPENAI_API_KEY,
      url: `${process.env.OPENAI_BASE_URL || "https://api.openai.com/v1"}/chat/completions`,
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    };
  }
  return null;
}

export function aiConfigured() {
  return Boolean(credentials());
}

async function labNotes(url?: string): Promise<string> {
  if (!url || !hostAllowed(url)) return "";
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "JapanPath/1.0 (personal academic planning)",
        Accept: "text/html",
      },
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });
    if (!response.ok) return "";
    return visibleText(await response.text()).slice(0, 3500);
  } catch {
    return "";
  }
}

function systemPrompt() {
  return `You write short academic inquiry emails to Japanese robotics professors and graduate admissions offices.

Rules:
- English. Polite, specific, modest. No flattery, no slang, no emoji.
- 140–220 words. One ask only: whether they are accepting a new student / how to apply.
- Tone must change with THIS lab and THIS paper. Do not reuse a generic robotics paragraph.
- Mention a paper only if the user named one. Never invent titles, results, or that they already agreed.
- If lab notes are provided, use 1–2 concrete details from them (topics, robots, methods). Ignore navigation junk.
- Applicant wants a funded path: MEXT university recommendation and/or research student, then a master's.
- Output exactly:
Subject: ...
<blank line>
<body starting with Dear ...>`;
}

function userPrompt(input: DraftRequest, notes: string) {
  const who =
    input.kind === "admissions"
      ? `Write to the admissions / international office at ${input.university}.`
      : `Write to Professor ${input.person} of ${input.lab} at ${input.university}.`;
  return `${who}

Applicant:
- Name: ${input.profile.name}
- Email: ${input.profile.email}
- Country: ${input.profile.country}
- Target: ${input.profile.degree} in ${input.profile.field}
- Interests: ${input.profile.interests}
- Current school: ${input.profile.school || "not listed"}
- Intake: April 2028 or October 2027

Paper they actually read: ${input.paper || "none named — do not invent one"}
Lab page notes:
${notes || "none"}

User note: ${input.extra || "none"}`;
}

export async function writeLetter(input: DraftRequest): Promise<{ text: string; model: string }> {
  const creds = credentials();
  if (!creds) {
    throw new Error("Add OPENAI_API_KEY or GROQ_API_KEY to .env.local");
  }
  const notes = await labNotes(input.labUrl);
  const response = await fetch(creds.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${creds.key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: creds.model,
      temperature: 0.7,
      messages: [
        { role: "system", content: systemPrompt() },
        { role: "user", content: userPrompt(input, notes) },
      ],
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail.slice(0, 240) || `Model returned ${response.status}`);
  }
  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = payload.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("The model returned an empty letter.");
  return { text, model: creds.model };
}
