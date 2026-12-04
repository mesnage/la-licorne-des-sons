#!/usr/bin/env python3
"""Regression checks for the bug fixes B1 (alpha testing, 2 Dec: /home/claude/final/alpha/{parcours,appareils,limites}.md).
Real taps on the doors are checked by door-taps-browser.py; this suite covers the rest, at 390×844 unless said:

  - an unreadable save: the setup screen warns the parents and opens their area (backups, export of the copy);
  - a partial save (null fields, broken slot): home, path and ▶ work; an imported HTML avatar never runs;
  - the map: a low stone's card scrolls into view; a card left open is closed on the next visit; the title card answers
    a tap (1024×768); Paillette never takes the tap of the stone before hers; « Les mondes » opens at its top;
  - the end of a world: after the book's two revisions the path still opens on the celebration;
  - after mission 100: the home says the path is finished, the last world ends on a « bravo » card;
  - the spin: kept until the wheel has turned (house hidden, reload shows it again), Back during the wheel stays;
  - the daily time: workshops sleep with the rest; « Encore une mission » grants one per tap;
  - the next morning, a home left open wakes Paillette up (clock);
  - « Suivi des progrès » (licorne.suivi.v1) counts the missions, not only the revisions;
  - a voice file in 404: the guess earns no crystal and the item comes back later;
  - the wheel's migration notice is shown to the parents; « Restaurer » says « Copie restaurée »;
  - the HUD diamonds of mission 99 stay on one line at 1024×768; « Enregistrer » of mission 99 is in view.

    python3 tools/parcours/b1-browser.py --url http://localhost:8080/parcours.html [--browser-path CHROME]
"""
import argparse, base64, json, re, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/parcours.html')
ap.add_argument('--browser-path', default=None)
args = ap.parse_args()
BASE = args.url.rsplit('/', 1)[0] + '/'
SILENT = base64.b64decode('SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAADgAAAiIAYWFhYWFhYW1tbW1tbW15eXl5eXl5hoaGhoaGhpKSkpKSkpKenp6enp6eqqqqqqqqqra2tra2tra2w8PDw8PDw8/Pz8/Pz8/b29vb29vb5+fn5+fn5/Pz8/Pz8/P/////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQDaQAAAAAAAAIiRvRARQAAAAAAAAAAAAAAAAD/8xDEAAAAA0gAAAAATEFNRTMuMTAwVVVVVf/zEMQNAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxBoAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEJwAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMQ0AAADSAAAAABVVVVVVVVVVVVVVVVV//MQxEEAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDETgAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMRbAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxGgAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEdQAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSCAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxI8AAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEnAAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSpAAADSAAAAABVVVVVVVVVVVVVVVVV')
P = 'window.__parcours'
K = 'licorne.parcours.v3'
failures, errors = [], []
def check(name, ok, detail=''):
    if not ok: failures.append(f'{name}: {detail}')
    print(('ok   ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(detail)), flush=True)

def context(b, w=390, h=844, missing=()):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=w < 900, has_touch=True)
    def mp3(r):
        if any(m in r.request.url for m in missing): return r.fulfill(status=404, body='absent')
        r.fulfill(status=200, body=SILENT, headers={'Content-Type': 'audio/mpeg'})
    ctx.route('**/*.mp3', mp3)
    return ctx

def page(ctx, query='debug&voiced&fast&mondes', saved=None, clock=None):
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e) + ' @ ' + (e.stack or '').split('\n')[1:3].__str__()))
    if clock: pg.clock.install(time=clock)
    if saved is not None:
        pg.goto(BASE + 'favicon.svg')
        pg.evaluate('([k, v]) => { localStorage.clear(); localStorage.setItem(k, v); }', [K, saved if isinstance(saved, str) else json.dumps(saved)])
    pg.goto(f'{BASE}parcours.html?{query}', wait_until='domcontentloaded')
    pg.wait_for_function("['screenSetup', 'screenHome', 'screenEnd'].includes(document.body.dataset.pscreen)", timeout=30000)
    return pg

