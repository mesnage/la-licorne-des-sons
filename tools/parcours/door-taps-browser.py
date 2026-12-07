#!/usr/bin/env python3
"""Real taps on every answer (bug fixes B1, alpha testing 2 Dec): the suites used to answer with __parcours.correct() or
element.click(), which ignore `pointer-events` and anything covering the answer, so a sideways phone where no door took
a tap (css/parcours-map.css) went unnoticed. Here every answer is checked at its centre with elementFromPoint and then
TOUCHED (page.touchscreen.tap, a touch context) at 390×844, 844×390 and 1024×768:

  - missions 12 and 30 (together every door format: F1, F2, F4, F5, F7, F8, F8P, F9, VOCABR, STORY) and both
    revisions of mission 40; each answer must be hit-testable and the tap must be taken (the item moves on);
  - at each size, every door format met in those sessions must have been answered on the doors at least once (F8P is a
    tray of cards under 600 px: answered as cards);
  - a rotation in the middle of a door question (portrait → sideways and back), then a real tap;
  - a resumed mission (reload): the « On reprend… » notice never takes the tap meant for a door;
  - a double tap on « J'ai compris » (MODEL) goes on once: the next explanation is not skipped.

MP3s are answered with a silent clip; ?debug&voiced&fast. Exit code 1 on any failure.

    python3 tools/parcours/door-taps-browser.py --url http://localhost:8080/index.html [--browser-path CHROME]
"""
import argparse, base64, json, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/index.html')
ap.add_argument('--browser-path', default=None)
ap.add_argument('--sizes', default='390x844,844x390,1024x768')
args = ap.parse_args()
SILENT = base64.b64decode('SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAADgAAAiIAYWFhYWFhYW1tbW1tbW15eXl5eXl5hoaGhoaGhpKSkpKSkpKenp6enp6eqqqqqqqqqra2tra2tra2w8PDw8PDw8/Pz8/Pz8/b29vb29vb5+fn5+fn5/Pz8/Pz8/P/////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQDaQAAAAAAAAIiRvRARQAAAAAAAAAAAAAAAAD/8xDEAAAAA0gAAAAATEFNRTMuMTAwVVVVVf/zEMQNAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxBoAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEJwAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMQ0AAADSAAAAABVVVVVVVVVVVVVVVVV//MQxEEAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDETgAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMRbAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxGgAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEdQAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSCAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxI8AAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEnAAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSpAAADSAAAAABVVVVVVVVVVVVVVVVV')
DOOR_FORMATS = {'F1', 'F2', 'F4', 'F5', 'F7', 'F8', 'F8P', 'F9', 'VOCABR', 'STORY'}
P = 'window.__parcours'
failures, errors = [], []
def check(name, ok, detail=''):
    if not ok: failures.append(f'{name}: {detail}')
    print(('ok   ' if ok else 'FAIL ') + name + ('' if ok else '  ' + detail), flush=True)

READY = f"""() => {{ const r = {P}.run; return document.body.dataset.pscreen !== 'screenMission' || !!(r && r.session.steps[r.index] && !r.locked && !r.walking
  && (document.querySelector('#pStim').children.length || document.querySelector('#pActions').children.length || document.querySelector('#pChoices').children.length || document.querySelector('.p-grand'))); }}"""
# where the right answer is, and whether a finger at its centre reaches it
TARGET = f"""() => {{ const P = {P}, s = P.step(); if (!s || !s.options || s.answer === undefined || s.fmt === 'F6') return {{ fmt: s && s.fmt, none: true }};
  const box = document.querySelector(`#pChoices [data-id="${{CSS.escape(String(s.answer))}}"]`);
  if (!box) return {{ fmt: s.fmt, missing: true }};
  const t = box.querySelector('.p-pick') || box, r = t.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y);
  return {{ fmt: s.fmt, id: s.id, index: P.run.index, door: box.hasAttribute('data-road-door'), x, y, w: r.width, inView: y > 0 && y < innerHeight && x > 0 && x < innerWidth,
    hit: !!h && (h === t || t.contains(h)), by: h ? (h.id || String(h.className).split(' ')[0] || h.tagName) : null, pe: getComputedStyle(t).pointerEvents }}; }}"""
TAKEN = f"""([index, id]) => document.body.dataset.pscreen !== 'screenMission' || !{P}.run || {P}.run.index !== index || {P}.run.locked || !!{P}.run.results[id]"""

def context(b, w, h):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=w < 900, has_touch=True)
    ctx.route('**/*.mp3', lambda r: r.fulfill(status=200, body=SILENT, headers={'Content-Type': 'audio/mpeg'}))
    return ctx

