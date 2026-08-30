import { NextResponse } from "next/server";
import { hostAllowed } from "@/lib/allowlist";
import { analyze, visibleText } from "@/lib/extract";

export const runtime = "nodejs";
export const maxDuration = 15;

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { url?: string; title?: string } | null;
  const url = body?.url?.trim();
  if (!url) {
    return NextResponse.json({ error: "url required" }, { status: 400 });
  }
  if (!hostAllowed(url)) {
    return NextResponse.json({ error: "Only official .ac.jp / .go.jp / foundation pages." }, { status: 400 });
  }

  const response = await fetch(url, {
    headers: {
      "User-Agent": "JapanRoboticsPath/1.0 (personal academic planning)",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(12000),
    cache: "no-store",
  });

  if (!response.ok) {
    return NextResponse.json({ error: `Page returned ${response.status}` }, { status: 502 });
  }

  const html = await response.text();
  const text = visibleText(html);
  const analysis = analyze(text);
  return NextResponse.json({
    title: body?.title || url,
    url,
    checkedAt: new Date().toISOString(),
    ...analysis,
    summary: [
      analysis.signals[0] || "page read",
      analysis.emails.length ? `${analysis.emails.length} emails` : "",
      analysis.dates[0] ? `date ${analysis.dates[0]}` : "",
    ]
      .filter(Boolean)
      .join(" · "),
  });
}
