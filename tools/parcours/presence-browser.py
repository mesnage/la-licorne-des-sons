"""Browser check of sound and presence in a mission (D2): taps on Paillette, Momo and the animals never answer and are
rate-limited; a door still answers; lanterns light one per solved item; music is silent for listening items; pause
and a hidden page silence every bus (measured on the master output); effects and babble peak at or below -12 dBFS
(rendered offline); extra live nodes stay <= 40 during every comic beat; reduced motion turns a beat into a giggle.
python3 tools/parcours/presence-browser.py --url http://localhost:8784/parcours.html [--browser-path ...]
"""
import argparse, json, sys, time
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/parcours.html')
ap.add_argument('--browser-path', default=None)
args = ap.parse_args()
fails, errors = [], []

def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

SCENE = "document.querySelector('.painted-scene').contentWindow.meadowScene"
P = 'window.__parcours'

def open_mission(ctx, day, extra=''):
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    page.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' else None)
    page.goto(args.url + '?debug&test' + extra, wait_until='networkidle')
    page.wait_for_selector('#screenSetup:not([hidden])', timeout=8000)
    page.click('#setupStart')
    page.wait_for_selector('#screenHome:not([hidden])')
    page.evaluate(f"() => {P}.start({day})")
    page.wait_for_selector('#screenMission:not([hidden])')
    page.wait_for_function(f"() => {P}.worldReady && !window.__parcours.run?.walking", timeout=15000)
    time.sleep(0.8)
    return page

def snapshot(page):
    return page.evaluate(f"() => ({{i: {P}.run.index, r: Object.keys({P}.run.results).length, log: {P}.store.profile.log.length}})")

def tap(page, who):
    """Taps the centre of Paillette, Momo or an animal in the view on screen; returns False when not visible."""
    pt = page.evaluate(f"""() => {{ const f = document.querySelector('.painted-scene'), fr = f.getBoundingClientRect(), t = {SCENE}.pokeTargets();
      const r = t && t['{who}']; if (!r || !r.width) return null;
      return {{x: fr.x + r.x + r.width / 2, y: fr.y + r.y + r.height * .55}}; }}""")
    if not pt: return False
    page.touchscreen.tap(pt['x'], pt['y'])
    return True

def reactions(page):
    return page.evaluate(f"() => {P}.ambience.stats.reactions")

def wait_step(page, before):
    for _ in range(80):
        time.sleep(0.15)
        if page.evaluate(f"() => !{P}.run || {P}.run.index !== {before}"): break
    page.wait_for_function("() => !window.__parcours.run?.walking", timeout=15000)
    time.sleep(0.5)

def answer_current(page):
    before = page.evaluate(f"() => {P}.run.index")
    page.evaluate(f"() => {P}.correct()")
    wait_step(page, before)

