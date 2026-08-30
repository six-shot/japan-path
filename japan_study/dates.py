from __future__ import annotations

from datetime import date, datetime
from typing import Any


def parse_date(value: str | None) -> date | None:
    if not value:
        return None
    return datetime.strptime(value, "%Y-%m-%d").date()


def days_until(value: str | None, today: date | None = None) -> int | None:
    parsed = parse_date(value)
    if parsed is None:
        return None
    return (parsed - (today or date.today())).days


def urgency(days: int | None) -> str:
    if days is None:
        return "watch"
    if days < 0:
        return "passed"
    if days <= 3:
        return "today"
    if days <= 14:
        return "soon"
    if days <= 45:
        return "upcoming"
    return "later"


def should_ping(days: int | None, notify_days: list[int]) -> bool:
    if days is None or days < 0:
        return False
    return days in set(notify_days) or days == 0


def iso_now() -> str:
    return datetime.now().isoformat(timespec="seconds")


def as_text(item: dict[str, Any]) -> str:
    opens = item.get("opens") or "—"
    deadline = item.get("deadline") or "—"
    return f"{item.get('name')} | opens {opens} | due {deadline}"
