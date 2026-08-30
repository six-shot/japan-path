from __future__ import annotations

from datetime import date
from html import escape

from .dates import days_until, urgency
from .paths import LAST_HTML


def _row_urgency(due_in: int | None, open_in: int | None) -> str:
    due = urgency(due_in)
    opening = urgency(open_in)
    if due in {"today", "soon"}:
        return due
    if opening in {"today", "soon"} and due != "passed":
        return opening
    if due != "watch":
        return due
    return opening


def scholarship_rows(scholarships: list[dict]) -> list[dict]:
    rows = []
    for item in scholarships:
        due_in = days_until(item.get("deadline"))
        open_in = days_until(item.get("opens"))
        rows.append(
            {
                **item,
                "due_in": due_in,
                "open_in": open_in,
                "urgency": _row_urgency(due_in, open_in),
            }
        )
    order = {"today": 0, "soon": 1, "upcoming": 2, "later": 3, "watch": 4, "passed": 5}

    def sort_key(row: dict) -> tuple:
        nearby = [d for d in (row["due_in"], row["open_in"]) if d is not None]
        return (order.get(row["urgency"], 9), min(nearby) if nearby else 9999)

    rows.sort(key=sort_key)
    return rows


def text_dashboard(
    scholarships: list[dict],
    followups: list[dict],
    page_changes: list[dict],
    next_actions: list[str],
) -> str:
    lines = ["JAPAN ROBOTICS STUDY — DAILY BOARD", "=" * 42, ""]
    lines.append("DO NEXT")
    for action in next_actions:
        lines.append(f"  • {action}")
    lines += ["", "SCHOLARSHIPS / REGISTRATION WINDOWS"]
    for row in scholarship_rows(scholarships):
        due = f"due in {row['due_in']}d" if row["due_in"] is not None else "no fixed deadline"
        opens = f"opens in {row['open_in']}d" if row["open_in"] is not None else ""
        flag = row["urgency"].upper()
        extra = f" | {opens}" if opens else ""
        lines.append(f"  [{flag}] {row['name']} — {due}{extra}")
        if row.get("deadline_note"):
            lines.append(f"         {row['deadline_note']}")
        if row.get("url"):
            lines.append(f"         {row['url']}")
    if page_changes:
        lines += ["", "WATCHED PAGES THAT CHANGED"]
        for change in page_changes:
            lines.append(f"  • {change['title']}: {change['summary']}")
            lines.append(f"    {change['url']}")
    if followups:
        lines += ["", "EMAILS WAITING FOR A REPLY"]
        for row in followups:
            lines.append(f"  • {row['to_name']} <{row['to_email']}> — {row['days_waiting']} days — {row['subject']}")
    lines.append("")
    return "\n".join(lines)


def next_actions(scholarships: list[dict], followups: list[dict], page_changes: list[dict] | None = None) -> list[str]:
    actions: list[str] = []
    today = date.today()
    honjo_open = days_until("2026-09-01", today)
    if honjo_open is not None and -1 <= honjo_open <= 7:
        actions.append("Honjo scholarship window: https://www.hisf.or.jp/en/scholarship/foreigner/  (opens 1 Sep 2026, due 31 Oct)")
    for row in scholarship_rows(scholarships):
        if row["id"] == "utokyo-tcens-mext-2027":
            if row["urgency"] in {"today", "soon"}:
                actions.append(
                    "UTokyo T-cens (1–2 Sep) only if you already passed the 2026 embassy MEXT exam — otherwise ignore."
                )
            continue
        if row["urgency"] in {"today", "soon"} and row.get("deadline") and (row.get("due_in") is not None and row["due_in"] <= 14):
            actions.append(f"Register / apply: {row['name']} by {row['deadline']}")
        elif row.get("open_in") is not None and 0 <= row["open_in"] <= 7:
            actions.append(f"Window opening: {row['name']} on {row['opens']}")
    if today.month in {8, 9, 10, 11}:
        actions.append("Email 5–10 robotics professors for MEXT university recommendation (this is the live funded path; embassy 2027 is closed).")
    if today.month in {3, 4, 5} or (today.year == 2027 and today.month == 3):
        actions.append("Watch your Japanese embassy MEXT page — embassy recommendation usually opens April–June.")
    for row in followups[:5]:
        actions.append(f"Follow up with {row['to_name']} ({row['days_waiting']} days, no reply)")
    for change in (page_changes or [])[:3]:
        actions.append(f"Page changed: {change['title']}")
    if not actions:
        actions.append("Read one professor's recent paper, then send a short lab inquiry. Log it with `japan.py sent`.")
    seen = set()
    unique = []
    for action in actions:
        if action not in seen:
            seen.add(action)
            unique.append(action)
    return unique[:8]