def output_peak(page, ms=500):
    """Largest sample on the master bus over `ms` (an analyser tapped on the real output)."""
    return page.evaluate("""async ms => { const m = window.__parcours.ambience.music, bus = m.buses().master, ctx = bus.context;
      if (!window.__tap) { window.__tap = ctx.createAnalyser(); window.__tap.fftSize = 2048; bus.connect(window.__tap); }
      const a = window.__tap, buf = new Float32Array(a.fftSize); let peak = 0; const end = performance.now() + ms;
      while (performance.now() < end) { a.getFloatTimeDomainData(buf); for (const v of buf) peak = Math.max(peak, Math.abs(v)); await new Promise(r => setTimeout(r, 40)); }
      return peak; }""", ms)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=args.browser_path or '/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])

    # ---------- phone: taps, doors, lanterns, quiet items, pause, hidden page ----------
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    page = open_mission(ctx, 3)
    step = page.evaluate(f"() => {P}.step().fmt")
    doors = page.evaluate("() => document.querySelectorAll('[data-road-door]').length")
    check(doors > 0, f'mission 3 opens on doors ({step}, {doors} doors)')
    st0 = snapshot(page)
    r0 = reactions(page)
    hits = 0
    for who in ('paillette', 'momo', 'animal'):
        if tap(page, who): hits += 1
        time.sleep(1.3)
    check(reactions(page) - r0 >= 2, f'crossroads: taps on Paillette, Momo and the animal react ({reactions(page) - r0} of {hits})')
    check(snapshot(page) == st0, 'crossroads: taps never answer, never log, never advance')
    r1 = reactions(page)
    tap(page, 'paillette'); time.sleep(0.3); tap(page, 'paillette'); time.sleep(0.3)
    check(reactions(page) - r1 == 1, 'two taps 0.3 s apart: one reaction (rate limit 1.2 s)')
    lit0 = page.evaluate(f"() => {SCENE}.state().lanterns.fork.lit")
    answer_id = page.evaluate(f"() => {P}.step().answer")
    page.click(f'[data-road-door][data-id="{answer_id}"]')
    check(page.evaluate(f"() => Object.keys({P}.run.results).length") == st0['r'] + 1, 'a door tap still answers')
    time.sleep(1.6)
    L = page.evaluate(f"() => {SCENE}.state().lanterns")
    check(L['fork']['lit'] == lit0 + 1 and L['fork']['shown'] == lit0 + 1 and L['lit'] == lit0 + 1, f'one lantern lit per solved item ({lit0} -> {L["fork"]["lit"]}/{L["total"]})')
    page.wait_for_function("() => !window.__parcours.run?.walking", timeout=15000)
    # walk to the first item without doors (MODEL or an oral game) and tap in the walking view
    seen_quiet = {}
    for _ in range(30):
        s = page.evaluate(f"() => {{ const s = {P}.step(); return s && {{fmt: s.fmt, doors: document.querySelectorAll('[data-road-door]').length, quiet: {P}.ambience.music.state().silenced}}; }}")
        seen_quiet.setdefault(s['fmt'], s['quiet'])
        if not s['doors'] and s['fmt'] in ('MODEL', 'F2'): break
        answer_current(page)
    st1 = snapshot(page)
    r2 = reactions(page)
    tapped = tap(page, 'paillette'); time.sleep(1.3); tap(page, 'momo'); time.sleep(0.4)
    # an item answered in the panel: the painted world stands still (its frames go to her taps), so Paillette does
    # not react there; she reacts again on the doors and on the walks
    check(tapped and reactions(page) - r2 == 0 and page.evaluate(f"() => {SCENE}.state().paused"), f'panel item: the world stands still ({reactions(page) - r2} reactions)')
    check(snapshot(page) == st1, 'walking view: taps never answer')
    for _ in range(12):
        s = page.evaluate(f"() => {{ const s = {P}.step(); return s && {{fmt: s.fmt, quiet: {P}.ambience.music.state().silenced}}; }}")
        if not s: break
        seen_quiet.setdefault(s['fmt'], s['quiet'])
        answer_current(page)
    check(all(v for k, v in seen_quiet.items() if k in ('F2', 'F5', 'F7', 'F8', 'STORY')) and not any(v for k, v in seen_quiet.items() if k in ('F1', 'MODEL', 'F3', 'F4', 'F6')),
          f'music silent exactly for listening items {seen_quiet}')
    # pause silences every bus
    page.evaluate(f"() => {{ const m = {P}.ambience.music; m.configure({{music: 'normale'}}); m.silence(false); m.duck(false); }}")
    playing = output_peak(page, 2600)
    check(playing > 0.002, f'music audible before pause (peak {playing:.4f})')
    page.click('#btnPause'); time.sleep(0.4)
    page.evaluate(f"() => {P}.ambience.fx.play('right')")
    quiet = output_peak(page, 700)
    ms = page.evaluate(f"() => {P}.ambience.music.state()")
    check(quiet < 1e-4 and ms['paused'] and not ms['scheduling'] and ms['live'] == 0 and ms['targets']['master'] == 0, f'pause: every bus silent (peak {quiet:.6f}, {json.dumps(ms["targets"])})')
    page.click('#pauseResume'); time.sleep(0.3)
    page.evaluate(f"() => {{ const m = {P}.ambience.music; m.silence(false); m.duck(false); }}")
    check(page.evaluate(f"() => {P}.ambience.music.state().scheduling"), 'resume: music scheduled again')
    page.evaluate("() => { Object.defineProperty(document, 'hidden', {value: true, configurable: true}); document.dispatchEvent(new Event('visibilitychange')); }")
    time.sleep(0.3)
    hidden = output_peak(page, 600)
    hs = page.evaluate(f"() => {P}.ambience.music.state()")
    check(hidden < 1e-4 and hs['hidden'] and not hs['scheduling'] and page.evaluate(f"() => {P}.paused"), f'hidden page: silent and paused (peak {hidden:.6f})')
    page.evaluate("() => { Object.defineProperty(document, 'hidden', {value: false, configurable: true}); document.dispatchEvent(new Event('visibilitychange')); }")
    page.click('#pauseResume'); time.sleep(0.3)

    # ---------- offline rendering: every effect and babble <= -12 dBFS, music levels ----------
    levels = page.evaluate("""async () => {
      const sfx = await import('./js/parcours/sfx.js'), mus = await import('./js/parcours/music.js'), out = {fx: {}, babble: {}, music: {}};
      const peakOf = async (secs, draw) => { const c = new OfflineAudioContext(1, Math.ceil(44100 * secs), 44100); draw(c, c.destination); const b = await c.startRendering(); let m = 0; for (const v of b.getChannelData(0)) m = Math.max(m, Math.abs(v)); return m; };
      for (const [k, d] of Object.entries(sfx.EFFECTS)) out.fx[k] = await peakOf(1.6, (c, dst) => sfx.renderEffect(c, dst, d, 0));
      out.fx.note = await peakOf(1.4, (c, dst) => sfx.renderEffect(c, dst, sfx.noteRecipe(1568), 0));
      for (const mood of sfx.MOODS) { let m = 0; for (let s = 1; s <= 6; s++) m = Math.max(m, await peakOf(1.8, (c, dst) => sfx.renderBabble(c, dst, sfx.babblePattern(mood, s), 0))); out.babble[mood] = m; }
      for (const t of mus.WORLD_THEMES) out.music[t.habitat] = await peakOf(12, (c, dst) => { const g = c.createGain(); g.gain.value = mus.MUSIC_LEVELS.normale; g.connect(dst); mus.renderLoop(c, g, t.habitat, 8, 0, 1); });
      return out; }""")
    worst = max(list(levels['fx'].values()) + list(levels['babble'].values()))
    check(worst <= 0.2512, f'effects and babble peak <= -12 dBFS (worst {worst:.3f}: ' + ', '.join(f'{k} {v:.2f}' for k, v in {**levels['fx'], **levels['babble']}.items() if v > 0.18) + ')')
    check(all(0.01 < v <= 0.2 for v in levels['music'].values()), 'music at "normale", all layers: audible and below -14 dBFS ' + json.dumps({k: round(v, 3) for k, v in levels['music'].items()}))

    # ---------- live nodes during every comic beat (walking view) ----------
    page.evaluate(f"() => {P}.start(3)")
    page.wait_for_function(f"() => {P}.worldReady && !window.__parcours.run?.walking", timeout=15000)
    for _ in range(20):
        if page.evaluate(f"() => {P}.step().fmt") == 'MODEL': break
        answer_current(page)
    idle = page.evaluate(f"() => {SCENE}.state().liveNodes")
    base = page.evaluate("() => { const d = document.querySelector('.painted-scene').contentDocument; return [...d.querySelectorAll('#svg [data-lanterns]')].reduce((n, g) => n + 1 + g.querySelectorAll('*').length, 0) + 3; }")
    ids = page.evaluate("() => import('./js/meadow/gags.js').then(m => m.GAG_IDS)")
    peak_extra, shown = 0, 0
    page.evaluate(f"() => {P}.world.setPaused(false)")   # beats play on the walks, where the world runs
    for gid in ids:
        shown += 1 if page.evaluate(f"() => {SCENE}.gag('{gid}')") else 0
        for _ in range(8):
            time.sleep(0.32)
            peak_extra = max(peak_extra, page.evaluate(f"() => {SCENE}.state().liveNodes") - idle + base)
        time.sleep(0.6)
    check(shown == len(ids), f'all {len(ids)} comic beats play in the scene')
    check(peak_extra <= 40, f'extra live nodes during comic beats <= 40 (peak {peak_extra}, of which lantern posts and groups {base})')
    check(page.evaluate(f"() => {SCENE}.state().beats.nodes") == 0, 'beats clean up their nodes')
    page.close(); ctx.close()

    # ---------- reduced motion: the beat is a giggle only, no props ----------
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, reduced_motion='reduce')
    page = open_mission(ctx, 3, '&fast')
    check(page.evaluate(f"() => {SCENE}.gag('prout')") is False, 'reduced motion: no animated beat')
    walk = page.evaluate(f"() => {P}.ambience.state().current.walk")
    for _ in range(40):
        s = page.evaluate(f"() => {P}.step()")
        if not s or s['stop'] == walk: break
        answer_current(page)
    time.sleep(0.5)
    a = page.evaluate(f"() => {P}.ambience.state()")
    check(len(a['stats']['gags']) == 1 and a['current']['played'], f'one beat on the walk into {walk} ({a["stats"]["gags"]})')
    check([x for x in a['stats']['sounds'] if not x.startswith('sfx:right') and not x.startswith('sfx:lantern') and not x.startswith('sfx:wrong')] == ['babble:giggle'],
          f'reduced motion: the beat is a giggle only {a["stats"]["sounds"][-6:]}')
    check(page.evaluate(f"() => ({P}.store.profile.gags || []).length") == 1, 'the beat is remembered for the rotation')
    page.close(); ctx.close()
    b.close()

check(not errors, 'no page errors' + ('' if not errors else ': ' + '; '.join(errors[:5])))
print('PRESENCE ' + ('OK' if not fails else f'FAILED ({len(fails)})'))
sys.exit(1 if fails else 0)
