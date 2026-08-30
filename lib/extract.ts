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

export function analyze(text: string) {
  const emails = [...new Set((text.match(EMAIL_RE) || []).map((e) => e.toLowerCase()))].filter(
    (email) => !/noreply|no-reply|example|sentry|wixpress/.test(email),
  );
  const dates = [...new Set(text.match(DATE_RE) || [])].slice(0, 16);
  const signals = SIGNALS.filter(([re]) => re.test(text)).map(([, label]) => label);
  return { emails, dates, signals };
}