def open_page(ctx, query='debug&voiced&fast'):
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(f'{args.url}?{query}', wait_until='domcontentloaded')
    pg.wait_for_selector('#setupStart:visible, #screenHome:not([hidden])', timeout=30000)
    if pg.locator('#setupStart').is_visible(): pg.locator('#setupStart').tap()
    pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'", timeout=30000)
    pg.evaluate(f"{P}.store.update(p => {{ p.welcomed = true; p.demoDone = true; p.helpHinted = true; p.settings.limit = 999; }})")
    return pg

def wait_scene(pg):
    try: pg.wait_for_function(f"{P}.worldReady && {P}.sceneHere", timeout=30000)
    except Exception: check('scene', False, 'the painted world never became ready')

def tap_answer(pg, label, seen, rotate=None):
    """Taps the right answer of the current step for real; returns False when the step has no options."""
    t = pg.evaluate(TARGET)
    if t.get('none'): return False
    if t.get('missing'): check(f'{label} {t["fmt"]} answer present', False, 'no element for the answer'); return True
    if not t['inView']:
        # bring it in view as the child would (a scroll), then measure again
        pg.evaluate("() => { const s = window.__parcours.step(); document.querySelector(`#pChoices [data-id=\"${CSS.escape(String(s.answer))}\"]`)?.scrollIntoView({ block: 'center' }); }")
        pg.wait_for_timeout(150); t = pg.evaluate(TARGET)
    if t['door']: seen.add(t['fmt'])
    where = 'door' if t['door'] else 'card'
    ok_hit = t['hit']
    check(f'{label} {t["fmt"]} {where} hit-testable', ok_hit, f'step {t["index"]}: elementFromPoint gives {t["by"]} (pointer-events {t["pe"]})')
    pg.touchscreen.tap(t['x'], t['y'])
    try:
        pg.wait_for_function(TAKEN, arg=[t['index'], t['id']], timeout=4000); taken = True
    except Exception: taken = False
    check(f'{label} {t["fmt"]} {where} tap taken', taken, f'step {t["index"]}: a real tap on the right answer did nothing')
    if not taken: pg.evaluate(f'{P}.correct()')
    return True

