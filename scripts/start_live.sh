#!/bin/bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PYTHON="${ROOT}/.venv/bin/python"
if [[ ! -x "$PYTHON" ]]; then
  PYTHON="$(command -v python3)"
fi
cd "$ROOT"
echo "Opening the live board in your browser..."
open "${ROOT}/data/state/dashboard.html" 2>/dev/null || true
exec "$PYTHON" "${ROOT}/japan.py" live --tick 3 --fetch-every 120
