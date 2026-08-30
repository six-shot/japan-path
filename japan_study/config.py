from __future__ import annotations

from .paths import CONFIG_PATH, PROFILE_PATH, ensure_state
from .storage import read_yaml


def load_config() -> dict:
    ensure_state()
    return read_yaml(CONFIG_PATH, {})


def load_profile() -> dict:
    ensure_state()
    return read_yaml(PROFILE_PATH, {})
