from __future__ import annotations

import smtplib
import subprocess
from email.message import EmailMessage
from pathlib import Path

from .paths import LAST_REPORT


def macos_notification(title: str, body: str) -> None:
    safe_title = title.replace('"', "'")
    safe_body = body.replace('"', "'")[:180]
    script = f'display notification "{safe_body}" with title "{safe_title}" sound name "Glass"'
    try:
        subprocess.run(["osascript", "-e", script], check=False, capture_output=True)
    except OSError:
        pass


def write_report(text: str, path: Path = LAST_REPORT) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def send_email_digest(config: dict, subject: str, body: str) -> str:
    mail = config.get("email_digest") or {}
    if not mail.get("enabled"):
        return "email digest off"
    required = ["smtp_host", "smtp_port", "username", "password", "from_address", "to_address"]
    missing = [key for key in required if not mail.get(key)]
    if missing:
        return f"email digest missing {', '.join(missing)}"

    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = mail["from_address"]
    message["To"] = mail["to_address"]
    message.set_content(body)

    with smtplib.SMTP(mail["smtp_host"], int(mail["smtp_port"])) as smtp:
        smtp.starttls()
        smtp.login(mail["username"], mail["password"])
        smtp.send_message(message)
    return f"email sent to {mail['to_address']}"
