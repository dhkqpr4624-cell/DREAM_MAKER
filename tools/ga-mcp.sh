#!/usr/bin/env bash
# Starts Game-Anything's MCP server (see .mcp.json).
# Its player only launches Chrome with the Chrome sandbox on, and Chrome refuses the sandbox for root. Cloud sessions
# run as root, so there the server runs as "nobody", keeping one capability: writing files in the project.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
SERVER=(node "$ROOT/tools/game-anything/node_modules/game-anything/scripts/game-anything.mjs" creation-host)
if [ -z "${GA_CHROMIUM_CHANNEL:-}" ] && command -v google-chrome > /dev/null; then export GA_CHROMIUM_CHANNEL=chrome; fi
if [ "$(id -u)" = 0 ] && command -v setpriv > /dev/null; then
  export HOME="$ROOT/tools/.ga-home"   # play records and replays, gitignored
  mkdir -p "$HOME"
  chown nobody "$HOME"
  unset XDG_CACHE_HOME XDG_CONFIG_HOME
  exec setpriv --reuid=nobody --regid="$(id -g nobody)" --clear-groups \
    --inh-caps=-all,+dac_override --ambient-caps=-all,+dac_override --bounding-set=-all,+dac_override "${SERVER[@]}"
fi
exec "${SERVER[@]}"
