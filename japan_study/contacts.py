from __future__ import annotations

from .paths import CONTACTS_LOCAL_PATH, CONTACTS_PATH
from .storage import read_json, write_json


def all_contacts() -> list[dict]:
    bundled = read_json(CONTACTS_PATH, [])
    local = read_json(CONTACTS_LOCAL_PATH, [])
    by_id = {item["id"]: item for item in bundled}
    for item in local:
        by_id[item["id"]] = item
    return list(by_id.values())


def add_local(contact: dict) -> dict:
    local = read_json(CONTACTS_LOCAL_PATH, [])
    local = [item for item in local if item.get("id") != contact["id"]]
    local.append(contact)
    write_json(CONTACTS_LOCAL_PATH, local)
    return contact


def find_contact(query: str) -> dict | None:
    needle = query.lower()
    for item in all_contacts():
        blob = " ".join(
            str(item.get(key, ""))
            for key in ("id", "name", "email", "organization", "role")
        ).lower()
        if needle in blob:
            return item
    return None
