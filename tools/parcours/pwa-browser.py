"""The installable game (PWA): one service worker (sw.js on scope ./) for the one game.

index.html registers sw.js; the old bookmark parcours.html opens index.html (its ?… kept) under the same worker; the
web app manifest starts at index.html; the worker keeps the game's list in its versioned cache and removes the caches
of the games that were removed (6 Dec 2026), never a voice kept on the device. Round trip index → parcours.html →
index: always one registration, one active worker, nothing installing or waiting. Starts its own tools/serve.py.

python3 tools/parcours/pwa-browser.py [--port 8791] [--browser-path /usr/bin/google-chrome]
"""
import argparse, json, subprocess, sys, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
parser = argparse.ArgumentParser()
parser.add_argument('--port', type=int, default=8791)
parser.add_argument('--browser-path', default='/usr/bin/google-chrome')
args = parser.parse_args()
BASE = f'http://127.0.0.1:{args.port}'
server = subprocess.Popen([sys.executable, str(ROOT / 'tools/serve.py'), '--port', str(args.port)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
for _ in range(50):
    try: urllib.request.urlopen(BASE + '/favicon.svg', timeout=1).close(); break
    except Exception: time.sleep(.1)

STATE = """async () => { const regs = await navigator.serviceWorker.getRegistrations(); const names = await caches.keys();
  return { regs: regs.map(r => ({ scope: r.scope, active: r.active?.scriptURL || null, installing: !!r.installing, waiting: !!r.waiting })),
    controller: navigator.serviceWorker.controller?.scriptURL || null, caches: names.sort() }; }"""
failures = []
def check(name, ok, detail=''):
    print(('ok   ' if ok else 'FAIL ') + name + ('' if ok else '  ' + detail), flush=True)
    if not ok: failures.append(name)
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=args.browser_path, headless=True, args=['--no-sandbox'])
        context = browser.new_context(viewport={'width': 1024, 'height': 768})
        page = context.new_page(); errors = []; failed = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('response', lambda r: failed.append(f'{r.status} {r.url}') if r.status >= 400 and not r.url.endswith('.mp3') else None)
        # an earlier visit left the removed games' caches (their shell and its voices) and a kept voice
        page.goto(BASE + '/favicon.svg')
        page.evaluate("""async () => { await (await caches.open('licorne-shell-v2-0ld')).put('/x', new Response('old'));
          await (await caches.open('licorne-media-v1')).put('/audio/kept.mp3', new Response('voice')); }""")
        page.goto(BASE + '/index.html?pwa=1', wait_until='domcontentloaded')
        page.evaluate('navigator.serviceWorker.ready.then(() => new Promise(done => navigator.serviceWorker.controller ? done() : navigator.serviceWorker.addEventListener("controllerchange", done, {once:true})))')
        page.wait_for_timeout(1500)
        first = page.evaluate(STATE)
        check('index_installs_sw_js', len(first['regs']) == 1 and first['regs'][0]['active'] == BASE + '/sw.js', json.dumps(first))
        check('game_list_cached', any(n.startswith('licorne-parcours-v1-') for n in first['caches']) and not any(n.endswith('-none') for n in first['caches']), json.dumps(first['caches']))
        check('removed_games_cache_pruned', 'licorne-shell-v2-0ld' not in first['caches'], json.dumps(first['caches']))
        check('kept_voices_stay', page.evaluate("async () => !!(await (await caches.open('licorne-media-v1')).match('/audio/kept.mp3'))"))
        man = page.evaluate("async () => { const l = document.querySelector('link[rel=manifest]'); const m = await (await fetch(l.href)).json(); return { start: new URL(m.start_url, l.href).href, scope: new URL(m.scope, l.href).href }; }")
        check('manifest_starts_at_index', man['start'] == BASE + '/index.html' and man['scope'] == BASE + '/', json.dumps(man))
        for i, path in enumerate(['/parcours.html?pwa=1&debug', '/index.html?pwa=1', '/?pwa=1']):
            page.goto(BASE + path, wait_until='load'); page.wait_for_timeout(2500)
            st = page.evaluate(STATE)
            one = len(st['regs']) == 1 and st['regs'][0]['active'] == BASE + '/sw.js' and not st['regs'][0]['installing'] and not st['regs'][0]['waiting']
            check(f'round_trip_{i + 1}_{path.split("?")[0][1:] or "root"}_same_worker', one and st['controller'] == BASE + '/sw.js', json.dumps(st))
            if path.startswith('/parcours.html'):
                check('old_bookmark_opens_index_with_its_query', page.url == BASE + '/index.html?pwa=1&debug', page.url)
            check(f'round_trip_{i + 1}_game_ready', page.evaluate("() => !!document.body.dataset.pscreen"))
        # offline: the page and its code come from the kept copies
        context.set_offline(True)
        page.goto(BASE + '/index.html?pwa=1', wait_until='load'); page.wait_for_timeout(2500)
        check('offline_game_opens', page.evaluate("() => !!document.body.dataset.pscreen"))
        context.set_offline(False)
        check('no_page_errors', not errors, json.dumps(errors[:3]))
        check('no_failed_request', not failed, json.dumps(failed[:5]))
        browser.close()
finally:
    server.terminate(); server.wait(timeout=5)
print('PWA checks', 'FAILED: ' + ', '.join(failures) if failures else 'passed')
sys.exit(1 if failures else 0)
