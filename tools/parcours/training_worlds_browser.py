"""« La roue des trésors »: how smooth a change of world is (owner, 5 Dec: « It is not smooth at all between worlds when
you select them »). In a real browser, with the real recordings served (no silence routing), at each size:

  * the world picker (from the world's button, and from the pause): tap on a world → the new world fully painted;
  * the portal at ten crystals: the tenth right answer → the next world's doors ready.

Measured on the host page from the tap: time until the new scene is in place and until the doors (or cards) are
usable again, frames (requestAnimationFrame gaps: the longest, and frames missed at 60 Hz), long tasks, layout
shifts, how much of the screen stays the same flat colour on the way (a blank or white flash), whether the scene keeps
moving during the change, where the doors are before and after (a jump), and how often the question is said again.
Then a real tap on the right door must be accepted. Screenshots of each change go to --shots.

    python3 tools/parcours/training_worlds_browser.py --url http://127.0.0.1:8951/index.html [--sizes 390x844,844x390,1024x768] [--json OUT]

Exit 1 when a change is not smooth by the limits below (LIMITS)."""
import argparse, base64, io, json, os, sys, time, urllib.parse
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SILENT = base64.b64decode('SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAADgAAAiIAYWFhYWFhYW1tbW1tbW15eXl5eXl5hoaGhoaGhpKSkpKSkpKenp6enp6eqqqqqqqqqra2tra2tra2w8PDw8PDw8/Pz8/Pz8/b29vb29vb5+fn5+fn5/Pz8/Pz8/P/////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQDaQAAAAAAAAIiRvRARQAAAAAAAAAAAAAAAAD/8xDEAAAAA0gAAAAATEFNRTMuMTAwVVVVVf/zEMQNAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxBoAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEJwAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMQ0AAADSAAAAABVVVVVVVVVVVVVVVVV//MQxEEAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDETgAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMRbAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxGgAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEdQAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSCAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxI8AAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEnAAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSpAAADSAAAAABVVVVVVVVVVVVVVVVV')
from playwright.sync_api import sync_playwright

try:
    from PIL import Image, ImageStat
except ImportError:  # the blank-frame check needs Pillow; the rest runs without it
    Image = None

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://127.0.0.1:8080/index.html')
ap.add_argument('--browser-path', default='/usr/bin/google-chrome')
ap.add_argument('--sizes', default='390x844,844x390,1024x768')
ap.add_argument('--shots', default='/tmp/roue-worlds')
ap.add_argument('--json', default=None)
ap.add_argument('--picks', type=int, default=3, help='world changes from the picker per size')
ap.add_argument('--portal-shots', type=int, default=1, help='screenshots during the portal (blank check; 0: frame timings instead)')
ap.add_argument('--no-limits', action='store_true', help='measure only (the version before the fix)')
args = ap.parse_args()
os.makedirs(args.shots, exist_ok=True)
P = 'window.__parcours'
# what « smooth » means here (a desktop Chrome without throttling; a tablet is slower, the ratios hold)
LIMITS = {'ready_ms': 2500, 'max_gap_ms': 300, 'portal_gap_ms': 700, 'blank': 0.12, 'door_step_px': 12, 'still_ms': 400, 'arrive_ms': 1200}
problems, report = [], {}


def fail(msg):
    problems.append(msg)
    print('PROBLEM', msg, flush=True)


INSTRUMENT = """() => {
  const w = window; w.__m = { frames: [], long: [], shifts: [], t0: performance.now(), arrive: null, swap: null };
  if (!w.__mOn) {
    w.__mOn = true;
    // every host frame: its time, the clock of the scene on top (does the world keep moving?), the iframes in place
    const loop = t => {
      const fs = [...document.querySelectorAll('#pWorld iframe')].filter(x => x.style.visibility !== 'hidden');
      let c = null; try { c = fs.at(-1)?.contentWindow?.meadowScene?.clock?.() ?? null; } catch (e) {}
      const d = [...document.querySelectorAll('[data-road-door]')].map(b => { const r = b.getBoundingClientRect(); return [r.left, r.top]; });
      w.__m.frames.push([t, c, fs.length, d]);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    try { new PerformanceObserver(l => { for (const e of l.getEntries()) w.__m.long.push([e.startTime, e.duration]); }).observe({ type: 'longtask' }); } catch (e) {}
    try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) w.__m.shifts.push([e.startTime, e.value]); }).observe({ type: 'layout-shift' }); } catch (e) {}
  }
}"""
DOORS = """() => [...document.querySelectorAll('[data-road-door]')].map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; })"""
RESET = "() => { const m = window.__m; m.t0 = performance.now(); m.frames = []; m.long = []; m.long0 = 0; m.shifts = []; m.arrive = null; }"


