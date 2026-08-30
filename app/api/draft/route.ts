import { NextResponse } from "next/server";
import { aiConfigured, writeLetter, type DraftKind } from "@/lib/write-letter";
import type { Profile } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET() {
  return NextResponse.json({ ready: aiConfigured() });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    kind?: DraftKind;
    profile?: Profile;
    person?: string;
    lab?: string;
    university?: string;
    paper?: string;
    labUrl?: string;
    extra?: string;
  } | null;

  if (!body?.profile?.name || !body.university) {
    return NextResponse.json({ error: "Name and university are required." }, { status: 400 });
  }
  if (!aiConfigured()) {
    return NextResponse.json(
      { error: "Add OPENAI_API_KEY or GROQ_API_KEY to .env.local, then restart the app." },
      { status: 503 },
    );
  }

  try {
    const letter = await writeLetter({
      kind: body.kind === "admissions" ? "admissions" : "professor",
      profile: body.profile,
      person: (body.person || "").trim(),
      lab: (body.lab || "").trim(),
      university: body.university.trim(),
      paper: (body.paper || "").trim(),
      labUrl: (body.labUrl || "").trim(),
      extra: (body.extra || "").trim(),
    });
    return NextResponse.json(letter);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Draft failed." }, { status: 502 });
  }
}
