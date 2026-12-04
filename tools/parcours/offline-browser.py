"""Paillette 100 jours without a connection (SE W1). Starts its own local server so it can be stopped like a lost
Wi-Fi, and serves a tiny main-game list in place of js/pwa-files.js (the file itself is never touched) so only the
parcours' own offline list is installed.

  1. online: the worker installs, the parcours list lands in its own cache, the voices of the missions to come are kept
  2. server stopped: the page boots, mission 1 is played end to end with its recordings and the painted world, every
     recorded clip mission 58 can play is there, mission 58 is played to the end; zero failed requests
The pages use the debug-only voice fixture (?debug&voiced): clips still to record count as recorded and are silent,
so the missions open for the child while the recordings wait; every real recording is fetched and kept as usual.
  2b. albums (team step I): their pictures are not installed; albums 1-5 (missions 1-57 done) were kept online, so
     offline album 1 opens with every picture; album 6, opened offline before it was ever kept, shows the friendly
     « not on this device yet » page, never a broken page
  3. a deployment (new list version, one file changed): the new worker copies unchanged files, prunes the old cache;
     server stopped again: the parcours still boots and plays

python3 tools/parcours/offline-browser.py [--port 8793] [--browser-path /usr/bin/google-chrome]
"""
import argparse, json, re, threading, time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
ap = argparse.ArgumentParser()
ap.add_argument('--port', type=int, default=8793)
ap.add_argument('--browser-path', default='/usr/bin/google-chrome')
args = ap.parse_args()
BASE = f'http://localhost:{args.port}'
STATE = {'bump': False, 'worker': []}
results, failures = {}, []


def check(name, ok, detail=''):
    results[name] = 'ok' if ok else f'FAIL {detail}'
    print(name, results[name], flush=True)
    if not ok:
        failures.append(f'{name}: {detail}')


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def send_text(self, text, kind='text/javascript'):
        body = text.encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split('?')[0]
        if (self.headers.get('Referer') or '').split('?')[0].endswith('/sw.js'):
            STATE['worker'].append(path.lstrip('/'))   # fetched by the worker itself (its install)
        if path == '/js/pwa-files.js':
            return self.send_text('self.LICORNE_PWA = {"version":"offline-test","files":["favicon.svg"]};\n')
        if path == '/js/parcours/offline-files.js':
            text = (ROOT / 'js/parcours/offline-files.js').read_text(encoding='utf-8')
            if STATE['bump']:
                # a deployment: a new version, and parcours.html "changed" (its hash differs, so it is fetched again)
                text = re.sub(r'"version":"([0-9a-f]+)"', r'"version":"\1b"', text)
                text = re.sub(r'(\["parcours\.html",")[0-9a-f]+', r'\g<1>000000000000', text)
            return self.send_text(text)
        return super().do_GET()


class Server:
    def __init__(self):
        self.httpd = None

    def start(self):
        ThreadingHTTPServer.allow_reuse_address = True
        self.httpd = ThreadingHTTPServer(('127.0.0.1', args.port), partial(Handler, directory=str(ROOT)))
        threading.Thread(target=self.httpd.serve_forever, daemon=True).start()

    def stop(self):
        if self.httpd:
            self.httpd.shutdown(); self.httpd.server_close(); self.httpd = None


QUESTION = "() => { const r = window.__parcours.run; return !!(r && r.session.steps[r.index] && !r.locked && !window.__parcours.run?.walking && ['#pStim', '#pChoices', '#pActions'].some(q => document.querySelector(q).children.length)) }"


def play_to_end(pg, limit=200, t=20):
    for _ in range(limit):
        if pg.evaluate("() => document.body.dataset.pscreen") == 'screenEnd':
            return True
        try:
            pg.wait_for_function(f"() => ({QUESTION})() || document.body.dataset.pscreen === 'screenEnd'", timeout=t * 1000)
        except Exception:
            return False
        if pg.evaluate("() => document.body.dataset.pscreen") == 'screenEnd':
            return True
        i = pg.evaluate("() => window.__parcours.run.index")
        pg.evaluate("() => window.__parcours.correct()")
        try:
            pg.wait_for_function(f"() => !window.__parcours.run || window.__parcours.run.index !== {i}", timeout=t * 1000)
        except Exception:
            return False
    return pg.evaluate("() => document.body.dataset.pscreen") == 'screenEnd'


