#!/usr/bin/env bash
# Every check of the 100-mission path before playing with the child: content build, voice gate, node tests, the
# offline list, lint, the browser suites (smoke, extras, state flows and safety paths, presence, stress, the crawl of
# child steps at five sizes: target sizes, nothing hidden, voice matches screen) and the offline test.
# Default (≤ 15 min): content, voices, node tests, lint, play3 (three missions timed with real voices), smoke, extras,
# flows, presence and offline. FULL=1 adds the overlapping long suites (stress, and the crawl: 25 missions at five
# sizes, CRAWL=full plays all 100) for a nightly run.
# Needs Python 3 with Playwright and Chrome (--browser-path on macOS:
#   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"). Exit code 0 = ready.
#   PORT=8783 bash tools/parcours/check-all.sh [browser]     (the offline test uses PORT + 10: it stops its own server)
set -u
cd "$(dirname "$0")/../.."
BROWSER="${1:-/usr/bin/google-chrome}"
PORT="${PORT:-8765}"
python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
sleep 1
URL="http://localhost:$PORT/parcours.html"
fail=0
LOG=$(mktemp /tmp/parcours-check.XXXXXX)
run() { echo "== $1"; shift; "$@" > "$LOG" 2>&1 || { fail=1; tail -20 "$LOG"; }; }
run "content build" python3 tools/parcours/build_runtime.py
if command -v ffmpeg >/dev/null 2>&1 && python3 -c 'import numpy' 2>/dev/null; then
  # review p4: the held sounds and the glides rebuilt from the approved recordings in a temporary folder (pitch jumps
  # between 10 ms frames ≤ 5 % for vowels, no pulsing r, joins on one note)
  run "held sounds and glides (stretch_sounds.py --check, glides.py --check)" bash -c "python3 tools/parcours/stretch_sounds.py --check && python3 tools/parcours/glides.py --check"
else
  echo "== ffmpeg or numpy missing: held sounds and glides not measured"
fi
run "voice gate (locked missions, recording queue)" python3 tools/parcours/voice_gate.py
python3 tools/parcours/voice_gate.py 2>/dev/null | sed -n '2,6p'
run "node tests" node --test tools/parcours/*.test.mjs
run "offline list up to date" node tools/parcours/offline_files.mjs --check
if command -v eslint >/dev/null 2>&1; then
  run "eslint (parcours, service worker)" eslint js/parcours tools/parcours/*.mjs sw.js
else
  echo "== eslint not installed: skipped"
fi
run "review E1 formats (sentence in order, Je relis, accent notes)" python3 tools/parcours/e1-browser.py --url "$URL" --browser-path "$BROWSER" --shots /tmp/parcours-e1
run "play3 (missions 1, 30, 70: first item ≤ 6 s, walks ≤ 3 s, retry, end)" python3 tools/parcours/play3-browser.py --url "$URL" --browser-path "$BROWSER" --days 1,30,70
run "smoke (missions 1, 12, 45)" python3 tools/parcours/smoke-browser.py --url "$URL" --browser-path "$BROWSER" --days 1,12,45 --shots /tmp/parcours-shots
run "extras (workshops, wheel, bedroom)" python3 tools/parcours/smoke-extra.py --url "$URL" --browser-path "$BROWSER"
run "flows (voice guard, workshop, pause clock, final walk, no sound, old browsers, parents, backup)" python3 tools/parcours/flows-browser.py --url "$URL" --browser-path "$BROWSER"
run "path (home, worlds, winding path, ending, Paillette walks, isolated test mode; three sizes)" python3 tools/parcours/path-browser.py --url "$URL" --browser-path "$BROWSER"
run "door taps (real touches on every door format, missions and revisions, 390×844, 844×390, 1024×768)" python3 tools/parcours/door-taps-browser.py --url "$URL" --browser-path "$BROWSER"
run "bug fixes B1 (saves, map, world end, after 100, spin, daily time, suivi, parents)" python3 tools/parcours/b1-browser.py --url "$URL" --browser-path "$BROWSER"
run "fables pilot (fable layer, album at three sizes, A5 print, bedtime, switch)" python3 tools/parcours/fables-browser.py --url "$URL" --browser-path "$BROWSER" --shots /tmp/parcours-fables
run "ten fables (10-chapter map, album stones, end of a chapter, Ma bibliothèque, Paillette mode; three sizes)" python3 tools/parcours/fables-map-browser.py --url "$URL" --browser-path "$BROWSER" --shots /tmp/parcours-fables-map
run "presence (taps, lanterns, music buses, beats)" python3 tools/parcours/presence-browser.py --url "$URL" --browser-path "$BROWSER"
if [ "${FULL:-0}" = 1 ]; then
run "stress (all scenarios)" python3 tools/parcours/stress-browser.py --url "$URL" --browser-path "$BROWSER"
run "blend (she reads the word before the voice; thumbs help in missions 1-2 only)" python3 tools/parcours/blend-browser.py --url "$URL" --browser-path "$BROWSER"
run "crawl (${CRAWL:-sample} missions + workshops, five sizes: targets, nothing hidden, voice matches screen)" python3 tools/parcours/crawl-browser.py --url "$URL" --browser-path "$BROWSER"
fi
run "offline (install, no network, deployment)" python3 tools/parcours/offline-browser.py --port $((PORT + 10)) --browser-path "$BROWSER"
rm -f "$LOG"
if [ $fail -eq 0 ]; then echo "ALL CHECKS PASSED"; else echo "SOME CHECKS FAILED"; fi
exit $fail
