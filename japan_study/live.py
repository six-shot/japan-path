from __future__ import annotations

import time
from datetime import datetime

from . import outreach as outreach_mod
from .config import load_config
from .dates import iso_now
from .hunt import inspect_page
from .notify import macos_notification, write_report
from .paths import FINDINGS_PATH, LAST_HTML, PROGRAMS_PATH, SCHOLARSHIPS_PATH, WATCHLIST_PATH, ensure_state
from .report import next_actions, text_dashboard, write_html
from .storage import read_json, write_json

MIN_FETCH_SECONDS = 90
DEFAULT_TICK = 3
DEFAULT_FETCH = 120


def run_live(tick: int = DEFAULT_TICK, fetch_every: int = DEFAULT_FETCH) -> int:
    ensure_state()
    tick = max(1, min(tick, 30))
    if fetch_every < MIN_FETCH_SECONDS:
        print(
            f"Web hunt every {fetch_every}s would get you blocked. "
            f"Using {MIN_FETCH_SECONDS}s between official pages (board still refreshes every {tick}s)."
        )
        fetch_every = MIN_FETCH_SECONDS

    config = load_config()
    watchlist = [item for item in read_json(WATCHLIST_PATH, []) if item.get("url")]
    findings = read_json(FINDINGS_PATH, [])
    started = time.time()
    last_fetch = 0.0
    cursor = 0
    last_target = "starting"
    print("Live hunt is on. Leave this window open. Ctrl+C to stop.")
    print(f"Board ticks every {tick}s. One official page every {fetch_every}s.")
    print(f"Open {LAST_HTML} in a browser — it refreshes itself.\n")
    macos_notification("Japan live hunt", "Watching official scholarship and school pages.")

    try:
        while True:
            now = time.time()
            if watchlist and now - last_fetch >= fetch_every:
                item = watchlist[cursor % len(watchlist)]
                last_target = item.get("title") or item["id"]
                print(f"\n{clock()}  hunting  {last_target}")
                print(f"           {item['url']}")
                try:
                    result = inspect_page(item, config)
                except Exception as exc:
                    print(f"{clock()}  miss     {last_target}: {exc}")
                else:
                    _handle_result(result, findings)
                cursor += 1
                last_fetch = time.time()
                watchlist = [w for w in read_json(WATCHLIST_PATH, []) if w.get("url")] or watchlist

            _refresh_board(findings, last_target, started, tick, fetch_every, last_fetch)
            remaining = max(0, int(fetch_every - (time.time() - last_fetch))) if last_fetch else 0
            status = (
                f"{clock()}  alive {fmt_dur(time.time() - started)}  "
                f"next page {remaining}s  now: {last_target}  finds: {len(findings)}"
            )
            print(status, end="\r", flush=True)
            time.sleep(tick)
    except KeyboardInterrupt:
        print("\n\nLive hunt stopped. Findings stay in data/state/findings.json")
        return 0


def fmt_dur(seconds: float) -> str:
    total = int(seconds)
    hours, rem = divmod(total, 3600)
    minutes, secs = divmod(rem, 60)
    if hours:
        return f"{hours}h{minutes:02}m"
    return f"{minutes}m{secs:02}s"


def clock() -> str:
    return datetime.now().strftime("%H:%M:%S")


def _handle_result(result: dict, findings: list[dict]) -> None:
    if not result.get("ok"):
        print(f"{clock()}  skip     {result.get('title')}: {result.get('error')}")
        return

    analysis = result.get("analysis") or {}
    emails = analysis.get("emails") or []
    dates = analysis.get("dates") or []
    signals = analysis.get("signals") or []
    new_emails = analysis.get("new_emails") or []
    already = any(item.get("url") == result["url"] for item in findings)
    fresh = result.get("first_seen") or result.get("changed") or not already

    print(f"{clock()}  found    {result['title']}")
    if emails:
        print(f"           emails  {', '.join(emails[:6])}")
    if dates:
        print(f"           dates   {', '.join(dates[:6])}")
    if signals:
        print(f"           flags   {', '.join(signals[:5])}")
    if not emails and not dates and not signals:
        print("           nothing public on this page (form-only or blocked)")

    if not fresh:
        return

    row = {
        "at": iso_now(),
        "title": result["title"],
        "url": result["url"],
        "summary": result["summary"],
        "emails": emails,
        "dates": dates[:12],
        "signals": signals,
        "snippets": analysis.get("snippets") or [],
    }
    findings[:] = [item for item in findings if item.get("url") != result["url"]]
    findings.append(row)
    write_json(FINDINGS_PATH, findings[-200:])
    print(f"           saved  {len(emails)} emails · {len(dates)} dates")
    if result.get("changed") or new_emails:
        macos_notification("Japan hunt", result["summary"][:160])


def _refresh_board(
    findings: list[dict],
    last_target: str,
    started: float,
    tick: int,
    fetch_every: int,
    last_fetch: float,
) -> None:
    scholarships = read_json(SCHOLARSHIPS_PATH, [])
    programs = read_json(PROGRAMS_PATH, [])
    config = load_config()
    followups = outreach_mod.due_followups(int(config.get("follow_up_after_days", 14)))
    recent = [
        {"title": item["title"], "url": item["url"], "summary": item["summary"]}
        for item in findings[-8:]
    ]
    actions = next_actions(scholarships, followups, recent)
    report = text_dashboard(scholarships, followups, recent, actions)
    write_report(report)
    remaining = max(0, int(fetch_every - (time.time() - last_fetch))) if last_fetch else fetch_every
    status = (
        f"Live agent on · last target: {last_target} · "
        f"next official page in {remaining}s · running {fmt_dur(time.time() - started)}"
    )
    write_html(
        report,
        scholarships,
        programs,
        findings=findings[-12:],
        refresh_seconds=tick,
        live_status=status,
    )