def fresh(ctx, done=0, query='debug&voiced&fast&mondes', clock=None, **settings):
    pg = page(ctx, query, clock=clock)
    if pg.locator('#setupStart').is_visible(): pg.locator('#setupStart').click()
    pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'")
    pg.evaluate(f"""([n, s]) => {P}.store.update(p => {{ for (let d = 1; d <= n; d++) p.done[d] = {{ at: Date.now() - 864e5 * (130 - d), firstOk: 4, scored: 5 }};
      p.welcomed = true; p.demoDone = true; p.helpHinted = true; p.current = null; Object.assign(p.settings, {{ limit: 999 }}, s); }})""", [done, settings])
    pg.evaluate("() => document.querySelector('[data-home]').click()"); pg.wait_for_timeout(150)
    return pg

def gate(pg):
    """Passes the adults' gate (the number is written in words)."""
    pg.wait_for_selector('.gate-q:visible')
    n = pg.evaluate("""async () => { const { frenchNumber } = await import('./js/parcours/insights.js'); const q = document.querySelector('.gate-q:not(:empty)').textContent;
      const w = (q.match(/«\\s*(.+?)\\s*»/) || [])[1]; for (let n = 100; n < 1000; n++) if (frenchNumber(n) === w) return String(n); return null; }""")
    for d in n: pg.locator('.gate-key:visible', has_text=re.compile(f'^{d}$')).first.click()

def play_to_end(pg):
    for _ in range(400):
        st = pg.evaluate(f"() => ({{ s: document.body.dataset.pscreen, w: {P}.run?.walking, l: {P}.run?.locked }})")
        if st['s'] != 'screenMission': return st['s']
        if not st['w'] and not st['l']: pg.evaluate(f'{P}.correct()')
        pg.wait_for_timeout(60)
    return 'stuck'

