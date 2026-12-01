"""One app, one service worker (UX r5 plan, item 3): index.html and parcours.html register the same sw.js on scope ./.
Round trip index → parcours → index → parcours: always one registration, one active worker with the same script
address, nothing installing or waiting (no re-install), no stray « -none » cache, and the game shell's cache is never
emptied by the parcours. Starts its own tools/serve.py, like tools/test-pwa-browser.py.

python3 tools/parcours/sw-single-browser.py [--port 8791] [--browser-path /usr/bin/chromium]
"""
import argparse, json, subprocess, sys, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
parser = argparse.ArgumentParser()
parser.add_argument('--port', type=int, default=8791)
parser.add_argument('--browser-path', default='/usr/bin/chromium')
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
        page = context.new_page(); errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(BASE + '/index.html?pwa=1', wait_until='domcontentloaded')
        page.evaluate('navigator.serviceWorker.ready.then(() => new Promise(done => navigator.serviceWorker.controller ? done() : navigator.serviceWorker.addEventListener("controllerchange", done, {once:true})))')
        first = page.evaluate(STATE)
        shell = [n for n in first['caches'] if n.startswith('licorne-shell-')]
        check('index_installs_sw_js', len(first['regs']) == 1 and first['regs'][0]['active'] == BASE + '/sw.js' and len(shell) == 1, json.dumps(first))
        for i, path in enumerate(['/parcours.html?pwa=1', '/index.html?pwa=1', '/parcours.html?pwa=1']):
            page.goto(BASE + path, wait_until='load'); page.wait_for_timeout(4000)
            st = page.evaluate(STATE)
            one = len(st['regs']) == 1 and st['regs'][0]['active'] == BASE + '/sw.js' and not st['regs'][0]['installing'] and not st['regs'][0]['waiting']
            check(f'round_trip_{i + 1}_{path.split("?")[0][1:]}_same_worker', one and st['controller'] == BASE + '/sw.js', json.dumps(st))
            check(f'round_trip_{i + 1}_caches_kept', all(n in st['caches'] for n in shell) and not any(n.endswith('-none') for n in st['caches'])
                  and any(n.startswith('licorne-parcours-v1-') for n in st['caches']), json.dumps(st['caches']))
        check('no_page_errors', not errors, json.dumps(errors[:3]))
        browser.close()
finally:
    server.terminate(); server.wait(timeout=5)
print('Single worker checks', 'FAILED: ' + ', '.join(failures) if failures else 'passed')
sys.exit(1 if failures else 0)
