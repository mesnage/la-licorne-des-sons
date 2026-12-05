"""« Entraînement » in a real browser: home → the round button next to « Ma chambre » → the list screen → one list of
each kind played to the end → back, at 390×844, 844×390 and 1024×768, MP3s answered with silence.

    python3 tools/parcours/training_browser.py [--url http://localhost:8080/parcours.html] [--browser-path CHROME] [--shots DIR]

Without --url the page is served from this repository through Playwright's request routing (no local server needed).
Checks: the button sits beside « Ma chambre »; every list is open from the start (voice fixture ?voiced); each list
played to the end gives its ending and ▶ comes back to the lists; nothing of the path changes (missions, skills, answer
log, revisions, chests, family wheel); the answers go to the parents' tracker under « entrainement:<list> »; adults'
test mode (?tout) writes nothing there; every line heard is a Guillaume clip and device speech is never used; no
horizontal scroll, no page error. Exit 1 on any problem."""
import argparse, base64, json, mimetypes, os, sys, time, urllib.parse
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ap = argparse.ArgumentParser()
ap.add_argument('--url', default=None)
ap.add_argument('--browser-path', default='/usr/bin/google-chrome')
ap.add_argument('--shots', default='/tmp/parcours-training')
ap.add_argument('--sizes', default='390x844,844x390,1024x768')
args = ap.parse_args()
os.makedirs(args.shots, exist_ok=True)
HOST = 'http://game.test/'
URL = args.url or HOST + 'parcours.html'
SILENT = base64.b64decode('SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAADgAAAiIAYWFhYWFhYW1tbW1tbW15eXl5eXl5hoaGhoaGhpKSkpKSkpKenp6enp6eqqqqqqqqqra2tra2tra2w8PDw8PDw8/Pz8/Pz8/b29vb29vb5+fn5+fn5/Pz8/Pz8/P/////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQDaQAAAAAAAAIiRvRARQAAAAAAAAAAAAAAAAD/8xDEAAAAA0gAAAAATEFNRTMuMTAwVVVVVf/zEMQNAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxBoAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEJwAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMQ0AAADSAAAAABVVVVVVVVVVVVVVVVV//MQxEEAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDETgAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMRbAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxGgAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEdQAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSCAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxI8AAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEnAAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSpAAADSAAAAABVVVVVVVVVVVVVVVVV')
TYPES = {'.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp',
         '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.css': 'text/css', '.html': 'text/html'}


def route(r):
    path = urllib.parse.unquote(urllib.parse.urlparse(r.request.url).path)
    if path.endswith('.mp3'):
        return r.fulfill(status=200, body=SILENT, headers={'Content-Type': 'audio/mpeg'})
    if args.url:
        return r.continue_()
    f = os.path.normpath(os.path.join(ROOT, path.lstrip('/') or 'index.html'))
    if not f.startswith(ROOT) or not os.path.isfile(f) or '/.' in f[len(ROOT):]:
        return r.fulfill(status=404, body='not found')
    ext = os.path.splitext(f)[1]
    r.fulfill(status=200, body=open(f, 'rb').read(), headers={'Content-Type': TYPES.get(ext) or mimetypes.guess_type(f)[0] or 'application/octet-stream'})


P = 'window.__parcours'
SMALL = """(()=>{const out=[];for(const b of document.querySelectorAll('#screenTraining button, #screenHome .p-foot-btn')){const r=b.getBoundingClientRect();
 if(!r.width||b.closest('[hidden]')) continue; if(r.width<44||r.height<44) out.push((b.dataset.list||b.id||b.className)+' '+Math.round(r.width)+'x'+Math.round(r.height));} return out;})()"""
problems, report = [], {}


def fail(msg):
    problems.append(msg)
    print('PROBLEM', msg, flush=True)


def wait_screen(pg, name, ms=15000):
    pg.wait_for_function(f"document.body.dataset.pscreen === '{name}'", timeout=ms)