def wait_kept(pg, t=180):
    """Waits until the voices asked for are kept (the job restarts when the worker takes control)."""
    end = time.time() + t
    while time.time() < end:
        r = pg.evaluate("() => window.__parcours.keeping.then(r => r)")
        if r and not r.get('skipped') and r['done'] + r['failed'] == r['total']:
            return r
        time.sleep(1)
    return None


CACHES = """async () => { const out = {}; for (const n of await caches.keys()) { const k = await (await caches.open(n)).keys(); out[n] = k.map(r => new URL(r.url).pathname.slice(1)); } return out; }"""

server = Server()
server.start()
listed = json.loads((ROOT / 'js/parcours/offline-files.js').read_text(encoding='utf-8').split('self.PARCOURS_OFFLINE = ', 1)[1].rstrip().rstrip(';'))
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=args.browser_path, args=['--autoplay-policy=no-user-gesture-required'])
        ctx = b.new_context(viewport={'width': 1024, 'height': 768}, has_touch=True)
        pg = ctx.new_page()
        errs, failed = [], []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('requestfailed', lambda r: failed.append(r.url.replace(BASE + '/', '')))

        # ---- 1. online: install, keep
        pg.goto(BASE + '/parcours.html?debug&voiced&pwa=1', wait_until='networkidle')
        pg.wait_for_selector('#screenSetup:not([hidden])', timeout=15000)
        pg.click('#setupStart')
        pg.wait_for_function("() => navigator.serviceWorker.controller !== null", timeout=120000)
        caches = pg.evaluate(CACHES)
        name = 'licorne-parcours-v1-' + listed['version']
        check('install.parcours_cache', name in caches and sorted(caches[name]) == sorted(f for f, _ in listed['files']),
              f'{list(caches)} {len(caches.get(name, []))}/{len(listed["files"])}')
        check('install.no_voice_at_install', not any(f.endswith('.mp3') for f in caches.get(name, [])))
        check('install.no_album_picture_at_install', not any(f.startswith('assets/fables/') for f in caches.get(name, [])))
        r1 = wait_kept(pg)
        check('keep.first_missions', bool(r1) and r1['failed'] == 0 and r1['total'] > 100, json.dumps(r1))
        pg.evaluate("() => { window.__parcours.store.update(p => { for (let d = 1; d <= 57; d++) p.done[d] = { at: Date.now(), placed: true }; }); document.querySelector('[data-home]').click(); }")
        r2 = wait_kept(pg)
        check('keep.up_to_next_missions', bool(r2) and r2['failed'] == 0, json.dumps(r2))
        need58 = pg.evaluate("""async () => { const v = await import('./js/parcours/voicecheck.js'); const voice = await import('./js/parcours/voice.js');
          return voice.clipFiles(v.missionNeeds(window.__parcours.content, 58)); }""")

        # ---- 2. no network at all
        server.stop()
        failed.clear()
        pg.goto(BASE + '/parcours.html?debug&voiced&pwa=1', wait_until='load')
        pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'", timeout=20000)
        check('offline.boots', True)
        pg.evaluate("() => window.__parcours.start(1)")
        ok1 = play_to_end(pg)
        check('offline.mission1_played_with_voice_and_world', ok1 and pg.evaluate("() => window.__parcours.worldReady"), f'end {ok1}')
        missing = pg.evaluate("async files => { const bad = []; for (const f of files) { try { const r = await fetch(f); if (!r.ok) bad.push(f); } catch (e) { bad.push(f); } } return bad; }", need58)
        check('offline.mission58_clips_all_there', not missing and len(need58) > 300, f'{len(missing)} of {len(need58)} missing: {missing[:3]}')
        pg.goto(BASE + '/parcours.html?debug&voiced&pwa=1&fast', wait_until='load')
        pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'", timeout=20000)
        pg.evaluate("() => window.__parcours.start(58)")
        ok58 = play_to_end(pg, t=90)   # fast mode still waits for the painted walks
        check('offline.mission58_played', ok58)
        check('offline.zero_failed_requests', not failed, str(failed[:5]))

        # ---- 2b. albums offline: kept ones open whole, a never-kept one says so kindly
        ALBUM = """async id => { window.__parcours.books(); await window.__parcours.readAlbum(id);
          const box = document.querySelector('#albumReader'); await new Promise(r => setTimeout(r, 600));
          const imgs = [...box.querySelectorAll('img')].filter(i => getComputedStyle(i).visibility !== 'hidden');
          const out = { open: !box.hidden, offline: !!box.querySelector('.alb-offline'), pages: window.__parcours.album?.pages || 0,
            broken: imgs.filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src')), text: box.innerText.slice(0, 160) };
          box.querySelector('.alb-close')?.click(); return out; }"""
        a1 = pg.evaluate(ALBUM, 'lievre-tortue')
        check('offline.album1_kept_opens_whole', a1['open'] and not a1['offline'] and a1['pages'] >= 9 and not a1['broken'], json.dumps(a1, ensure_ascii=False))
        a1p = pg.evaluate("""async () => { const box = document.querySelector('#albumReader'); window.__parcours.books(); await window.__parcours.readAlbum('lievre-tortue');
          const bad = []; for (let k = 0; k < 10; k++) { await new Promise(r => setTimeout(r, 250)); box.querySelectorAll('.alb-stage img').forEach(i => { if (!i.naturalWidth) bad.push(i.getAttribute('src')); });
          box.querySelector('.alb-next')?.click(); } box.querySelector('.alb-close')?.click(); return bad; }""")
        check('offline.album1_every_page_picture', not a1p, str(a1p[:3]))
        # Fables F1 (I2): an album's pictures are kept from its first episode (album 6 was kept while mission 58 was
        # played online); album 7, reached only now offline (missions 61-70 marked), was never kept
        pg.evaluate("() => window.__parcours.store.update(p => { for (let d = 58; d <= 70; d++) p.done[d] = { at: Date.now(), placed: true }; })")
        a6 = pg.evaluate(ALBUM, 'chene-roseau')
        check('offline.album7_never_kept_friendly_page', a6['open'] and a6['offline'] and not a6['broken'] and 'Internet' in a6['text'], json.dumps(a6, ensure_ascii=False))
        a6k = pg.evaluate(ALBUM, 'renard-raisins')
        check('offline.album6_kept_from_its_first_episode', a6k['open'] and not a6k['offline'] and not a6k['broken'], json.dumps(a6k, ensure_ascii=False))
        pg.evaluate("() => window.__parcours.store.update(p => { for (let d = 58; d <= 60; d++) delete p.done[d]; })")
        failed.clear()

        # ---- 3. a deployment, then offline again
        server.start()
        STATE['bump'] = True
        STATE['worker'].clear()
        t0 = time.time()
        pg.goto(BASE + '/parcours.html?debug&voiced&pwa=1', wait_until='networkidle')
        pg.evaluate("() => navigator.serviceWorker.getRegistration().then(r => r.update())")
        new = 'licorne-parcours-v1-' + listed['version'] + 'b'
        swapped = False
        for _ in range(90):
            st = pg.evaluate(f"async () => {{ const k = await caches.keys(); const r = await navigator.serviceWorker.getRegistration(); return {{ k, installing: r.installing?.state || null, waiting: r.waiting?.state || null, active: r.active?.state || null }}; }}")
            if new in st['k'] and name not in st['k']:
                swapped = True
                break
            time.sleep(1)
        results['update.seconds'] = round(time.time() - t0, 1)
        listed_names = {f for f, _ in listed['files']}
        refetched = sorted(set(STATE['worker']) & listed_names)
        check('update.only_changed_files_downloaded', refetched == ['parcours.html'], str(refetched[:8]))
        caches = pg.evaluate(CACHES)
        check('update.new_cache_old_pruned', swapped and len(caches.get(new, [])) == len(listed['files']), str({k: len(v) for k, v in caches.items()}))
        server.stop()
        failed.clear()
        try:   # a load that never ends is reported as a failed check below, with the results so far (not a crash)
            pg.goto(BASE + '/parcours.html?debug&voiced&pwa=1&fast', wait_until='load')
        except Exception:
            pass
        try:
            pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'", timeout=20000)
            booted = True
        except Exception:
            booted = False
        check('update.offline_boots_after_deploy', booted, pg.evaluate("() => document.body.innerText.slice(0, 120)"))
        if booted:
            pg.evaluate("() => window.__parcours.start(12)")
            check('update.offline_plays_after_deploy', play_to_end(pg, t=90))
        check('update.zero_failed_requests', not failed, str(failed[:5]))
        check('no_errors', not errs, str(errs[:3]))
        b.close()
finally:
    server.stop()

print(json.dumps(results, ensure_ascii=False, indent=1))
if failures:
    print('\n'.join(['FAILED:'] + failures))
    raise SystemExit(1)
