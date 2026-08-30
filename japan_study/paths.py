from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
STATE = DATA / "state"
CONFIG_PATH = ROOT / "config.yaml"
PROFILE_PATH = DATA / "profile.yaml"
PROFILE_EXAMPLE = DATA / "profile.example.yaml"
PROGRAMS_PATH = DATA / "programs.json"
SCHOLARSHIPS_PATH = DATA / "scholarships.json"
WATCHLIST_PATH = DATA / "watchlist.json"
CONTACTS_PATH = DATA / "contacts.json"
CONTACTS_LOCAL_PATH = DATA / "contacts.local.json"
OUTREACH_PATH = DATA / "outreach.json"
SNAPSHOT_DIR = STATE / "snapshots"
ALERT_LOG = STATE / "alerts.json"
LAST_REPORT = STATE / "last_report.txt"
LAST_HTML = STATE / "dashboard.html"
FINDINGS_PATH = STATE / "findings.json"


def ensure_state() -> None:
    STATE.mkdir(parents=True, exist_ok=True)
    SNAPSHOT_DIR.mkdir(parents=True, exist_ok=True)
    if not OUTREACH_PATH.exists():
        OUTREACH_PATH.write_text("[]\n", encoding="utf-8")
    if not CONTACTS_LOCAL_PATH.exists():
        CONTACTS_LOCAL_PATH.write_text("[]\n", encoding="utf-8")
    if not PROFILE_PATH.exists() and PROFILE_EXAMPLE.exists():
        PROFILE_PATH.write_text(PROFILE_EXAMPLE.read_text(encoding="utf-8"), encoding="utf-8")
    if not FINDINGS_PATH.exists():
        FINDINGS_PATH.write_text("[]\n", encoding="utf-8")
