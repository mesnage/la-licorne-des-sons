#!/usr/bin/env bash
# Every check of the 100-mission path before playing with the child: node tests, the two browser suites and the
# stress test (interruptions, taps, reloads, failures, five screen sizes, memory, all 100 missions).
# Needs Python 3 with Playwright and Chrome (--browser-path on macOS:
#   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"). Exit code 0 = ready.
set -u
cd "$(dirname "$0")/../.."
BROWSER="${1:-/usr/bin/google-chrome}"
PORT=8765
python3 -m http.server "$PORT" >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
sleep 1
URL="http://localhost:$PORT/parcours.html"
fail=0
run() { echo "== $1"; shift; "$@" > /tmp/parcours-check.log 2>&1 || { fail=1; tail -20 /tmp/parcours-check.log; }; }
run "content build" python3 tools/parcours/build_runtime.py
run "node tests" node --test tools/parcours/parcours.test.mjs
run "smoke (missions 1, 12, 45)" python3 tools/parcours/smoke-browser.py --url "$URL" --browser-path "$BROWSER" --days 1,12,45 --shots /tmp/parcours-shots
run "extras (placement, wheel, bedroom)" python3 tools/parcours/smoke-extra.py --url "$URL" --browser-path "$BROWSER"
run "stress (all scenarios)" python3 tools/parcours/stress-browser.py --url "$URL" --browser-path "$BROWSER"
if [ $fail -eq 0 ]; then echo "ALL CHECKS PASSED"; else echo "SOME CHECKS FAILED"; fi
exit $fail