def start_today(pg):
    pg.locator('#btnAdventure').click(); pg.wait_for_function("document.body.dataset.pscreen === 'screenMap'")
    pg.wait_for_timeout(200); pg.locator('#btnContinue').click(); pg.wait_for_function("document.body.dataset.pscreen === 'screenMission'")

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=args.browser_path, args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])

    # --- an unreadable save: a warning and the parents' area before a new profile ------------------------------------
    ctx = context(b); pg = page(ctx, saved='{"version":3,"profiles":[{"id":"pA"')
    check('corrupt: setup warns the parents', pg.locator('.p-setup-problem').is_visible())
    pg.locator('.p-setup-problem button').click(); gate(pg)
    pg.wait_for_function("document.body.dataset.pscreen === 'screenParent'")
    check('corrupt: parents see the copy with an export button', pg.locator('#parentBody .p-backups button', has_text='Exporter cette copie').count() == 1)
    with pg.expect_download() as dl: pg.locator('#parentBody .p-backups button', has_text='Exporter cette copie').click()
    check('corrupt: the copy is exported as it was', open(dl.value.path()).read() == '{"version":3,"profiles":[{"id":"pA"')
    pg.locator('#parentClose').click(); pg.wait_for_function("document.body.dataset.pscreen === 'screenSetup'")
    ctx.close()

    # --- a partial save and an imported HTML avatar ---------------------------------------------------------------------
    ctx = context(b)
    partial = {'version': 3, 'active': 'pA', 'profiles': [{'id': 'pA', 'avatar': '<img src=x onerror="window.__xss=1">', 'done': None, 'minutes': None, 'rev': None, 'chests': None,
               'log': None, 'skills': None, 'welcomed': True, 'demoDone': True, 'current': {'session': None, 'index': 2, 'v': 5}, 'settings': {'limit': 999}}]}
    pg = page(ctx, saved=partial)
    check('partial: home drawn (avatar, world)', pg.evaluate("document.querySelector('#homeAvatar svg') !== null && document.querySelector('#homeWorld').textContent.startsWith('Monde 1')"))
    start_today(pg)
    check('partial: ▶ starts mission 1', pg.evaluate(f'{P}.run.session.day') == 1)
    pg.evaluate(f'{P}.map()'); pg.evaluate("() => document.querySelector('[data-home]').click()")
    pg.locator('#btnParent').click(); gate(pg); pg.locator('[data-ptab=settings]').click(); pg.wait_for_timeout(200)
    check('partial: no HTML from the avatar ran', pg.evaluate('window.__xss || 0') == 0 and pg.locator('#parentBody .p-kids svg').count() >= 1)
    ctx.close()

    # --- the map at 390×844 -----------------------------------------------------------------------------------------------
    ctx = context(b); pg = fresh(ctx, 12)
    pg.evaluate(f'{P}.map(1)'); pg.wait_for_timeout(300); pg.evaluate('window.scrollTo(0, 0)'); pg.wait_for_timeout(200)
    low = pg.evaluate("""() => { const s = [...document.querySelectorAll('#mapTrail .pm-stone.done')].filter(x => { const r = x.getBoundingClientRect(); return r.bottom < innerHeight && r.top > 0; }).pop(); return s && Number(s.dataset.day); }""")
    pg.locator(f'#mapTrail .pm-stone[data-day="{low}"]').tap(); pg.wait_for_timeout(900)
    r = pg.evaluate(f"""() => {{ const b = document.querySelector('#mapTrail .pm-row[data-day="{low}"] .pm-card.open #btnRevise').getBoundingClientRect(); return {{ top: b.top, bottom: b.bottom, h: innerHeight }}; }}""")
    check('map: a low stone’s card (Révision) is in view', r['bottom'] <= r['h'] and r['top'] >= 0, r)
    pg.evaluate("() => document.querySelector('#btnRevise').click()"); pg.wait_for_function("document.body.dataset.pscreen === 'screenMission'")
    pg.evaluate(f'{P}.map()'); pg.wait_for_timeout(300)
    check('map: a card opened on an earlier visit is closed', pg.evaluate("document.querySelectorAll('#mapTrail .pm-card.open').length") == 1)
    pg.wait_for_timeout(1700); pg.locator('#btnWorlds').tap(); pg.wait_for_timeout(1000)
    check('map: « Les mondes » opens at its top', pg.evaluate('scrollY') == 0, pg.evaluate('scrollY'))
    ctx.close()
    ctx = context(b, 1024, 768); pg = fresh(ctx, 12)
    pg.evaluate(f'{P}.map(1)'); pg.wait_for_timeout(2500)
    hit = pg.evaluate("""() => { const t = document.querySelector('.pm-traveler').getBoundingClientRect(), s = document.querySelector('.pm-stone[data-day="12"]').getBoundingClientRect();
      const x = (Math.max(t.left, s.left) + Math.min(t.right, s.right)) / 2, y = (Math.max(t.top, s.top) + Math.min(t.bottom, s.bottom)) / 2; return document.elementFromPoint(x, y)?.closest('.pm-stone, .pm-traveler')?.className || ''; }""")
    check('map: the stone before Paillette takes its own tap', 'pm-stone' in hit, hit)
    pg.evaluate("() => document.querySelector('#mapTrail .pm-row[data-day=\"9\"]').scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(200)
    pg.locator('#mapTrail .pm-row[data-day="9"] .pm-card strong').click(); pg.wait_for_timeout(300)
    check('map: the title card opens its stone (Révision)', pg.locator('#mapTrail .pm-row[data-day="9"] #btnRevise').count() == 1)
    ctx.close()

    # --- the end of a world, celebrated after the book's two revisions ---------------------------------------------
    ctx = context(b, 1024, 768); pg = fresh(ctx, 13)
    start_today(pg); check('book 14 played', play_to_end(pg) == 'screenEnd')
    for n in (1, 2):
        pg.wait_for_selector('#endRevise:visible'); pg.locator('#endRevise').click(); pg.wait_for_function("document.body.dataset.pscreen === 'screenMission'")
        play_to_end(pg)
    pg.locator('#endNext').click(); pg.wait_for_timeout(600)
    check('world end: the celebration plays after the revisions', pg.evaluate("!!document.querySelector('.pm-nextworld.ceremony')"))
    check('world end: seen once', pg.evaluate(f'{P}.store.profile.ceremonyDue') is None)
    ctx.close()

    # --- after mission 100 ------------------------------------------------------------------------------------------------
    ctx = context(b); pg = fresh(ctx, 100)
    check('after 100: home says it is finished', 'finies' in pg.locator('#homeWorld').text_content())
    pg.locator('#btnAdventure').click(); pg.wait_for_timeout(400)
    check('after 100: the path ends on a « bravo » card with the books', pg.locator('.pm-finished button').count() == 1)
    pg.locator('.pm-finished button').click(); pg.wait_for_timeout(300)
    check('after 100: the card opens the books', pg.evaluate('document.body.dataset.pscreen') == 'screenBooks')
    ctx.close()

    # --- the spin is never lost; Back during the wheel ----------------------------------------------------------------
    ctx = context(b); pg = fresh(ctx, 4, wheel=True)
    pg.evaluate("() => localStorage.removeItem('licorne.rewards.v1')")
    start_today(pg); play_to_end(pg)
    check('spin: the house waits for the wheel', pg.locator('#endSpin').is_visible() and pg.locator('#endHouse').is_hidden())
    pg.reload(wait_until='domcontentloaded'); pg.wait_for_function("document.body.dataset.pscreen === 'screenEnd'", timeout=30000)
    check('spin: a reload shows the ending with its spin again', pg.locator('#endSpin').is_visible())
    pg.locator('#endSpin').click(); pg.wait_for_timeout(500); pg.go_back(); pg.wait_for_timeout(600)
    check('spin: Back during the wheel keeps the ending', pg.evaluate('document.body.dataset.pscreen') == 'screenEnd' and pg.evaluate("document.querySelector('#wheelDialog').open"))
    pg.wait_for_selector('#wheelClose:visible', timeout=10000); pg.locator('#wheelClose').click(); pg.wait_for_timeout(300)
    check('spin: the way on and the house come after the wheel', pg.locator('#endNext').is_visible() and pg.locator('#endHouse').is_visible() and pg.evaluate(f'{P}.store.profile.pendingEnd') is None)
    # « Suivi des progrès » (shared with index.html): the mission is counted
    suivi = pg.evaluate("JSON.parse(localStorage.getItem('licorne.suivi.v1') || '{}')")
    day = next(iter(suivi.get('days', {}).values()), {})
    check('suivi: the mission’s answers and its end are counted', day.get('parcours:mission', [0, 0, 0])[0] > 0 and day['parcours:mission'][2] == 1, day)
    ctx.close()

    # --- the daily time, the extra mission, the next morning --------------------------------------------------------
    ctx = context(b); pg = fresh(ctx, 20, clock='2026-12-02T17:00:00', limit=15)
    pg.evaluate(f"{P}.store.update(p => {{ p.minutes['2026-12-02'] = 15; p.done[21] = {{ at: Date.now(), firstOk: 4, scored: 5 }}; }})")
    pg.wait_for_timeout(800); pg.evaluate("() => document.querySelector('[data-home]').click()"); pg.wait_for_timeout(200)   # one action per 700 ms
    pg.locator('#homeWorkshops .p-workshop:not(.locked)').first.click(); pg.wait_for_timeout(500)
    check('time: a workshop sleeps when today’s minutes are used', pg.evaluate('document.body.dataset.pscreen') == 'screenHome')
    check('time: Paillette sleeps', pg.evaluate("document.querySelector('#screenHome .p-hero-art').classList.contains('p-asleep')"))
    pg.clock.set_system_time('2026-12-03T08:00:00'); pg.clock.run_for(61000); pg.wait_for_timeout(300)
    check('next morning: the home left open wakes Paillette', not pg.evaluate("document.querySelector('#screenHome .p-hero-art').classList.contains('p-asleep')"))
    pg.clock.set_system_time('2026-12-03T17:00:00')
    pg.locator('#btnParent').click(); gate(pg); pg.locator('[data-ptab=settings]').click(); pg.wait_for_timeout(200)
    extra = pg.locator('#parentBody button', has_text='Encore une mission').element_handle()   # its label becomes « D’accord ! »
    extra.click(); pg.wait_for_timeout(100); extra.evaluate('b => b.click()'); extra.evaluate('b => b.click()')
    grants = pg.evaluate(f'{P}.store.profile.extraToday')
    check('extra: one mission per tap, then the button rests', len(grants) == 1 and extra.is_disabled(), grants)
    ctx.close()

    # --- the wheel's migration notice, « Copie restaurée » -------------------------------------------------------------
    ctx = context(b)
    v1 = {'version': 1, 'active': 'a', 'profiles': [{'id': 'a', 'avatar': '🦄', 'done': {'1': {'at': 5}}, 'skills': {}, 'log': [], 'minutes': {}, 'flags': [], 'adult': [], 'stickers': [1], 'chests': [],
          'welcomed': True, 'demoDone': True, 'settings': {'wheel': True, 'limit': 15, 'school': [], 'captions': True}}]}
    pg = page(ctx, saved=v1)
    pg.locator('#btnParent').click(); gate(pg); pg.wait_for_timeout(200)
    check('migration: the wheel notice is shown to the parents', pg.locator('#parentBody .p-notice', has_text='roue').count() == 1)
    pg.locator('#parentBody .p-notice button').click()
    check('migration: « Compris » puts it away', pg.locator('#parentBody .p-notice').count() == 0)
    pg.locator('[data-ptab=settings]').click(); pg.wait_for_timeout(200)
    pg.once('dialog', lambda d: d.accept())
    pg.locator('#parentBody .p-backups button', has_text='Restaurer').first.click(); pg.wait_for_timeout(300)
    check('restore: says « Copie restaurée »', 'Copie restaurée' in pg.locator('#parentBody .p-backup [role=status]').first.text_content())
    ctx.close()

    # --- a voice file in 404 makes the item « silent » (voice.js): the guess earns no crystal, the item comes back ------
    ctx = context(b); pg = fresh(ctx, 5)
    pg.evaluate(f'{P}.start(6)'); pg.wait_for_function("document.body.dataset.pscreen === 'screenMission'")
    silent = None
    for _ in range(40):
        pg.wait_for_function(f"!{P}.run.walking && !{P}.run.locked", timeout=20000); pg.wait_for_timeout(100)
        s = pg.evaluate(f"() => ({{ scored: !!{P}.step()?.scored, options: !!{P}.step()?.options, id: {P}.step()?.id, n: {P}.run.session.steps.length, c: {P}.run.crystals }})")
        if s['scored'] and s['options']:
            silent = s; pg.evaluate(f'() => {{ {P}.run.silent = true; {P}.correct(); }}'); pg.wait_for_timeout(500); break
        pg.evaluate(f'{P}.correct()'); pg.wait_for_timeout(100)
    after = pg.evaluate(f"() => ({{ c: {P}.run.crystals, n: {P}.run.session.steps.length, back: {P}.run.session.steps.some(s => s.id === '{silent['id']}s' && !s.scored) }})")
    check('404: a guess without sound earns no crystal', after['c'] == silent['c'], after)
    check('404: the item comes back later in the session', after['back'] and after['n'] == silent['n'] + 1, after)
    ctx.close()

    # --- mission 99 at 1024×768: diamonds on one line, « Enregistrer » in view -----------------------------------------
    ctx = context(b, 1024, 768); pg = fresh(ctx, 98)
    pg.evaluate(f'{P}.start(99)'); pg.wait_for_function("document.body.dataset.pscreen === 'screenMission'")
    pg.wait_for_function(f"!{P}.run.walking", timeout=20000); pg.wait_for_timeout(300)
    rows = pg.evaluate("[...document.querySelectorAll('#mStops .gems')].map(g => new Set([...g.children].map(x => Math.round(x.getBoundingClientRect().top))).size)")
    check('HUD: every group of diamonds on one line', all(n <= 1 for n in rows), rows)
    for _ in range(40):
        if pg.evaluate(f"{P}.step()?.fmt") == 'HELDOUT': break
        pg.wait_for_function(f"!{P}.run.walking && !{P}.run.locked", timeout=20000); pg.evaluate(f'{P}.correct()'); pg.wait_for_timeout(150)
    pg.wait_for_timeout(300); pg.locator('.p-grownup').click(); gate(pg); pg.wait_for_timeout(300)
    r = pg.evaluate("() => { const b = document.querySelector('.p-adult-save').getBoundingClientRect(); return { top: b.top, bottom: b.bottom, h: innerHeight }; }")
    check('M99: « Enregistrer » is in view', r['bottom'] <= r['h'] and r['top'] >= 0, r)
    ctx.close()
    b.close()

check('no page error', not errors, '; '.join(errors[:3]))
print(f'\n{len(failures)} failure(s)')
sys.exit(1 if failures else 0)
