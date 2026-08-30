from __future__ import annotations

from datetime import date

from . import contacts as contacts_mod
from .brain import analyze, summarize
from .fetch import fetch_page, host_allowed, load_previous, page_hash, save_snapshot, visible_text


def inspect_page(item: dict, config: dict) -> dict:
    url = item.get("url") or ""
    suffixes = config.get("allowed_domain_suffixes") or []
    if not host_allowed(url, suffixes):
        return {"ok": False, "error": "not allow-listed", "url": url, "title": item.get("title") or item.get("id")}

    user_agent = config.get("user_agent") or "JapanStudyTracker/1.0"
    html = fetch_page(url, user_agent)
    text = visible_text(html)
    previous = load_previous(item["id"])
    first_seen = not previous
    changed = (not first_seen) and page_hash(previous) != page_hash(text)
    analysis = analyze(text, url, previous)
    save_snapshot(item["id"], text)

    saved_emails = []
    if analysis["new_emails"]:
        host = item.get("title") or url
        for email in analysis["new_emails"]:
            contacts_mod.add_local(
                {
                    "id": f"pull-{email}",
                    "name": email.split("@")[0],
                    "role": "from official page",
                    "organization": host,
                    "email": email,
                    "page": url,
                    "notes": f"Found by live hunt {date.today().isoformat()}",
                    "source": url,
                }
            )
            saved_emails.append(email)

    return {
        "ok": True,
        "id": item["id"],
        "title": item.get("title") or item["id"],
        "url": url,
        "first_seen": first_seen,
        "changed": changed,
        "analysis": analysis,
        "saved_emails": saved_emails,
        "summary": summarize(item.get("title") or item["id"], analysis, first_seen),
        "alert": changed and (analysis["new_emails"] or analysis["new_dates"] or analysis["signals"]),
    }
