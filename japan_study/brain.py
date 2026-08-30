from __future__ import annotations

import re

from .extract import extract_dates, extract_emails

SIGNALS = (
    (r"\bnow open\b", "window just opened"),
    (r"\bcall for applications?\b", "call for applications"),
    (r"\bapplication period\b", "application period mentioned"),
    (r"\bdeadline\b", "deadline mentioned"),
    (r"\bapply now\b", "apply now"),
    (r"\bregistration\b", "registration mentioned"),
    (r"\bscholarship\b", "scholarship mentioned"),
    (r"\bmext\b", "MEXT mentioned"),
    (r"募集", "Japanese recruitment notice"),
    (r"締切", "Japanese deadline"),
    (r"申請", "Japanese application notice"),
    (r"\brobotics?\b", "robotics mentioned"),
    (r"ロボット", "robotics mentioned"),
)


def analyze(text: str, page_url: str = "", previous: str = "") -> dict:
    emails = extract_emails(text, page_url)
    dates = extract_dates(text)
    old_emails = set(extract_emails(previous, page_url)) if previous else set()
    old_dates = set(extract_dates(previous)) if previous else set()
    new_emails = sorted(set(emails) - old_emails)
    new_dates = sorted(set(dates) - old_dates)
    hits = []
    lower = text.lower()
    for pattern, label in SIGNALS:
        if re.search(pattern, lower if pattern.isascii() else text, re.I):
            hits.append(label)
    snippets = _snippets(text, ("deadline", "apply", "scholarship", "MEXT", "募集", "締切", "open"))
    return {
        "emails": emails,
        "dates": dates[:20],
        "new_emails": new_emails,
        "new_dates": new_dates,
        "signals": hits[:8],
        "snippets": snippets[:4],
        "interesting": bool(new_emails or new_dates or hits),
    }


def _snippets(text: str, words: tuple[str, ...]) -> list[str]:
    found = []
    compact = re.sub(r"\s+", " ", text)
    for word in words:
        idx = compact.lower().find(word.lower())
        if idx < 0:
            continue
        start = max(0, idx - 70)
        end = min(len(compact), idx + 110)
        found.append(compact[start:end].strip())
    return found


def summarize(title: str, analysis: dict, first_seen: bool) -> str:
    parts = []
    if first_seen:
        parts.append("first look")
    else:
        parts.append("page changed")
    if analysis["new_emails"]:
        parts.append("new emails: " + ", ".join(analysis["new_emails"][:4]))
    if analysis["new_dates"]:
        parts.append("new dates: " + ", ".join(analysis["new_dates"][:4]))
    if analysis["signals"]:
        parts.append(analysis["signals"][0])
    return f"{title}: " + "; ".join(parts)
