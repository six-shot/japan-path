from __future__ import annotations

import argparse
import re
import sys
import time
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

from . import contacts as contacts_mod
from . import drafts
from . import outreach as outreach_mod
from .config import load_config, load_profile
from .dates import days_until, iso_now, should_ping, urgency
from .extract import extract_dates, extract_emails
from .fetch import fetch_page, host_allowed, visible_text
from .hunt import inspect_page
from .live import run_live
from .notify import macos_notification, send_email_digest, write_report
from .paths import LAST_HTML, LAST_REPORT, PROGRAMS_PATH, SCHOLARSHIPS_PATH, WATCHLIST_PATH, ensure_state
from .report import next_actions, scholarship_rows, text_dashboard, write_html
from .storage import read_json, write_json


def main(argv: list[str] | None = None) -> int:
    ensure_state()
    parser = argparse.ArgumentParser(
        prog="japan",
        description="Track Japan robotics schools, scholarships, registration windows, and emails you send.",
    )
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("dashboard", help="What to do next (deadlines, follow-ups)")
    sub.add_parser("programs", help="Robotics graduate schools and official inboxes")
    sub.add_parser("scholarships", help="Scholarship and registration calendar")
    sub.add_parser("contacts", help="Official school / embassy / foundation emails")

    check = sub.add_parser("check", help="Scan deadlines and official pages, then notify you")
    check.add_argument("--no-fetch", action="store_true", help="Only check stored deadlines, do not download pages")

    watch = sub.add_parser("watch", help="Add or list pages to monitor")
    watch.add_argument("action", nargs="?", default="list", choices=["list", "add"])
    watch.add_argument("--url")
    watch.add_argument("--title")
    watch.add_argument("--why", default="")

    pull = sub.add_parser("pull-contacts", help="Read publicly listed emails from ONE official page you name")
    pull.add_argument("url")
    pull.add_argument("--save", action="store_true", help="Save found addresses into your local contact list")

    log = sub.add_parser("sent", help="Log an email you already sent")
    log.add_argument("--to", required=True, help="Recipient email")
    log.add_argument("--name", default="", help="Recipient name")
    log.add_argument("--subject", required=True)
    log.add_argument("--kind", default="professor", choices=["professor", "admissions", "scholarship", "embassy", "other"])
    log.add_argument("--notes", default="")

    sub.add_parser("inbox", help="Emails you sent and who has not replied")
    replied = sub.add_parser("replied", help="Mark that someone replied")
    replied.add_argument("query", help="Message id or part of the email address")

    draft = sub.add_parser("draft", help="Write a polite email you can copy")
    draft.add_argument("kind", choices=["professor", "admissions", "scholarship"])
    draft.add_argument("--person", default="[Family name]")
    draft.add_argument("--lab", default="your laboratory")
    draft.add_argument("--university", default="[University]")
    draft.add_argument("--paper", default="")
    draft.add_argument("--office", default="Admissions Office")
    draft.add_argument("--foundation", default="Scholarship Office")

    live = sub.add_parser("live", help="Always-on hunt: refresh every 3s, fetch official pages politely, ping you on changes")
    live.add_argument("--tick", type=int, default=3, help="Local board refresh in seconds (default 3)")
    live.add_argument("--fetch-every", type=int, default=120, help="Seconds between official page downloads (minimum 90)")

    sub.add_parser("setup-daily", help="Print how to run this every morning on this Mac")

    args = parser.parse_args(argv)
    handlers = {
        "dashboard": cmd_dashboard,
        "programs": cmd_programs,
        "scholarships": cmd_scholarships,
        "contacts": cmd_contacts,
        "check": cmd_check,
        "watch": cmd_watch,
        "pull-contacts": cmd_pull,
        "sent": cmd_sent,
        "inbox": cmd_inbox,
        "replied": cmd_replied,
        "draft": cmd_draft,
        "live": cmd_live,
        "setup-daily": cmd_setup_daily,
    }
    return handlers[args.cmd](args)


def cmd_dashboard(_args: argparse.Namespace) -> int:
    scholarships = read_json(SCHOLARSHIPS_PATH, [])
    programs = read_json(PROGRAMS_PATH, [])
    config = load_config()
    followups = outreach_mod.due_followups(int(config.get("follow_up_after_days", 14)))
    actions = next_actions(scholarships, followups)
    report = text_dashboard(scholarships, followups, [], actions)
    write_report(report)
    write_html(report, scholarships, programs)
    print(report)
    print(f"HTML board: {LAST_HTML}")
    return 0


