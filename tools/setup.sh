#!/usr/bin/env bash
# Restores what git does not carry after a fresh clone. Safe to run again.
# Claude Code on the web: ask Claude to run it once, then restart the session so the game_anything MCP server connects.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
npm ci --prefix tools/game-anything --ignore-scripts --no-audit --no-fund
if command -v google-chrome > /dev/null; then
  echo "browser: using the installed $(google-chrome --version)"
else
  echo "browser: no google-chrome here. Install Chrome, or run: npx --prefix tools/game-anything playwright install chromium"
  echo "         and then remove GA_CHROMIUM_CHANNEL from .mcp.json"
fi
command -v uv > /dev/null || echo "uv is missing: NB3's Python tools need it (https://docs.astral.sh/uv/)"
bash tools/ga.sh --version
