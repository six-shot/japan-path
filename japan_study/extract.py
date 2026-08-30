from __future__ import annotations

import re
from urllib.parse import urlparse

EMAIL_RE = re.compile(r"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b", re.I)
DATE_RE = re.compile(
    r"\b(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|"
    r"(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+\d{4}|"
    r"\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4})\b",
    re.I,
)

SKIP_LOCAL = {"example", "email", "domain", "sentry", "wixpress", "noreply", "no-reply"}


def extract_emails(text: str, page_url: str = "") -> list[str]:
    host = (urlparse(page_url).hostname or "").lower()
    found: list[str] = []
    for match in EMAIL_RE.findall(text):
        email = match.strip(".,;:()[]<>").lower()
        local, _, domain = email.partition("@")
        if not domain or any(token in local for token in SKIP_LOCAL):
            continue
        if host and not _same_family(domain, host):
            # Keep official school/gov emails even if listed on a sibling page.
            if not domain.endswith((".ac.jp", ".go.jp", ".lg.jp", ".or.jp", "oist.jp", "riken.jp")):
                continue
        found.append(email)
    return sorted(set(found))


def extract_dates(text: str) -> list[str]:
    return sorted(set(match.group(0) for match in DATE_RE.finditer(text)))


def _same_family(email_domain: str, page_host: str) -> bool:
    return email_domain in page_host or page_host.endswith(email_domain) or email_domain.endswith(".".join(page_host.split(".")[-2:]))