def cmd_programs(_args: argparse.Namespace) -> int:
    for program in read_json(PROGRAMS_PATH, []):
        print(f"{program['university']}")
        print(f"  {program['school']}")
        print(f"  Focus: {program['focus']}")
        if program.get("admissions_email"):
            print(f"  Admissions email: {program['admissions_email']}")
        if program.get("intl_email"):
            print(f"  International office: {program['intl_email']}")
        if program.get("contact_form"):
            print(f"  Contact form: {program['contact_form']}")
        print(f"  Admissions: {program.get('admissions_url')}")
        print(f"  Faculty list: {program.get('faculty_url')}")
        for lab in program.get("labs") or []:
            print(f"  Lab: {lab['name']} — {lab['url']}")
        if program.get("notes"):
            print(f"  Note: {program['notes']}")
        print()
    print("Professor emails are almost never on a central list.")
    print("Open the faculty/lab page, then:  python3 japan.py pull-contacts 'LAB_URL' --save")
    return 0


def cmd_scholarships(_args: argparse.Namespace) -> int:
    for row in scholarship_rows(read_json(SCHOLARSHIPS_PATH, [])):
        due = f"{row['due_in']} days" if row["due_in"] is not None else "confirm on site"
        print(f"[{row['urgency'].upper():8}] {row['name']}")
        print(f"           Deadline {row.get('deadline') or '—'} ({due})")
        print(f"           {row.get('deadline_note')}")
        print(f"           {row.get('url')}")
        if row.get("contact_email"):
            print(f"           Email: {row['contact_email']}")
        print()
    return 0


def cmd_contacts(_args: argparse.Namespace) -> int:
    for item in contacts_mod.all_contacts():
        print(f"{item.get('name')}  <{item.get('email')}>")
        print(f"  {item.get('role')} · {item.get('organization')}")
        print(f"  {item.get('page')}")
        if item.get("notes"):
            print(f"  {item['notes']}")
        print()
    return 0


def cmd_check(args: argparse.Namespace) -> int:
    config = load_config()
    scholarships = read_json(SCHOLARSHIPS_PATH, [])
    programs = read_json(PROGRAMS_PATH, [])
    followups = outreach_mod.due_followups(int(config.get("follow_up_after_days", 14)))
    page_changes: list[dict] = []
    if not args.no_fetch:
        page_changes = scan_watchlist(config)

    actions = next_actions(scholarships, followups, page_changes)
    report = text_dashboard(scholarships, followups, page_changes, actions)
    write_report(report)
    write_html(report, scholarships, programs)
    print(report)
    print(f"Saved: {LAST_REPORT}")
    print(f"HTML:  {LAST_HTML}")

    notify_lines = _notification_lines(scholarships, followups, page_changes, config)
    if notify_lines:
        macos_notification("Japan study — act now", notify_lines[0])
        for extra in notify_lines[1:3]:
            macos_notification("Japan study", extra)
    else:
        macos_notification("Japan study check", "No new registration alarm today. Board updated.")

    mail_status = send_email_digest(config, "Japan robotics study — daily check", report)
    print(mail_status)
    return 0


def cmd_watch(args: argparse.Namespace) -> int:
    items = read_json(WATCHLIST_PATH, [])
    if args.action == "list":
        for item in items:
            print(f"{item['id']}: {item['title']}")
            print(f"  {item['url']}")
        return 0
    if not args.url or not args.title:
        print("watch add needs --url and --title")
        return 2
    if not host_allowed(args.url, load_config().get("allowed_domain_suffixes") or []):
        print("That domain is not on the official allow-list (.ac.jp, .go.jp, foundations).")
        return 2
    slug = re.sub(r"[^a-z0-9]+", "-", args.title.lower()).strip("-")[:40]
    items.append({"id": slug or f"watch-{iso_now()}", "title": args.title, "url": args.url, "why": args.why})
    write_json(WATCHLIST_PATH, items)
    print(f"Watching {args.url}")
    return 0


def cmd_pull(args: argparse.Namespace) -> int:
    config = load_config()
    suffixes = config.get("allowed_domain_suffixes") or []
    if not host_allowed(args.url, suffixes):
        print("Refusing to scrape that URL. Use an official .ac.jp / .go.jp / foundation page.")
        return 2
    html = fetch_page(args.url, config.get("user_agent") or "JapanStudyTracker/1.0")
    text = visible_text(html)
    emails = extract_emails(text, args.url)
    dates = extract_dates(text)[:12]
    if not emails:
        print("No public email addresses on that page.")
        print("Many labs use a contact form. Open the page in a browser.")
    else:
        print("Public emails on that page:")
        for email in emails:
            print(f"  {email}")
    if dates:
        print("Dates mentioned:")
        for item in dates:
            print(f"  {item}")
    if args.save and emails:
        host = urlparse(args.url).hostname or "page"
        for email in emails:
            contacts_mod.add_local(
                {
                    "id": f"pull-{email}",
                    "name": email.split("@")[0],
                    "role": "from official page",
                    "organization": host,
                    "email": email,
                    "page": args.url,
                    "notes": f"Pulled {date.today().isoformat()}",
                    "source": args.url,
                }
            )
        print(f"Saved {len(emails)} address(es) to data/contacts.local.json")
    return 0


