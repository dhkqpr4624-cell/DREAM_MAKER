#!/usr/bin/env bash
# The Game-Anything CLI from its isolated folder. Use wherever its docs say "ga" or "npx --no-install ga".
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ -z "${GA_CHROMIUM_CHANNEL:-}" ] && command -v google-chrome > /dev/null; then export GA_CHROMIUM_CHANNEL=chrome; fi
exec node "$HERE/game-anything/node_modules/game-anything/harness/cli/ga.mjs" "$@"