def ready(pg, ms=60000):
    pg.wait_for_function(f"() => {{ const r = {P}.run; return document.body.dataset.pscreen === 'screenEnd' || (r && r.adv && !r.walking && !r.locked && document.querySelector('#pChoices').children.length > 0); }}", timeout=ms)


def flat(png):
    """Share of the screen that is one flat colour (a blank or white veil), from a screenshot."""
    if not Image:
        return 0.0
    im = Image.open(io.BytesIO(png)).convert('L').resize((96, 96))
    px = list(im.tobytes())
    flat_blocks = 0
    for by in range(8):
        for bx in range(8):
            blk = [px[(by * 12 + y) * 96 + bx * 12 + x] for y in range(12) for x in range(12)]
            m = sum(blk) / len(blk)
            if max(abs(v - m) for v in blk) < 3:
                flat_blocks += 1
    return flat_blocks / 64


def measure(pg, tag, act, target_habitat, cards_ok, W=0, H=0, shots=False):
    """Runs `act` (the tap) and measures the change until the doors are usable in `target_habitat`. With `shots`,
    screenshots are taken on the way (they cost frames: the timings of that run are not used)."""
    pg.evaluate(INSTRUMENT)
    doors_before = pg.evaluate(DOORS)
    heard0 = pg.evaluate('() => window.__heard.length')
    step0 = pg.evaluate(f'() => {P}.step()?.id')
    pg.evaluate(RESET)
    act()
    t0 = time.time()
    flats, scene_at, doors_at, arrive_at, k = [], None, None, None, 0
    while time.time() - t0 < 15:
        el = (time.time() - t0) * 1000
        if shots:
            png = pg.screenshot()
            flats.append(flat(png))
            k += 1
            if Image:
                Image.open(io.BytesIO(png)).convert('RGB').resize((W // 3, H // 3)).save(f'{args.shots}/{tag}-{k:02d}-{int(el)}.jpg', quality=70)
        else:
            pg.wait_for_timeout(60)
        st = pg.evaluate(f"() => ({{ r: {P}.round(), moving: !!{P}.world?.state?.().moving, doors: document.querySelectorAll('[data-road-door]').length, cards: document.querySelectorAll('#pChoices .p-choice').length, now: performance.now() - window.__m.t0 }})")
        el = st['now']
        if arrive_at is None and st['r'] and st['r']['walking'] and not st['moving'] and el > 300:
            arrive_at = el
        if scene_at is None and st['r'] and st['r']['scene'] == target_habitat:
            scene_at = el
        usable = st['r'] and not st['r']['walking'] and not st['r']['locked'] and (st['doors'] >= 2 or (cards_ok and st['cards'] >= 2))
        if scene_at is not None and usable and doors_at is None:
            doors_at = el
        if doors_at is not None and el > doors_at + 700:
            break
    m = pg.evaluate("() => window.__m")
    fr = m['frames']
    gaps = [b[0] - a[0] for a, b in zip(fr, fr[1:])]
    missed = sum(max(0, round(g / 16.7) - 1) for g in gaps)
    # the longest stretch where the world on screen stood still (its clock did not move) while the page went on
    still, since = 0, None
    for a, b in zip(fr, fr[1:]):
        if a[1] is not None and b[1] is not None and b[1] == a[1]:
            since = a[0] if since is None else since
            still = max(still, b[0] - since)
        else:
            since = None
    two = [f for f in fr if f[2] >= 2]
    # the doors' signs: the largest move from one frame to the next (a jump), and how far they went in all (a glide)
    step = 0
    for a, b in zip(fr, fr[1:]):
        if a[3] and b[3] and len(a[3]) == len(b[3]):
            step = max(step, max(max(abs(p[0] - q[0]), abs(p[1] - q[1])) for p, q in zip(a[3], b[3])))
    out = {
        'scene_ms': round(scene_at) if scene_at is not None else None,
        'ready_ms': round(doors_at) if doors_at is not None else None,
        'max_gap_ms': round(max(gaps)) if gaps else None,
        'missed_frames': missed, 'frames': len(fr),
        'long_tasks': len(m['long']), 'long_ms': round(sum(d for _, d in m['long'])),
        'cls': round(sum(v for _, v in m['shifts']), 4),
        'still_ms': round(still),
        'door_step_px': round(step),
        'crossfade_ms': round(two[-1][0] - two[0][0]) if len(two) > 1 else 0,
        'big_gaps': [[round(a[0]), round(b[0] - a[0])] for a, b in zip(fr, fr[1:]) if b[0] - a[0] > 150][:8],
        'long': [[round(t), round(d)] for t, d in m['long']][:10],
        'replays': pg.evaluate(f'() => window.__heard.slice({heard0}).length'),
        'same_step': pg.evaluate(f'() => {P}.step()?.id') == step0,
        # round 3: a question's chain has 3 or 4 clips (an approved phoneme after its carrier line): said once at most
        'chain': pg.evaluate(f"() => ({P}.step()?.sound || []).filter(k => typeof k === 'string').length"),
    }
    if arrive_at is not None and scene_at is not None:
        out['arrive_to_scene_ms'] = round(scene_at - arrive_at)
    if shots:
        out['blank'] = round(max(flats, default=0), 2)
    pg.wait_for_timeout(300)
    out['door_jump_px'] = None
    after = pg.evaluate(DOORS)
    if doors_before and after and len(after) == len(doors_before):
        out['door_jump_px'] = max(max(abs(a[0] - b[0]), abs(a[1] - b[1])) for a, b in zip(doors_before, after))
    return out


def check(tag, r, picker=True):
    if args.no_limits:
        return
    if picker and (r['ready_ms'] is None or r['ready_ms'] > LIMITS['ready_ms']):
        fail(f'{tag}: doors usable after {r["ready_ms"]} ms')
    if not picker and (r['ready_ms'] is None or r.get('arrive_to_scene_ms', 1e9) > LIMITS['arrive_ms']):
        fail(f'{tag}: the next world shows {r.get("arrive_to_scene_ms")} ms after she reaches the portal')
    gap_limit = LIMITS['max_gap_ms'] if picker else LIMITS['portal_gap_ms']
    if r['max_gap_ms'] is not None and r['max_gap_ms'] > gap_limit and 'blank' not in r:
        fail(f'{tag}: a frame of {r["max_gap_ms"]} ms (a freeze)')
    if r.get('blank', 0) > LIMITS['blank']:
        fail(f'{tag}: {int(r["blank"] * 100)} % of the screen one flat colour (a blank flash)')
    if r['still_ms'] > LIMITS['still_ms'] and 'blank' not in r:
        fail(f'{tag}: the scene stood still {r["still_ms"]} ms')
    if picker and r['door_step_px'] > LIMITS['door_step_px']:
        fail(f'{tag}: the doors jumped {r["door_step_px"]} px in one frame (moved {r["door_jump_px"]} px in all)')
    if picker and (r['replays'] > max(3, r.get('chain') or 0) or not r['same_step']):
        fail(f'{tag}: question said again {r["replays"]} clips / step changed {not r["same_step"]}')


def tap_right(pg, tag):
    """A real tap on the right answer (door sign or card) must be accepted at once."""
    st = pg.evaluate(f'() => ({{ id: {P}.step().id, answer: {P}.step().answer, i: {P}.round().index }})')
    try:
        pg.locator(f'[data-id="{st["answer"]}"]').first.click(timeout=3000)
    except Exception as e:
        fail(f'{tag}: the right answer cannot be tapped after the change: {str(e)[:100]}')
        pg.evaluate(f'() => {P}.correct()')
    pg.wait_for_function(f"() => {P}.round().index !== {st['i']} || {P}.run.locked", timeout=5000)


def size_run(b, size):
    W, H = map(int, size.split('x'))
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1, is_mobile=W < 900, has_touch=True)
    # a recording not in this checkout (a clone without the MP3s) is answered with silence, never a « pas de son » screen
    ctx.route('**/*.mp3', lambda r: r.fulfill(status=200, body=SILENT, headers={'Content-Type': 'audio/mpeg'})
              if not os.path.isfile(os.path.join(ROOT, urllib.parse.unquote(urllib.parse.urlparse(r.request.url).path).lstrip('/'))) else r.continue_())
    ctx.add_init_script("window.__tts = 0; if (window.speechSynthesis) speechSynthesis.speak = () => { window.__tts++ }; window.__heard = [];")
    pg = ctx.new_page()
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(args.url + '?debug&voiced', wait_until='domcontentloaded')
    pg.evaluate('() => localStorage.clear()')
    pg.reload(wait_until='domcontentloaded')
    pg.wait_for_selector('#setupStart:visible', timeout=30000)
    pg.locator('#setupStart').click()
    pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'")
    pg.evaluate(f"""() => {P}.store.update(p => {{ for (let d = 1; d <= 30; d++) p.done[d] = {{ at: Date.now() - 864e5 * (40 - d), firstOk: 4, scored: 5 }};
      p.welcomed = true; p.demoDone = true; p.helpHinted = true; p.settings.limit = 999; }})""")
    pg.evaluate(f"() => {P}.training()")
    pg.wait_for_selector('.tr-card')
    pg.locator('.tr-card[data-list="voyelles"]').click()
    ready(pg)
    pg.wait_for_timeout(1500)
    cards_ok = W == 844   # a sideways phone keeps the answers as cards
    res = {}
    worlds = ['peluches', 'beach', 'ice', 'forest', 'clouds'][:args.picks]
    for k, hab in enumerate(worlds):
        ready(pg)
        pg.wait_for_timeout(800)
        from_pause = k == 1

        def act(hab=hab, from_pause=from_pause):
            if from_pause:
                pg.locator('#btnPause').click()
                pg.wait_for_function("() => document.querySelector('#pauseDialog').open")
                pg.locator('#pauseWorld').click()
            else:
                pg.locator('#btnWorld').click()
            pg.wait_for_function("() => document.querySelector('#worldDialog').open")
            pg.wait_for_timeout(250)
            pg.evaluate(RESET)
            pg.locator(f'.p-world-option[data-habitat="{hab}"]').click()
        tag = f'{size}-pick{k + 1}-{hab}'
        r = measure(pg, tag, act, hab, cards_ok, W, H, shots=k == 0)
        res[tag] = r
        print(tag, json.dumps(r), flush=True)
        check(tag, r)
        tap_right(pg, tag)
    # the portal: right answers up to the tenth crystal
    ready(pg)
    while pg.evaluate(f'() => {P}.round().index') < 9:
        i = pg.evaluate(f'() => {P}.round().index')
        pg.evaluate(f'() => {P}.correct()')
        pg.wait_for_function(f"() => {P}.round().index !== {i}", timeout=60000)
        ready(pg)
    pg.wait_for_timeout(800)
    hab0 = pg.evaluate(f'() => {P}.round().habitat')
    nxt = pg.evaluate(f'() => {P}.world.state().theme')
    habitats = pg.evaluate("() => [...document.querySelectorAll('#worldChoices .p-world-option')].map(b => b.dataset.habitat)") or \
        ['meadow', 'forest', 'jungle', 'beach', 'ice', 'clouds', 'moon', 'prehistoric', 'desert', 'fairy', 'peluches']
    target_hab = habitats[(nxt + 1) % len(habitats)]
    tag = f'{size}-portal'
    r = measure(pg, tag, lambda: pg.evaluate(f'() => {P}.correct()'), target_hab, cards_ok, W, H, shots=bool(args.portal_shots))
    r['from'], r['to'] = hab0, pg.evaluate(f'() => {P}.round().habitat')
    res[tag] = r
    print(tag, json.dumps(r), flush=True)
    check(tag, r, picker=False)
    tap_right(pg, tag)
    if errors:
        fail(f'{size}: page errors {errors[:3]}')
    if pg.evaluate('window.__tts'):
        fail(f'{size}: device speech used')
    ctx.close()
    return res


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=args.browser_path, args=['--autoplay-policy=no-user-gesture-required'])
    for size in args.sizes.split(','):
        report[size] = size_run(b, size)
    b.close()
if args.json:
    json.dump(report, open(args.json, 'w'), indent=1)
print('PROBLEMS:', len(problems))
for x in problems:
    print(' -', x)
sys.exit(1 if problems else 0)