def cmd_sent(args: argparse.Namespace) -> int:
    known = contacts_mod.find_contact(args.to)
    name = args.name or (known.get("name") if known else args.to)
    row = outreach_mod.log_message(args.to, name, args.subject, args.kind, args.notes)
    print(f"Logged {row['id']}")
    print("After they reply:  python3 japan.py replied", row["id"])
    return 0


def cmd_inbox(_args: argparse.Namespace) -> int:
    rows = outreach_mod.all_messages()
    if not rows:
        print("No emails logged yet. After you send one:")
        print("  python3 japan.py sent --to prof@xx.ac.jp --name 'Sato' --subject '...' --kind professor")
        return 0
    for row in rows:
        flag = row.get("status", "sent")
        print(f"[{flag}] {row['sent_at']}  {row['to_name']} <{row['to_email']}>")
        print(f"        {row['subject']}  ({row['id']})")
    followups = outreach_mod.due_followups(int(load_config().get("follow_up_after_days", 14)))
    if followups:
        print("\nFollow up with:")
        for row in followups:
            print(f"  {row['to_name']} — waiting {row['days_waiting']} days")
    return 0


def cmd_replied(args: argparse.Namespace) -> int:
    row = outreach_mod.mark_reply(args.query)
    if not row:
        print("No matching sent email.")
        return 1
    print(f"Marked replied: {row['to_name']} <{row['to_email']}>")
    return 0


def cmd_draft(args: argparse.Namespace) -> int:
    profile = load_profile()
    if not profile.get("name") or profile.get("name") == "Your Name":
        print("Fill data/profile.yaml first so drafts use your real name.\n")
    if args.kind == "professor":
        print(drafts.professor_email(args.person, args.lab, args.university, args.paper))
    elif args.kind == "admissions":
        print(drafts.admissions_email(args.office, args.university))
    else:
        print(drafts.scholarship_email(args.foundation))
    return 0


def cmd_live(args: argparse.Namespace) -> int:
    return run_live(tick=args.tick, fetch_every=args.fetch_every)


def cmd_setup_daily(_args: argparse.Namespace) -> int:
    script = Path(__file__).resolve().parent.parent / "scripts" / "install_daily_check.sh"
    print("This tool does not send mail to professors for you.")
    print("It checks official pages each morning and pings you on this Mac.\n")
    print("1. Edit data/profile.yaml")
    print("2. Run:  python3 japan.py check")
    print("3. Install a daily 8:00 reminder:")
    print(f"     bash {script}")
    print("\nOptional: turn on email_digest in config.yaml to mail the board to yourself.")
    return 0


def scan_watchlist(config: dict) -> list[dict]:
    delay = float(config.get("request_delay_seconds") or 2)
    limit = int(config.get("max_pages_per_check") or 12)
    changes = []
    for item in read_json(WATCHLIST_PATH, [])[:limit]:
        try:
            result = inspect_page(item, config)
        except Exception as exc:
            print(f"could not fetch {item.get('url')}: {exc}", file=sys.stderr)
            time.sleep(delay)
            continue
        if not result.get("ok"):
            print(f"skip ({result.get('error')}): {item.get('url')}", file=sys.stderr)
            continue
        if result.get("changed") or result.get("first_seen"):
            changes.append(
                {
                    "title": result["title"],
                    "url": result["url"],
                    "summary": result["summary"],
                }
            )
        time.sleep(delay)
    return changes


def _notification_lines(scholarships: list[dict], followups: list[dict], page_changes: list[dict], config: dict) -> list[str]:
    notify_days = [int(x) for x in (config.get("notify_days_before") or [60, 30, 14, 7, 3, 1])]
    lines = []
    for row in scholarships:
        for label, field in (("deadline", "deadline"), ("opens", "opens")):
            remaining = days_until(row.get(field))
            if should_ping(remaining, notify_days) or urgency(remaining) == "today":
                word = "due" if label == "deadline" else "opens"
                lines.append(f"{row['name']} {word} in {remaining} day(s)")
    for row in followups:
        lines.append(f"Follow up: {row['to_name']} ({row['days_waiting']}d)")
    for change in page_changes:
        if "first snapshot" not in change["summary"]:
            lines.append(f"Changed: {change['title']}")
    return lines
