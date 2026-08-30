from __future__ import annotations

import hashlib
import time
from urllib.parse import urlparse

import requests
from bs4 import BeautifulSoup

from .paths import SNAPSHOT_DIR


def host_allowed(url: str, suffixes: list[str]) -> bool:
    host = (urlparse(url).hostname or "").lower()
    if not host:
        return False
    return any(host == suffix.lstrip(".") or host.endswith(suffix if suffix.startswith(".") else f".{suffix}") for suffix in suffixes)


def fetch_page(url: str, user_agent: str, timeout: int = 25) -> str:
    response = requests.get(
        url,
        headers={"User-Agent": user_agent, "Accept": "text/html,application/xhtml+xml"},
        timeout=timeout,
    )
    response.raise_for_status()
    return response.text


def visible_text(html: str) -> str:
    soup = BeautifulSoup(html, "lxml")
    for tag in soup(["script", "style", "noscript"]):
        tag.decompose()
    return "\n".join(line.strip() for line in soup.get_text("\n").splitlines() if line.strip())


def page_hash(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def snapshot_path(item_id: str):
    return SNAPSHOT_DIR / f"{item_id}.txt"


def load_previous(item_id: str) -> str:
    path = snapshot_path(item_id)
    if not path.exists():
        return ""
    return path.read_text(encoding="utf-8")


def save_snapshot(item_id: str, text: str) -> None:
    snapshot_path(item_id).write_text(text, encoding="utf-8")


def polite_pause(seconds: float) -> None:
    time.sleep(max(0.0, seconds))