def write_html(
    report_text: str,
    scholarships: list[dict],
    programs: list[dict],
    findings: list[dict] | None = None,
    refresh_seconds: int = 0,
    live_status: str = "",
) -> None:
    cards = []
    for row in scholarship_rows(scholarships):
        due = f"{row['due_in']} days" if row["due_in"] is not None else "rolling / confirm"
        cards.append(
            f"""<article class="card {escape(row['urgency'])}">
  <p class="tag">{escape(row['urgency'])} · {escape(row.get('kind') or '')}</p>
  <h3>{escape(row['name'])}</h3>
  <p>{escape(row.get('deadline_note') or '')}</p>
  <p class="meta">Deadline: {escape(str(row.get('deadline') or '—'))} ({escape(due)})</p>
  <p><a href="{escape(row.get('url') or '#')}">Open official page</a></p>
</article>"""
        )
    program_list = "\n".join(
        f"<li><strong>{escape(p['university'])}</strong> — {escape(p['school'])}<br>"
        f"<a href='{escape(p.get('admissions_url') or '#')}'>Admissions</a>"
        f"{' · ' + escape(p['admissions_email']) if p.get('admissions_email') else ''}</li>"
        for p in programs
    )
    refresh = f'<meta http-equiv="refresh" content="{int(refresh_seconds)}">' if refresh_seconds else ""
    live_line = f"<p class='live'>{escape(live_status)}</p>" if live_status else ""
    finding_cards = ""
    if findings:
        items = []
        for item in reversed(findings):
            emails = ", ".join(item.get("emails") or [])
            items.append(
                f"<article class='card soon'><p class='tag'>{escape(item.get('at') or '')}</p>"
                f"<h3>{escape(item.get('title') or '')}</h3>"
                f"<p>{escape(item.get('summary') or '')}</p>"
                f"{f'<p>Emails: {escape(emails)}</p>' if emails else ''}"
                f"<p><a href='{escape(item.get('url') or '#')}'>Open page</a></p></article>"
            )
        finding_cards = "<h2>Live findings</h2><div class='grid'>" + "".join(items) + "</div>"
    html = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  {refresh}
  <title>Japan robotics study board</title>
  <style>
    body {{ font-family: Georgia, serif; margin: 32px auto; max-width: 920px; color: #1a1a1a; background: #f6f1e8; }}
    h1, h2 {{ font-family: "Helvetica Neue", sans-serif; }}
    .grid {{ display: grid; gap: 14px; }}
    .card {{ background: white; padding: 16px 18px; border-radius: 12px; border: 1px solid #e2d8c6; }}
    .today {{ border-left: 6px solid #c0392b; }}
    .soon {{ border-left: 6px solid #d35400; }}
    .upcoming {{ border-left: 6px solid #2471a3; }}
    .passed {{ opacity: 0.55; }}
    .tag {{ text-transform: uppercase; letter-spacing: 0.06em; font-size: 12px; color: #666; }}
    .live {{ background: #1f4e79; color: white; padding: 10px 14px; border-radius: 10px; }}
    pre {{ white-space: pre-wrap; background: #fff; padding: 16px; border-radius: 12px; }}
    a {{ color: #1f4e79; }}
  </style>
</head>
<body>
  <h1>Japan robotics study board</h1>
  {live_line}
  <p>Official pages only. Deadlines move — always confirm on the link.</p>
  {finding_cards}
  <h2>Registration windows</h2>
  <div class="grid">{''.join(cards)}</div>
  <h2>Robotics graduate schools</h2>
  <ul>{program_list}</ul>
  <h2>Latest check</h2>
  <pre>{escape(report_text)}</pre>
</body>
</html>
"""
    LAST_HTML.write_text(html, encoding="utf-8")