def play(pg, label, seen, rotate_at=None, rotate_to=None, back_to=None):
    for _ in range(80):
        if pg.evaluate('document.body.dataset.pscreen') != 'screenMission': return True
        try: pg.wait_for_function(READY, timeout=20000)
        except Exception: check(f'{label} ready', False, f'stuck at step {pg.evaluate(P + ".run?.index")}'); return False
        if pg.evaluate('document.body.dataset.pscreen') != 'screenMission': return True
        pg.wait_for_timeout(120)
        fmt = pg.evaluate(f'{P}.step()?.fmt')
        if rotate_at and fmt in DOOR_FORMATS and pg.evaluate('!!document.querySelector("[data-road-door]")'):
            # turned sideways in the middle of a door question, then tapped for real
            pg.set_viewport_size(rotate_to); pg.wait_for_timeout(500)
            tap_answer(pg, label + ' rotated', set())
            pg.set_viewport_size(back_to); pg.wait_for_timeout(300)
            rotate_at = None
            continue
        if fmt == 'GRAND':
            # « Avec un grand » (owner, 6 Dec): the grown-up's « C'est fait », tapped for real
            r = pg.evaluate("() => { const b = document.querySelector('.p-grand-done').getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, h = document.elementFromPoint(x, y); return { x, y, hit: !!h?.closest?.('.p-grand-done') }; }")
            check(f'{label} « Avec un grand » « C’est fait » hit-testable', r['hit'], json.dumps(r))
            pg.touchscreen.tap(r['x'], r['y'])
            try: pg.wait_for_function("document.body.dataset.pscreen !== 'screenMission'", timeout=6000); gone = True
            except Exception: gone = False
            check(f'{label} « Avec un grand » « C’est fait » tap taken', gone)
            continue
        if not tap_answer(pg, label, seen): pg.evaluate(f'{P}.correct()')
        pg.wait_for_timeout(80)
    return False

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=args.browser_path, args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    for size in args.sizes.split(','):
        w, h = map(int, size.split('x'))
        ctx = context(b, w, h); pg = open_page(ctx)
        seen, expected = set(), set()
        for day in (12, 30):
            pg.evaluate(f'{P}.start({day})'); pg.wait_for_function("document.body.dataset.pscreen === 'screenMission'"); wait_scene(pg)
            expected |= {s['fmt'] for s in pg.evaluate(f"{P}.run.session.steps.filter(s => s.options && s.options.length >= 2 && s.options.length <= 3).map(s => ({{ fmt: s.fmt }}))") if s['fmt'] in DOOR_FORMATS}
            portrait = w < h and day == 12
            check(f'{size} M{day} finished', play(pg, f'{size} M{day}', seen, rotate_at=portrait, rotate_to={'width': h, 'height': w}, back_to={'width': w, 'height': h}))
            pg.evaluate(f'{P}.map()'); pg.wait_for_timeout(200)
        for n in (1, 2):
            pg.evaluate(f"{P}.store.update(p => {{ for (let k = 1; k <= 40; k++) p.done[k] = p.done[k] || {{ at: Date.now() - 864e5, placed: true }}; p.current = null; }})")
            pg.evaluate(f'{P}.revise(40, {n})'); pg.wait_for_function("document.body.dataset.pscreen === 'screenMission'"); wait_scene(pg)
            expected |= {s['fmt'] for s in pg.evaluate(f"{P}.run.session.steps.filter(s => s.options && s.options.length >= 2 && s.options.length <= 3).map(s => ({{ fmt: s.fmt }}))") if s['fmt'] in DOOR_FORMATS}
            check(f'{size} R{n} of mission 40 finished', play(pg, f'{size} R{n}/40', seen))
            pg.evaluate(f'{P}.map()'); pg.wait_for_timeout(200)
        if w < 600: expected.discard('F8P')   # a tray of three cards under 600 px (layout.js trayCards)
        missing = sorted(expected - seen)
        check(f'{size} every door format answered on the doors', not missing, f'never on doors: {missing}')

        # a resumed mission: the « On reprend… » notice is up while the first item is there; a real tap reaches the door
        pg.evaluate(f'{P}.start(12)'); pg.wait_for_function("document.body.dataset.pscreen === 'screenMission'"); wait_scene(pg)
        for _ in range(6):
            pg.wait_for_function(READY); pg.evaluate(f'{P}.correct()'); pg.wait_for_timeout(150)
        # the missions played above were today's: they are moved to yesterday so Paillette is awake
        pg.evaluate(f"{P}.store.update(p => {{ for (const x of Object.values(p.done)) x.at -= 2 * 864e5; }})")
        pg.reload(wait_until='domcontentloaded'); pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'", timeout=30000)
        pg.locator('#btnAdventure').tap(); pg.wait_for_function("document.body.dataset.pscreen === 'screenMap'")
        pg.wait_for_timeout(300); pg.locator('#btnContinue').tap()
        pg.wait_for_function("document.body.dataset.pscreen === 'screenMission'"); wait_scene(pg)
        for _ in range(8):
            pg.wait_for_function(READY)
            if pg.evaluate('!!document.querySelector("[data-road-door]")'): break
            pg.evaluate(f'{P}.correct()'); pg.wait_for_timeout(150)
        pg.evaluate("() => { const n = document.getElementById('mNote'); n.textContent = 'On reprend là où on en était !'; n.hidden = false; }")  # as at the resume
        check(f'{size} notice lets taps through', pg.evaluate("getComputedStyle(document.getElementById('mNote')).pointerEvents") == 'none')
        tap_answer(pg, f'{size} resumed with the notice', set())
        pg.evaluate(f'{P}.map()'); pg.wait_for_timeout(200)
        ctx.close()

    # a double tap on « J'ai compris »: the next model step is not skipped (real speed: the arrow is there once the card is)
    ctx = context(b, 390, 844); pg = open_page(ctx, 'debug&voiced')
    pg.evaluate(f'{P}.start(12)'); pg.wait_for_function("document.body.dataset.pscreen === 'screenMission'")
    for _ in range(30):
        pg.wait_for_function(READY, timeout=30000)
        if pg.evaluate(f"{P}.step().fmt === 'MODEL' && !!{P}.run.session.steps[{P}.run.index + 1] && {P}.run.session.steps[{P}.run.index + 1].fmt === 'MODEL'"): break
        pg.evaluate(f'{P}.correct()'); pg.wait_for_timeout(200)
    i = pg.evaluate(f'{P}.run.index')
    # parent test A (m1): the arrow waits (hidden) while the bridge line before the letter card is said
    pg.wait_for_function("() => { const a = document.querySelector('#pActions .p-arrow'); return a && getComputedStyle(a).visibility === 'visible'; }", timeout=30000)
    box = pg.locator('#pActions .p-arrow').bounding_box()
    x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    pg.touchscreen.tap(x, y); pg.wait_for_timeout(120); pg.touchscreen.tap(x, y); pg.wait_for_timeout(900)
    check('double tap on « J’ai compris » goes on once', pg.evaluate(f'{P}.run.index') == i + 1, f'index {i} → {pg.evaluate(P + ".run.index")}')
    ctx.close()
    b.close()

check('no page error', not errors, '; '.join(errors[:3]))
print(f'\n{len(failures)} failure(s)')
sys.exit(1 if failures else 0)
