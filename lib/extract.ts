const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const DATE_RE =
  /\b(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+\d{4}|\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4})\b/gi;

const SIGNALS: [RegExp, string][] = [
  [/\bnow open\b/i, "window just opened"],
  [/\bcall for applications?\b/i, "call for applications"],
  [/\bapplication period\b/i, "application period"],
  [/\bdeadline\b/i, "deadline mentioned"],
  [/\bapply now\b/i, "apply now"],
  [/\bscholarship\b/i, "scholarship mentioned"],
  [/\bmext\b/i, "MEXT mentioned"],
  [/募集/, "Japanese recruitment notice"],
  [/締切/, "Japanese deadline"],
];

const JUNK = /noreply|no-reply|example\.|sentry|wixpress|github\.com|google\.com|cloudflare|schema\.org|w3\.org|fontawesome|webpack|placeholder|privacy@|cookie@/i;

function officialInbox(email: string) {
  const host = (email.split("@")[1] || "").toLowerCase();
  if (!host || JUNK.test(email)) return false;
  if (/\.(png|jpe?g|gif|svg|webp|css|js)$/i.test(host)) return false;
  return (
    host.endsWith(".ac.jp") ||
    host.endsWith(".go.jp") ||
    host.endsWith(".lg.jp") ||
    host.endsWith("hisf.or.jp") ||
    host.endsWith("rotary-yoneyama.or.jp") ||
    host.endsWith("oist.jp") ||
    host.endsWith("riken.jp") ||
    host.endsWith("aist.go.jp")
  );
}

export function visibleText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function prepare(html: string) {
  return html
    .replace(/&#64;|&#x40;/gi, "@")
    .replace(/\[(?:at|AT)\]|\((?:at|AT)\)|＠/g, "@")
    .replace(/\[(?:dot|DOT)\]|\((?:dot|DOT)\)/g, ".");
}

export function emailsFromHtml(html: string): string[] {
  const prepared = prepare(html);
  const fromMailto = [...prepared.matchAll(/mailto:([^"'>\s]+)/gi)].map((match) => {
    try {
      return decodeURIComponent(match[1]).split("?")[0].trim();
    } catch {
      return match[1].split("?")[0].trim();
    }
  });
  const fromText = visibleText(prepared).match(EMAIL_RE) || [];
  return [...new Set([...fromMailto, ...fromText].map((email) => email.toLowerCase()))].filter(officialInbox);
}

const LINK_HINT = /contact|faculty|lab|admission|member|people|staff|inquiry|intl|international|robot|mext|scholarship|nyushi|kenkyu|professor|teacher|access|office/i;

export function officialLinks(html: string, pageUrl: string, allowed: (url: string) => boolean): string[] {
  const found = new Set<string>();
  for (const match of html.matchAll(/href=["']([^"'#]+)/gi)) {
    try {
      const next = new URL(match[1], pageUrl);
      if (next.protocol !== "http:" && next.protocol !== "https:") continue;
      const clean = `${next.origin}${next.pathname}`.replace(/\/+$/, "") || next.origin;
      if (!allowed(clean)) continue;
      if (!LINK_HINT.test(`${next.pathname} ${next.href}`)) continue;
      found.add(clean);
    } catch {
      /* skip bad href */
    }
    if (found.size >= 12) break;
  }
  return [...found];
}

export function analyze(html: string, pageUrl?: string, allowed?: (url: string) => boolean) {
  const text = visibleText(prepare(html));
  const emails = emailsFromHtml(html);
  const dates = [...new Set(text.match(DATE_RE) || [])].slice(0, 16);
  const signals = SIGNALS.filter(([re]) => re.test(text)).map(([, label]) => label);
  const links = pageUrl && allowed ? officialLinks(html, pageUrl, allowed) : [];
  return { emails, dates, signals, links };
}
