"""Review E1 (EDU-PLAN): the new formats in a real browser at 390x844 and 1024x768 with the debug voice fixture:
a sentence put in order (M32, stones tapped in order), « Je relis » walked through its three readings (M32, M98) and
the previous book reread alone (M56), the accent notes (M31, M56). Screenshots in --shots; prints page errors.
    python3 tools/parcours/e1-browser.py --url http://localhost:8080/parcours.html [--browser-path PATH]
"""
import os, sys, time
from playwright.sync_api import sync_playwright
import argparse
ap = argparse.ArgumentParser(); ap.add_argument('--url', default='http://localhost:8080/parcours.html'); ap.add_argument('--shots', default='/tmp/e1shots'); ap.add_argument('--browser-path', default='/usr/bin/google-chrome')
ARGS = ap.parse_args(); URL = ARGS.url
SH = ARGS.shots; os.makedirs(SH, exist_ok=True)
errors = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=ARGS.browser_path, args=['--autoplay-policy=no-user-gesture-required'])
    for (w, h) in [(390, 844), (1024, 768)]:
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, has_touch=True)
        page = ctx.new_page()
        page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
        page.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' else None)
        page.goto(URL + '?debug&voiced&fast', wait_until='networkidle')
        page.wait_for_selector('#screenSetup:not([hidden])', timeout=10000)
        page.click('#setupStart')
        page.wait_for_selector('#screenHome:not([hidden])')
        for day, want in [(32, ['F6']), (98, ['REREAD']), (31, ['MODEL']), (56, ['REREAD', 'BOOK'])]:
            page.evaluate(f"() => window.__parcours.start({day})")
            page.wait_for_selector('#screenMission:not([hidden])')
            seen = set(); n = 0
            while page.evaluate("() => !!(window.__parcours.run && window.__parcours.step())") and n < 60:
                for _ in range(40):
                    if not page.evaluate("() => !!window.__parcours.run?.walking"): break
                    time.sleep(0.1)
                st = page.evaluate("() => { const s = window.__parcours.step(); return s && { fmt: s.fmt, order: !!s.order, note: !!s.note } }")
                if not st: break
                key = st['fmt'] + ('o' if st['order'] else '') + ('n' if st['note'] else '')
                if key in ('F6o', 'REREAD', 'MODELn', 'BOOK') and key not in seen:
                    seen.add(key); time.sleep(0.8)
                    page.screenshot(path=f'{SH}/d{day}-{w}-{key}.png')
                    if key == 'REREAD':
                        # walk the three readings with the arrow
                        for k in range(4):
                            time.sleep(0.6)
                            btn = page.query_selector('#pActions .p-next, .p-actions .p-next, button.p-next')
                            if not btn: break
                            page.wait_for_function("() => { const b = document.querySelector('button.p-next'); return b && !b.disabled }", timeout=15000)
                            page.screenshot(path=f'{SH}/d{day}-{w}-{key}-{k}.png')
                            if not page.evaluate("() => window.__parcours.step()?.fmt === 'REREAD'"): break
                            page.click('button.p-next')
                        n += 1; continue
                    if key == 'F6o':
                        # build the sentence by tapping the stones in order
                        ans = page.evaluate("() => window.__parcours.step().answer")
                        tiles = page.evaluate("() => window.__parcours.step().tiles")
                        used = set()
                        for g in ans:
                            t = next(t for t in tiles if t['g'] == g and t['id'] not in used); used.add(t['id'])
                            page.click(f".p-pool [data-id='{t['id']}']"); time.sleep(0.15)
                        time.sleep(0.4); page.screenshot(path=f'{SH}/d{day}-{w}-{key}-built.png'); time.sleep(1.2)
                        n += 1; continue
                page.evaluate("() => window.__parcours.correct()")
                time.sleep(0.25); n += 1
            print(day, w, 'seen', sorted(seen))
            page.evaluate("() => document.querySelector('[data-home]')?.click()")
            time.sleep(0.5)
        # a revision opens on its world's Lumis
        page.evaluate("() => window.__parcours.store.update(p => { p.done[40] = { at: Date.now(), placed: true }; })")
        page.evaluate("() => { window.__heard = []; window.__parcours.revise(40, 1); }")
        time.sleep(2)
        heard = page.evaluate("() => window.__heard.slice(0, 6)")
        print('revision opening', heard)
        ctx.close()
    b.close()
bad = [e for e in errors if e.startswith('pageerror')]   # missing MP3s (404) are expected until the Mac records them
print('page errors', bad[:10])
sys.exit(1 if bad else 0)
