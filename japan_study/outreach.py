from __future__ import annotations

from datetime import date, datetime

from .dates import iso_now
from .paths import OUTREACH_PATH
from .storage import read_json, write_json


def all_messages() -> list[dict]:
    return read_json(OUTREACH_PATH, [])


def log_message(
    to_email: str,
    to_name: str,
    subject: str,
    kind: str,
    notes: str = "",
    related_id: str = "",
) -> dict:
    row = {
        "id": f"mail-{iso_now().replace(':', '')}",
        "to_email": to_email,
        "to_name": to_name,
        "subject": subject,
        "kind": kind,
        "notes": notes,
        "related_id": related_id,
        "sent_at": iso_now(),
        "status": "sent",
        "replied_at": None,
    }
    rows = all_messages()
    rows.append(row)
    write_json(OUTREACH_PATH, rows)
    return row


def mark_reply(message_id: str) -> dict | None:
    rows = all_messages()
    updated = None
    for row in rows:
        if row["id"] == message_id or message_id.lower() in (row.get("to_email") or "").lower():
            row["status"] = "replied"
            row["replied_at"] = iso_now()
            updated = row
    if updated:
        write_json(OUTREACH_PATH, rows)
    return updated


def due_followups(after_days: int) -> list[dict]:
    today = date.today()
    pending = []
    for row in all_messages():
        if row.get("status") != "sent" or not row.get("sent_at"):
            continue
        sent = datetime.fromisoformat(row["sent_at"]).date()
        waited = (today - sent).days
        if waited >= after_days:
            pending.append({**row, "days_waiting": waited})
    return pending