def path_state(pg):
    return pg.evaluate(f"""() => {{ const p = {P}.store.profile; return JSON.stringify({{ done: p.done, skills: p.skills, log: p.log.length, rev: p.rev,
      chests: p.chests, stickers: p.stickers, current: p.current, revision: p.revision, workshop: p.workshop, flags: p.flags.length, wheelDay: p.wheelDay || null,
      rewards: localStorage.getItem('licorne.rewards.v1'), rewardsTest: localStorage.getItem('licorne.rewards.v1.test'),
      minutes: p.minutes, demoDone: !!p.demoDone, helpHinted: !!p.helpHinted, pendingEnd: p.pendingEnd, training: p.training || null, sessions: p.sessions }}); }}""")


def play(pg, lid, tag, wrong_first=False, real_taps=False):
    """Plays list `lid` to its ending; returns the number of questions."""
    pg.locator(f'.tr-card[data-list="{lid}"]').click()
    wait_screen(pg, 'screenMission')
    pg.wait_for_function(f"{P}.run && {P}.run.session.kind === 'TRAINING' && !{P}.run.walking && document.querySelector('#pChoices').children.length > 0", timeout=20000)
    s = pg.evaluate(f"() => {{ const s = {P}.run.session; return {{ n: s.steps.length, list: s.list, stops: [...new Set(s.steps.map(x => x.stop))], fmts: [...new Set(s.steps.map(x => x.fmt))] }}; }}")
    if s['list'] != lid or not 10 <= s['n'] <= 15:
        fail(f'{tag} {lid}: session {s}')
    pg.wait_for_timeout(700)
    pg.screenshot(path=f'{args.shots}/{tag}-{lid}-q1.png')
    hud = pg.evaluate("() => document.querySelectorAll('#mStops .stop').length")
    if hud != 3:
        fail(f'{tag} {lid}: {hud} HUD groups (3 expected)')
    n, shots, wrong_done = 0, set(), False
    for _ in range(400):
        scr = pg.evaluate('document.body.dataset.pscreen')
        if scr == 'screenEnd':
            break
        ready = pg.evaluate(f"() => {{ const r = {P}.run; return !!(r && !r.locked && !r.walking && document.querySelector('#pChoices').children.length); }}")
        if not ready:
            pg.wait_for_timeout(120)
            continue
        st = pg.evaluate(f"() => {{ const s = {P}.step(); return {{ id: s.id, fmt: s.fmt, answer: s.answer }}; }}")
        if st['fmt'] not in shots:
            shots.add(st['fmt'])
            pg.wait_for_timeout(250)
            pg.screenshot(path=f"{args.shots}/{tag}-{lid}-{st['fmt']}.png")
            over = pg.evaluate('document.documentElement.scrollWidth - innerWidth')
            if over > 1:
                fail(f'{tag} {lid} {st["fmt"]}: {over}px horizontal overflow')
        if wrong_first and not wrong_done:
            wrong_done = True
            pg.evaluate(f'() => {P}.wrong()')
            pg.wait_for_timeout(900)
            pg.screenshot(path=f'{args.shots}/{tag}-{lid}-wrong.png')
        if real_taps and st['fmt'] in ('F1', 'F4'):
            # a real tap on the right door (or card) the child would touch
            loc = pg.locator(f'[data-id="{st["answer"]}"]').first
            try:
                loc.click(timeout=3000)
            except Exception as e:
                fail(f'{tag} {lid}: could not tap the answer {st["answer"]}: {str(e)[:120]}')
                pg.evaluate(f'() => {P}.correct()')
        else:
            pg.evaluate(f'() => {P}.correct()')
        n += 1
        pg.wait_for_function(f"() => !{P}.run || {P}.step()?.id !== '{st['id']}' || document.body.dataset.pscreen === 'screenEnd'", timeout=15000)
    wait_screen(pg, 'screenEnd')
    pg.wait_for_timeout(600)
    pg.screenshot(path=f'{args.shots}/{tag}-{lid}-end.png')
    end = pg.evaluate("""() => { const v = s => { const n = document.querySelector(s); return !!n && !n.hidden && n.getBoundingClientRect().width > 0; };
      const card = document.querySelector('#screenEnd .p-end-card').getBoundingClientRect(), t = document.querySelector('#endTitle').getBoundingClientRect();
      return { next: document.querySelector('#endNext').getAttribute('aria-label'), spin: v('#endSpin'), revise: v('#endRevise'), chest: v('#endChest'), house: v('#endHouse'),
        other: v('#trOther'), done: document.querySelector('#endStrip .tr-done b')?.textContent || '', tick: !!document.querySelector('#endStrip .tr-tick'),
        centred: Math.abs((t.left + t.right) / 2 - (card.left + card.right) / 2) < 6, gems: document.querySelectorAll('#endCrystals .p-end-gem').length,
        inView: [...document.querySelectorAll('#endNext, #trOther')].every(b => { const r = b.getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.top >= 0; }) }; }""")
    title = pg.evaluate(f"() => {P}.trainingData.lists.find(l => l.id === '{lid}').title")
    if end['spin'] or end['revise'] or end['chest'] or end['house'] or end['next'] != 'Encore : la même liste' or not end['other'] or end['done'] != title or not end['tick'] or not end['centred'] or not end['inView']:
        fail(f'{tag} {lid}: ending {end}')
    pg.locator('#trOther').click()
    wait_screen(pg, 'screenTraining')
    return n, end['gems']


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=args.browser_path, args=['--autoplay-policy=no-user-gesture-required'])
    for size in args.sizes.split(','):
        W, H = map(int, size.split('x'))
        tag = size
        ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1, is_mobile=W < 900, has_touch=True)
        ctx.route('**/*', route)
        ctx.add_init_script("window.__tts = 0; if (window.speechSynthesis) speechSynthesis.speak = () => { window.__tts++ }; window.__heard = [];")
        pg = ctx.new_page()
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' else None)
        pg.goto(URL + '?debug&voiced&fast', wait_until='domcontentloaded')
        pg.evaluate('() => localStorage.clear()')
        pg.reload(wait_until='domcontentloaded')
        pg.wait_for_selector('#setupStart:visible', timeout=30000)
        pg.locator('#setupStart').click()
        wait_screen(pg, 'screenHome')
        # some of her path already done, so the test sees it unchanged afterwards
        pg.evaluate(f"""() => {P}.store.update(p => {{ for (let d = 1; d <= 12; d++) p.done[d] = {{ at: Date.now() - 864e5 * (20 - d), firstOk: 4, scored: 5 }};
          p.rev[3] = {{ 1: Date.now() }}; p.welcomed = true; p.demoDone = true; p.helpHinted = true; p.settings.limit = 999; }})""")
        pg.evaluate("() => document.querySelector('[data-home]').click()")
        pg.wait_for_timeout(700)
        pg.screenshot(path=f'{args.shots}/{tag}-00-home.png')
        foot = pg.evaluate("() => [...document.querySelectorAll('.p-home-foot button')].map(b => b.id)")
        if foot[-2:] != ['btnRoom', 'btnTraining']:
            fail(f'{tag}: home foot {foot}')
        geo = pg.evaluate("() => ['btnRoom', 'btnTraining'].map(id => { const r = document.querySelector('#' + id + ' .p-foot-ico').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.width), Math.round(r.height), Math.round(r.bottom)]; })")
        if geo[0][1:3] != geo[1][1:3] or abs(geo[0][0] - geo[1][0]) > 2:
            fail(f'{tag}: the round button differs from « Ma chambre » {geo}')
        if geo[1][3] > H and pg.evaluate('document.documentElement.scrollHeight') <= H:
            fail(f'{tag}: the button is off screen {geo}')
        small = pg.evaluate(SMALL)
        if small:
            fail(f'{tag}: small home targets {small}')
        before = path_state(pg)
        pg.locator('#btnTraining').scroll_into_view_if_needed()
        pg.locator('#btnTraining').click()
        wait_screen(pg, 'screenTraining')
        pg.wait_for_selector('.tr-card', timeout=10000)
        pg.wait_for_timeout(500)
        pg.screenshot(path=f'{args.shots}/{tag}-01-lists.png')
        pg.screenshot(path=f'{args.shots}/{tag}-01-lists-full.png', full_page=True)
        cards = pg.evaluate("() => [...document.querySelectorAll('.tr-card')].map(c => c.dataset.list + (c.classList.contains('locked') ? ':locked' : ''))")
        groups = pg.evaluate("() => [...document.querySelectorAll('.tr-group')].map(h => h.textContent)")
        report[tag] = {'cards': cards, 'groups': groups}
        if len(cards) != 8 or any(':locked' in c for c in cards):
            fail(f'{tag}: lists {cards}')
        if [g.upper() for g in groups] != ['LES LETTRES', 'LES SONS', 'LES MOTS']:
            fail(f'{tag}: headings {groups}')
        # design r2: everything in the first view (two rows of four on a sideways phone and a tablet)
        fit = pg.evaluate("""() => { const cs = [...document.querySelectorAll('.tr-card')].map(c => c.getBoundingClientRect());
          return { bottom: Math.round(Math.max(...cs.map(r => r.bottom))), rows: new Set(cs.map(r => Math.round(r.top))).size }; }""")
        report[tag]['fit'] = fit
        if W > H and fit['bottom'] > H:
            fail(f'{tag}: the lists do not fit the screen {fit}')
        if W > H and fit['rows'] != 2:
            fail(f'{tag}: {fit["rows"]} rows of cards (2 of four expected)')
        star = pg.evaluate("() => [...document.querySelectorAll('.tr-card.today')].map(c => c.dataset.list)")
        soon = pg.evaluate("() => [...document.querySelectorAll('.tr-soon')].map(n => n.closest('.tr-card').dataset.list + ' ' + n.textContent)")
        report[tag]['star'], report[tag]['soon'] = star, soon
        if len(star) != 1 or not any('muettes Bientôt : après la mission 53' == x for x in soon):
            fail(f'{tag}: star {star} / soon {soon}')
        if pg.evaluate('document.documentElement.scrollWidth - innerWidth') > 1:
            fail(f'{tag}: the list screen scrolls sideways')
        small = pg.evaluate(SMALL)
        if small:
            fail(f'{tag}: small targets on the list screen {small}')
        clipped = pg.evaluate("() => [...document.querySelectorAll('.tr-copy b, .tr-copy small')].filter(n => n.offsetParent && n.scrollWidth > n.clientWidth + 1).map(n => n.textContent)")
        if clipped:
            fail(f'{tag}: card text cut {clipped}')
        lists = ['voyelles', 'consonnes', 'syllabes', 'muettes', 'nasales', 'mots-1', 'mots-2', 'mots-3'] if W == 390 else ['voyelles', 'syllabes', 'muettes', 'nasales', 'mots-3']
        played = {}
        for i, lid in enumerate(lists):
            pg.locator(f'.tr-card[data-list="{lid}"]').scroll_into_view_if_needed()
            played[lid] = play(pg, lid, tag, wrong_first=(i == 0), real_taps=(i in (0, 2)))
        report[tag]['played'] = played
        after = path_state(pg)
        if after != before:
            fail(f'{tag}: the path changed\n  before {before}\n  after  {after}')
        tm = pg.evaluate(f"() => Object.values({P}.store.profile.trainingMinutes || {{}}).reduce((a, b) => a + b, 0)")
        report[tag]['trainingMinutes'] = tm
        suivi = pg.evaluate("() => JSON.parse(localStorage.getItem('licorne.suivi.v1') || '{}')")
        rows = {}
        for day in (suivi.get('days') or {}).values():
            for k, v in day.items():
                rows[k] = [a + b for a, b in zip(rows.get(k, [0, 0, 0]), v)]
        report[tag]['suivi'] = rows
        for lid in lists:
            r = rows.get('entrainement:' + lid)
            if not r or r[2] != 1 or r[0] + r[1] < 10:
                fail(f'{tag}: tracker line of {lid} {r}')
        if any(k.startswith('parcours:') for k in rows):
            fail(f'{tag}: a training answer counted for the path {rows}')
        hist = pg.evaluate("() => JSON.parse(localStorage.getItem('licorne.entrainement.v1') || '{}')")
        if set(hist) != set(lists):
            fail(f'{tag}: variety history {list(hist)}')
        heard = pg.evaluate('() => window.__heard')
        robin = sorted({k for k in heard if not k.startswith(('PE:', 'PI:', 'RW:', 'w:', 'SY:', 'P:robin:', 'RP:'))})
        if robin:
            fail(f'{tag}: lines that are not Guillaume clips {robin[:10]}')
        report[tag]['heard'] = len(heard)
        if pg.evaluate('window.__tts'):
            fail(f'{tag}: device speech used')
        # back home with the house
        pg.locator('#screenTraining [data-home]').click()
        wait_screen(pg, 'screenHome')
        if errors:
            fail(f'{tag}: page errors {errors[:5]}')
        ctx.close()
    # alpha r2 bugs 1, 2 and 4 at real speed on a tablet: 14.97 minutes already played today (limit 15), mission 21
    # next, demo not seen yet; a round played; a round left in the middle; a round left during its final praise
    ctx = b.new_context(viewport={'width': 1024, 'height': 768}, has_touch=True)
    ctx.route('**/*', route)
    ctx.add_init_script("window.__heard = [];")
    pg = ctx.new_page()
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(URL + '?debug&voiced', wait_until='domcontentloaded')
    pg.evaluate('() => localStorage.clear()')
    pg.reload(wait_until='domcontentloaded')
    pg.wait_for_selector('#setupStart:visible', timeout=30000)
    pg.locator('#setupStart').click()
    wait_screen(pg, 'screenHome')
    pg.evaluate(f"""() => {P}.store.update(p => {{ for (let d = 1; d <= 20; d++) p.done[d] = {{ at: Date.now() - 864e5 * (30 - d), firstOk: 4, scored: 5 }};
      p.welcomed = true; p.demoDone = false; p.settings.limit = 15; p.minutes[{P}.dayKey ? {P}.dayKey() : new Date().toISOString().slice(0, 10)] = 0; }})""")
    pg.evaluate(f"""() => {{ const d = new Date(), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      {P}.store.update(p => {{ p.minutes = {{ [k]: 14.97 }}; }}); }}""")
    before = path_state(pg)
    pg.evaluate("() => document.querySelector('[data-home]').click()")
    pg.locator('#btnTraining').click()
    wait_screen(pg, 'screenTraining')
    pg.wait_for_selector('.tr-card')
    pg.screenshot(path=f'{args.shots}/real-lists-m20.png')
    # a round left in the middle (pause → house): nothing kept
    pg.locator('.tr-card[data-list="mots-1"]').click()
    wait_screen(pg, 'screenMission')
    pg.wait_for_function(f"{P}.run && !{P}.run.walking && document.querySelector('#pChoices').children.length > 0", timeout=20000)
    demo = pg.evaluate("() => !!document.querySelector('.p-demo')")
    for _ in range(4):
        st = pg.evaluate(f"() => {P}.step().id")
        pg.evaluate(f'() => {P}.correct()')
        pg.wait_for_function(f"() => {P}.step()?.id !== '{st}' && !{P}.run.walking && !{P}.run.locked", timeout=20000)
    pg.evaluate("() => document.querySelector('#btnPause').click()")
    pg.wait_for_timeout(300)
    pg.locator('#pauseQuit').click()
    wait_screen(pg, 'screenHome')
    mid = pg.evaluate(f"() => ({{ training: {P}.store.profile.training, resting: {P}.store.resting(), minutes: {P}.store.minutesToday() }})")
    # a round whose last answer is given, then the house during the praise: « Bravo ! » and the tracker counts it
    pg.locator('#btnTraining').click()
    wait_screen(pg, 'screenTraining')
    pg.wait_for_selector('.tr-card')
    pg.locator('.tr-card[data-list="voyelles"]').click()
    wait_screen(pg, 'screenMission')
    for _ in range(200):
        r = pg.evaluate(f"() => {{ const r = {P}.run; return r ? {{ i: r.index, n: r.session.steps.length, ok: !r.locked && !r.walking && document.querySelector('#pChoices').children.length > 0 }} : null; }}")
        if r and r['ok']:
            if r['i'] == r['n'] - 1:
                break
            st = pg.evaluate(f"() => {P}.step().id")
            pg.evaluate(f'() => {P}.correct()')
            pg.wait_for_function(f"() => !{P}.run || {P}.step()?.id !== '{st}'", timeout=20000)
        else:
            pg.wait_for_timeout(150)
    pg.evaluate(f'() => {P}.correct()')
    pg.wait_for_timeout(150)
    pg.evaluate("() => document.querySelector('#btnPause').click()")
    pg.wait_for_timeout(300)
    pg.locator('#pauseQuit').click()
    wait_screen(pg, 'screenEnd')
    pg.wait_for_timeout(1500)
    pg.screenshot(path=f'{args.shots}/real-left-during-praise-end.png')
    # « Encore »: the same list again
    pg.locator('#endNext').click()
    wait_screen(pg, 'screenMission')
    again = pg.evaluate(f"() => {P}.run?.session.list")
    pg.wait_for_timeout(500)
    pg.evaluate("() => document.querySelector('#btnPause').click()")
    pg.wait_for_timeout(300)
    pg.locator('#pauseQuit').click()
    wait_screen(pg, 'screenHome')
    pg.screenshot(path=f'{args.shots}/real-home-after.png')
    after = path_state(pg)
    final = pg.evaluate(f"""() => {{ const s = JSON.parse(localStorage.getItem('licorne.suivi.v1') || '{{}}'), rows = {{}};
      for (const d of Object.values(s.days || {{}})) for (const [k, v] of Object.entries(d)) rows[k] = v;
      return {{ resting: {P}.store.resting(), minutes: {P}.store.minutesToday(), asleep: document.querySelector('#btnAdventure')?.classList.contains('asleep'),
        tm: Object.values({P}.store.profile.trainingMinutes || {{}}).reduce((a, b) => a + b, 0), voyelles: rows['entrainement:voyelles'] || null, mots1: rows['entrainement:mots-1'] || null }}; }}""")
    report['real'] = {'demo_in_training': demo, 'mid': mid, 'again': again, 'final': final}
    if demo:
        fail('the demo hand showed in a training round (alpha r2 bug 2)')
    if mid['training'] is not None or mid['resting'] or abs(mid['minutes'] - 14.97) > 0.001:
        fail(f'a round left in the middle: {mid}')
    if final['resting'] or final['asleep'] or abs(final['minutes'] - 14.97) > 0.001 or not final['tm'] > 0:
        fail(f'training used the day\'s play time (alpha r2 bug 1): {final}')
    if not final['voyelles'] or final['voyelles'][2] != 1 or (final['mots1'] and final['mots1'][2]):
        fail(f'tracker after leaving: {final}')
    if again != 'voyelles':
        fail(f'« Encore » opened {again}')
    if after != before:
        fail(f'the path changed (real speed)\n  before {before}\n  after  {after}')
    if errors:
        fail(f'real-speed errors {errors[:3]}')
    ctx.close()
    # adults' test mode (?tout): own progress, nothing in the parents' tracker, own variety history
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    ctx.route('**/*', route)
    pg = ctx.new_page()
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(URL + '?debug&voiced&fast&tout', wait_until='domcontentloaded')
    pg.evaluate('() => localStorage.clear()')
    pg.reload(wait_until='domcontentloaded')
    wait_screen(pg, 'screenHome', 30000)
    pg.locator('#btnTraining').click()
    wait_screen(pg, 'screenTraining')
    pg.wait_for_selector('.tr-card')
    play(pg, 'consonnes', 'tout')
    keys = pg.evaluate('() => Object.keys(localStorage)')
    report['tout_keys'] = keys
    if 'licorne.suivi.v1' in keys or 'licorne.entrainement.v1' in keys or 'licorne.parcours.v3' in keys:
        fail(f'test mode wrote to the child\'s keys {keys}')
    if errors:
        fail(f'test mode errors {errors[:3]}')
    ctx.close()
    b.close()
print(json.dumps(report, ensure_ascii=False, indent=1)[:4000])
print('PROBLEMS:', len(problems))
for x in problems:
    print(' -', x)
sys.exit(1 if problems else 0)
