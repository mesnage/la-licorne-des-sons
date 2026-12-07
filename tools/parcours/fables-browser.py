#!/usr/bin/env python3
"""Fables pilot (3 Dec 2026): « Le Lièvre et la Tortue » in a real browser, at 390×844, 844×390 and 1024×768, every MP3
routed to a silent file (the debug voice fixture `?debug&voiced` counts planned clips as recorded):

  - the fables are the only told layer (6 Dec 2026): mission 1's title, opening and story are the fable's;
  - « Ma bibliothèque »: the album is locked before mission 10, opens after it; cover, the eight pages and the question
    (screenshots), the caption is big and inside the screen, the arrows answer, the speaker plays the episode's clip;
    reading to the end is logged for the parents (profile and licorne.suivi.v1);
  - the print view: an A5 PDF of ten pages (cover, eight pages, question);
  - « Espace des parents » → « Histoires »: no story switch any more, the bedtime story (dark, plays to the end,
    logged), La Fontaine's text never played by itself;
  - a fable clip missing (`&unvoiced=`): its mission waits for it (voice guard) and the parents are told why;
  - an old save that chose the Paillette stories plays the fables.

    python3 tools/parcours/fables-browser.py --url http://localhost:8080/index.html [--browser-path CHROME] [--shots DIR]
"""
import argparse, base64, json, os, re, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/index.html')
ap.add_argument('--browser-path', default=None)
ap.add_argument('--shots', default='/tmp/fables-shots')
args = ap.parse_args()
BASE = args.url.rsplit('/', 1)[0] + '/'
SH = args.shots
os.makedirs(SH, exist_ok=True)
# a valid, silent MP3 (the same as b1-browser.py)
SILENT = base64.b64decode('SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAADgAAAiIAYWFhYWFhYW1tbW1tbW15eXl5eXl5hoaGhoaGhpKSkpKSkpKenp6enp6eqqqqqqqqqra2tra2tra2w8PDw8PDw8/Pz8/Pz8/b29vb29vb5+fn5+fn5/Pz8/Pz8/P/////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQDaQAAAAAAAAIiRvRARQAAAAAAAAAAAAAAAAD/8xDEAAAAA0gAAAAATEFNRTMuMTAwVVVVVf/zEMQNAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxBoAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEJwAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMQ0AAADSAAAAABVVVVVVVVVVVVVVVVV//MQxEEAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDETgAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMRbAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxGgAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEdQAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSCAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxI8AAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEnAAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSpAAADSAAAAABVVVVVVVVVVVVVVVVV')
P = 'window.__parcours'
SIZES = [(390, 844), (844, 390), (1024, 768)]
# Fables F1 (content): mission 1's title no longer gives the answer (« La page de la prairie », was « Lili et Lola »)
FABLE_M1 = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../content/parcours/parcours-v3.json')))['fables'][0]['episodes']['1']['title']
failures, errors = [], []


def check(name, ok, detail=''):
    if not ok:
        failures.append(f'{name}: {detail}')
    print(('ok   ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(detail)), flush=True)


def context(b, w, h):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=w < 900, has_touch=True)
    ctx.route('**/*.mp3', lambda r: r.fulfill(status=200, body=SILENT, headers={'Content-Type': 'audio/mpeg'}))
    return ctx


def page(ctx, query='debug&voiced&fast'):
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' and 'favicon' not in m.text else None)
    pg.goto(f'{BASE}index.html?{query}', wait_until='domcontentloaded')
    pg.wait_for_function("['screenSetup', 'screenHome'].includes(document.body.dataset.pscreen)", timeout=30000)
    if pg.locator('#setupStart').is_visible():
        pg.locator('#setupStart').click()
    pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'")
    return pg


def done_upto(pg, n):
    pg.evaluate(f"""n => {P}.store.update(p => {{ for (let d = 1; d <= n; d++) p.done[d] = {{ at: Date.now() - 864e5 * (20 - d), firstOk: 4, scored: 5 }};
      p.welcomed = true; p.demoDone = true; p.helpHinted = true; p.current = null; p.settings.limit = 999; }})""", n)


def gate(pg):
    pg.wait_for_selector('.gate-q:visible')
    n = pg.evaluate("""async () => { const { frenchNumber } = await import('./js/parcours/insights.js'); const q = document.querySelector('.gate-q:not(:empty)').textContent;
      const w = (q.match(/«\\s*(.+?)\\s*»/) || [])[1]; for (let n = 100; n < 1000; n++) if (frenchNumber(n) === w) return String(n); return null; }""")
    for d in n:
        pg.locator('.gate-key:visible', has_text=re.compile(f'^{d}$')).first.click()


def inside(pg, sel):
    """The element is fully inside the viewport (not cut, not hidden behind the edges)."""
    return pg.evaluate("""sel => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect();
      return r.width > 0 && r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; }""", sel)


def overlaps(pg, a, b):
    return pg.evaluate("""([a, b]) => { const x = document.querySelector(a)?.getBoundingClientRect(), y = document.querySelector(b)?.getBoundingClientRect();
      if (!x || !y) return false; return !(x.right <= y.left || y.right <= x.left || x.bottom <= y.top || y.bottom <= x.top); }""", [a, b])


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=args.browser_path, args=['--autoplay-policy=no-user-gesture-required']) if args.browser_path else p.chromium.launch()
    for (w, h) in SIZES:
        tag = f'{w}x{h}'
        ctx = context(b, w, h)
        pg = page(ctx)
        st = pg.evaluate(f'{P}.stories')
        check(f'{tag} fable layer on by default', st and st[0]['active'] and st[0]['id'] == 'lievre-tortue', st)
        m1 = pg.evaluate(f"() => {{ const m = {P}.content.missions[0]; return {{ title: m.title, hook: m.hook, narr: m.narr.t }} }}")
        check(f'{tag} mission 1 is the fable', m1['title'] == FABLE_M1 and 'Grand Livre' in m1['hook'] and 'Lili le lièvre' in m1['narr'], m1)
        # mission 1 played as the child: the opening says the fable, the story step tells it
        done_upto(pg, 0)
        pg.evaluate(f'{P}.start(1)')
        pg.wait_for_function(f"() => !!{P}.run")
        steps = pg.evaluate(f"() => {P}.run.session.steps.map(s => ({{ fmt: s.fmt, hook: s.hook?.t, narr: s.narr?.t }}))")
        hook = next((s for s in steps if s['fmt'] == 'HOOK'), {})
        story = next((s for s in steps if s['fmt'] == 'STORY'), {})
        check(f'{tag} mission 1 opens and ends on the fable', 'Grand Livre' in (hook.get('hook') or '') and 'Paillette trouve une page' in (story.get('narr') or ''), [hook, story])
        pg.evaluate("() => document.querySelector('#btnPause').click()"); pg.wait_for_timeout(200)
        pg.evaluate("() => document.querySelector('#pauseQuit').click()"); pg.wait_for_timeout(300)

        # « Mes livres »: locked before the fable's first episode; from it the album opens page by page (I2, Fables F1)
        pg.evaluate("() => document.querySelector('[data-home]')?.click()"); pg.wait_for_timeout(200)
        done_upto(pg, 0)
        pg.evaluate(f'{P}.books()'); pg.wait_for_timeout(300)
        locked = pg.evaluate("() => document.querySelector('#booksList [data-album=\"lievre-tortue\"]')?.disabled")
        check(f'{tag} the album is locked before mission 1', locked is True, locked)
        pg.screenshot(path=f'{SH}/{tag}-books-locked.png')
        done_upto(pg, 9)
        pg.evaluate(f'{P}.books()'); pg.wait_for_timeout(300)
        check(f'{tag} after mission 9 the album can be opened (its pages so far)', pg.evaluate("() => document.querySelector('#booksList [data-album=\"lievre-tortue\"]')?.disabled") is False)
        pg.locator('#booksList [data-album="lievre-tortue"]').click()
        pg.wait_for_selector('#albumReader .alb-page'); pg.wait_for_timeout(300)
        kinds = pg.evaluate(f'{P}.album.kinds')
        check(f'{tag} after mission 9: the last page, the moral and the question are still closed', kinds[-3:] == ['locked', 'locked', 'locked'] and kinds.count('page') == 7, kinds)
        pg.locator('#albumReader .alb-close').click(); pg.wait_for_timeout(200)
        done_upto(pg, 10)
        pg.evaluate(f'{P}.books()'); pg.wait_for_timeout(400)
        check(f'{tag} the album opens after mission 10', pg.evaluate("() => document.querySelector('#booksList [data-album=\"lievre-tortue\"]')?.disabled") is False)
        pg.screenshot(path=f'{SH}/{tag}-books.png')
        pg.locator('#booksList [data-album="lievre-tortue"]').click()
        pg.wait_for_selector('#albumReader .alb-page')
        pg.wait_for_timeout(500)
        n_pages = pg.evaluate(f'{P}.album.pages')
        check(f'{tag} eleven album pages (cover, eight, La Fontaine\'s moral, question)', n_pages == 11 and pg.evaluate(f'{P}.album.kinds')[-2:] == ['moral', 'question'], n_pages)
        for k in range(n_pages):
            pg.wait_for_function("() => [...document.querySelectorAll('#albumReader .alb-stage img')].every(i => i.complete)", timeout=10000)
            pg.wait_for_timeout(150)
            pg.screenshot(path=f'{SH}/{tag}-album-{k:02d}.png')
            kind = pg.evaluate("() => document.querySelector('#albumReader .alb-stage .alb-page').dataset.kind")
            check(f'{tag} page {k + 1}: picture inside the screen', inside(pg, '#albumReader .alb-stage .alb-art'))
            if kind == 'page':
                check(f'{tag} page {k + 1}: the line she reads is inside the screen', inside(pg, '#albumReader .alb-stage .alb-read span'))
                size = pg.evaluate("() => parseFloat(getComputedStyle(document.querySelector('#albumReader .alb-read')).fontSize)")
                check(f'{tag} page {k + 1}: the line she reads is big ({size:.0f} px)', size >= 34, size)
                check(f'{tag} page {k + 1}: « Écouter » inside the screen', inside(pg, '#albumReader .alb-stage .alb-listen'))
                check(f'{tag} page {k + 1}: the arrows do not cover the words', not overlaps(pg, '#albumReader .alb-next', '#albumReader .alb-stage .alb-told'))
                check(f'{tag} page {k + 1}: « Écouter » and the told text are inside the screen', inside(pg, '#albumReader .alb-stage .alb-told'))
                if k == 2:   # « Je relis »: the check speaker is locked until she has read alone, then it opens
                    lk = pg.evaluate("() => document.querySelector('#albumReader [data-caption]').getAttribute('aria-disabled')")
                    pg.locator('#albumReader [data-rr="alone"]').click()
                    pg.wait_for_function("() => !document.querySelector('#albumReader [data-tried]').disabled", timeout=20000)
                    pg.locator('#albumReader [data-tried]').click(); pg.wait_for_timeout(150)
                    ul = pg.evaluate("() => document.querySelector('#albumReader [data-caption]').getAttribute('aria-disabled')")
                    check(f'{tag} « Je relis »: check locked before her try, open after', (lk, ul) == ('true', 'false'), (lk, ul))
                    check(f'{tag} « Je relis »: the three steps are inside the screen', inside(pg, '#albumReader .alb-rr'))
                if kind == 'page' and k == 1:   # the speaker says the episode's own clip (the same recording as in mission 1)
                    pg.evaluate(f"() => {{ window.__said = []; }}")
                    pg.locator('#albumReader .alb-stage .alb-listen').click(); pg.wait_for_timeout(200)
                    check(f'{tag} « Écouter » plays (no error, no device speech)', pg.evaluate("() => !('speechSynthesis' in window) || !speechSynthesis.speaking"))
            check(f'{tag} page {k + 1}: the arrow to go on is inside the screen', k == n_pages - 1 or inside(pg, '#albumReader .alb-next'))
            if k < n_pages - 1:
                pg.locator('#albumReader .alb-next').click(); pg.wait_for_timeout(120)
        ev = pg.evaluate(f"() => {P}.store.profile.fables?.['lievre-tortue']")
        check(f'{tag} album opened and read to the end are logged for the parents', ev and len(ev.get('opened', [])) >= 1 and len(ev.get('read', [])) >= 1, ev)
        suivi = pg.evaluate("() => JSON.parse(localStorage.getItem('licorne.suivi.v1') || '{}')")
        ids = {k for day in (suivi.get('days') or {}).values() for k in day}
        check(f'{tag} the parents\' tracker counts the album', {'parcours:fable-opened', 'parcours:fable-read'} <= ids, sorted(ids))
        # print view: an A5 booklet
        if w == 1024:
            pg.evaluate("() => document.body.classList.add('printing-album')")
            pg.emulate_media(media='print')
            pdf = pg.pdf(format='A5', print_background=True, prefer_css_page_size=True)
            open(f'{SH}/album-a5.pdf', 'wb').write(pdf)
            pages = len(re.findall(rb'/Type\s*/Page[^s]', pdf))
            check('print view: an A5 PDF of eleven pages (with the moral)', pages == 11, pages)
            pg.set_viewport_size({'width': 560, 'height': 794})
            pg.screenshot(path=f'{SH}/print-preview.png', full_page=True)
            pg.emulate_media(media='screen')
            pg.set_viewport_size({'width': w, 'height': h})
            pg.evaluate("() => document.body.classList.remove('printing-album')")
        pg.locator('#albumReader .alb-close').click(); pg.wait_for_timeout(200)
        check(f'{tag} the album closes', pg.evaluate("() => document.querySelector('#albumReader').hidden"))

        # parents: « Histoires »
        pg.evaluate("() => document.querySelector('[data-home]')?.click()"); pg.wait_for_timeout(300)
        pg.locator('#btnParent').click(); gate(pg)
        pg.locator('[data-ptab=stories]').click(); pg.wait_for_timeout(300)
        pg.screenshot(path=f'{SH}/{tag}-parents-stories.png', full_page=True)
        check(f'{tag} parents: no story switch', pg.evaluate("() => !document.querySelector('[data-stories], .p-stories-switch') && !/Paillette/.test(document.querySelector('.p-stories-state')?.textContent || '')"))
        check(f'{tag} parents: La Fontaine\'s text is there, folded', pg.evaluate("() => { const d = document.querySelector('.p-fable-original'); return !!d && !d.open && /Rien ne sert de courir/.test(d.textContent) }"))
        pg.locator('[data-bedtime="lievre-tortue"]').click()
        pg.wait_for_selector('#bedtimeDialog[open] .bed-play')
        pg.wait_for_timeout(300)
        pg.screenshot(path=f'{SH}/{tag}-bedtime.png')
        check(f'{tag} bedtime: dark screen inside the viewport', inside(pg, '#bedtimeDialog .bed-play'))
        # « Écouter l'histoire du soir » starts it at once (the parent pressed it); the big button pauses / plays
        pg.wait_for_function("() => /Bonne nuit/.test(document.querySelector('#bedtimeDialog .bed-where')?.textContent || '')", timeout=15000)
        ev = pg.evaluate(f"() => {P}.store.profile.fables?.['lievre-tortue']")
        check(f'{tag} bedtime played to the end and logged', len((ev or {}).get('bedtime', [])) == 1, ev)
        check(f'{tag} the original was never played', not (ev or {}).get('original'), ev)
        pg.locator('#bedtimeDialog .bed-stop').click(); pg.wait_for_timeout(200)
        # the four observations are kept
        pg.locator('[data-obs=retell]').check(); pg.wait_for_timeout(100)
        check(f'{tag} an observation is kept', pg.evaluate(f"() => {P}.store.profile.fables['lievre-tortue'].obs?.retell") is True)
        ctx.close()

    # a fable clip missing: its mission waits for it (voice guard), the parents are told
    ctx = context(b, 390, 844)
    pg = page(ctx, 'debug&voiced&fast&unvoiced=PFN:004')
    st = pg.evaluate(f'{P}.stories')
    check('a fable clip missing: the fable is still told, its state says so', st[0]['active'] is True and st[0]['ready'] is False and st[0]['missing'] == 1, st)
    check('… and its mission waits for it', pg.evaluate(f'{P}.voice().lockedFrom') == 4, pg.evaluate(f'{P}.voice().lockedFrom'))
    pg.locator('#btnParent').click(); gate(pg); pg.locator('[data-ptab=stories]').click(); pg.wait_for_timeout(200)
    line = pg.evaluate("() => document.querySelector('.p-stories-state').textContent")
    check('… and the parents read why', 'attend encore des voix' in line, line)
    pg.screenshot(path=f'{SH}/missing-voice-parents.png', full_page=True)
    ctx.close()

    # an old save that chose the Paillette stories (settings.stories, a mission begun with them): the fables
    ctx = context(b, 390, 844)
    pg = page(ctx, 'debug&voiced&fast')
    pg.evaluate(f"""() => {{ const raw = JSON.parse(localStorage.getItem('licorne.parcours.v3') || 'null'); if (!raw) return; for (const p of raw.profiles) {{ p.settings.stories = 'paillette'; }}
      localStorage.setItem('licorne.parcours.v3', JSON.stringify(raw)); }}""")
    pg.reload(wait_until='domcontentloaded'); pg.wait_for_function(f"() => !!{P}?.store?.profile", timeout=20000)
    old = pg.evaluate(f"() => ({{ stories: {P}.store.profile.settings.stories ?? null, title: {P}.content.missions[0].title, active: {P}.stories.every(x => x.active) }})")
    check('an old save that chose the Paillette stories plays the fables', old == {'stories': None, 'title': FABLE_M1, 'active': True}, old)
    ctx.close()

    # Round 2 (design r2 P1-1 / P1-3, alpha r2 bug 6): on a sideways phone and a tablet, the Grand Livre page never covers
    # a door (its sign and the door under it) during the story of M20, M45, M81, M92; the album's last page keeps its
    # bubble under the top bar and « Relire » apart from the arrows (real voice timing: `voiced`, not `fast`)
    DOORS = """() => { const R = e => e.getBoundingClientRect(); const pg = document.querySelector('.p-gl-page.on:not(.p-gl-nospace)');
      if (!pg) return null; const p = R(pg); const out = [];
      for (const d of document.querySelectorAll('[data-road-door]')) { const r = R(d), reach = parseFloat(getComputedStyle(d).getPropertyValue('--door-reach')) || 0;
        if (!(p.right <= r.left || p.left >= r.right || p.bottom <= r.top || p.top >= r.bottom + reach)) out.push([Math.round(r.left), Math.round(r.top)]); }
      return { page: [p.left, p.top, p.right, p.bottom].map(Math.round), hits: out }; }"""
    for (w, h) in [(844, 390), (1024, 768), (390, 844)]:
        tag = f'{w}x{h}'
        ctx = context(b, w, h)
        pg = page(ctx, 'debug&voiced')
        for d in ((20, 45, 81, 92) if w > h else ()):
            done_upto(pg, d - 1)
            pg.evaluate(f'{P}.start({d})')
            # one answer per RENDERED item: renderer.said is a new array at each render; answering an item that is not on
            # screen yet (a stop's walk) makes two renders race and the mission stalls (a harness artefact, not the game)
            for _ in range(60):
                pg.evaluate("() => { const d = document.querySelector('#pauseDialog'); if (d?.open) document.querySelector('#pauseResume')?.click(); }")
                if pg.evaluate(f"{P}.step()?.fmt") == 'STORY' and pg.evaluate(f"() => ({P}.said() || []).some(k => /^PFN:/.test(String(k)))"): break
                pg.evaluate(f"() => {{ window.__lastSaid = {P}.said(); {P}.correct(); }}")
                try: pg.wait_for_function(f"() => {P}.said() !== window.__lastSaid", timeout=12000)
                except Exception: pass
                pg.wait_for_timeout(400)
            seen, bad = 0, []
            for _ in range(14):
                pg.wait_for_timeout(200)
                g = pg.evaluate(DOORS)
                if g: seen += 1; bad += [g] if g['hits'] else []
            pg.screenshot(path=f'{SH}/{tag}-m{d:03d}-story-page.png')
            check(f'{tag} M{d}: the Grand Livre page is shown and never covers a door', seen > 0 and not bad, {'seen': seen, 'bad': bad[:2]})
            pg.evaluate("() => document.querySelector('#btnPause').click()"); pg.wait_for_timeout(200)
            pg.evaluate("() => document.querySelector('#pauseQuit').click()"); pg.wait_for_timeout(300)
            pg.evaluate("() => document.querySelector('[data-home]')?.click()"); pg.wait_for_timeout(200)
        # « Avec un grand » (owner, 6 Dec): the fable's last mission (M10) ends with La Fontaine's moral, then the grown-up's
        # card with the mission's five words, then the ending (fast: the flow, not the timing)
        if w == 390:
            pg.close(); pg = page(ctx, 'debug&voiced&fast')
            done_upto(pg, 9)
            pg.evaluate(f"() => {{ window.__heard = []; {P}.start(10); }}")
            card = None
            for _ in range(400):
                st = pg.evaluate(f"() => ({{ s: document.body.dataset.pscreen, f: {P}.step()?.fmt, w: {P}.run?.walking, l: {P}.run?.locked }})")
                if st['s'] == 'screenEnd': break
                if st['f'] == 'GRAND' and pg.locator('.p-grand-done').count():
                    pg.wait_for_timeout(300)
                    card = pg.evaluate(f"() => ({{ words: [...document.querySelectorAll('.p-grand-word')].map(x => x.textContent), want: {P}.content.missions[9].grand.items, heard: window.__heard.slice() }})")
                    pg.screenshot(path=f'{SH}/{tag}-m010-grand.png')
                    pg.locator('.p-grand-done').click(); pg.wait_for_timeout(300); continue
                if st['s'] == 'screenMission' and st['f'] and not st['w'] and not st['l']: pg.evaluate(f"() => {P}.correct()")
                pg.wait_for_timeout(80)
            moral = pg.evaluate(f"() => {P}.content.fables[0].album.moral?.a")
            ok = bool(card) and card['words'] == card['want'] and moral in card['heard'] and card['heard'].index(moral) < len(card['heard']) - 1
            check(f'{tag} M10: the moral, then « Avec un grand » with the mission\'s words, then the ending', ok and pg.evaluate("document.body.dataset.pscreen") == 'screenEnd', card)
        done_upto(pg, 100)
        pg.evaluate(f'{P}.books()'); pg.wait_for_timeout(300)
        pg.evaluate(f"{P}.readAlbum('grenouille-boeuf')"); pg.wait_for_selector('#albumReader .alb-page')
        pg.evaluate(f"{P}.album.go({P}.album.pages - 1)"); pg.wait_for_timeout(400)
        # the reader's live page only (#albumReader also holds the hidden print copy of every page)
        end = pg.evaluate("""() => { const R = s => (document.querySelector('#albumReader .alb-stage ' + s) || document.querySelector('#albumReader .alb-top ' + s) || document.querySelector('#albumReader > .alb > ' + s) || document.querySelector('#albumReader .alb-nav ' + s))?.getBoundingClientRect();
          const hit = (a, b) => !!a && !!b && !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
          const vis = s => { const e = document.querySelector('#albumReader ' + s); return !!e && getComputedStyle(e).visibility !== 'hidden'; };
          return { again: !!R('[data-again]'), againPrev: vis('.alb-prev') && hit(R('[data-again]'), R('.alb-prev')), shelveNext: vis('.alb-next') && hit(R('[data-shelve]'), R('.alb-next')),
            under: (R('.alb-bubble') || R('.alb-told') || R('.alb-text')).top >= R('.alb-top').bottom - 1,
            inView: ['[data-again]', '[data-shelve]'].every(x => { const r = R(x); return r && r.top >= 0 && r.bottom <= innerHeight + 1; }),
            clearOfText: !hit(R('[data-again]'), R('.alb-told')) && !hit(R('[data-shelve]'), R('.alb-told')) }; }""")
        check(f'{tag} album 10, last page: « Relire » / « Ranger » clear of the arrows, text under the top bar', end['again'] and not end['againPrev'] and not end['shelveNext'] and end['under'] and end['inView'] and end['clearOfText'], end)
        pg.screenshot(path=f'{SH}/{tag}-album10-last.png')
        ctx.close()
    b.close()

errs = [e for e in errors if 'net::ERR' not in e]
check('no page error', not errs, errs[:5])
print(('FAIL: ' + str(len(failures)) + ' problem(s)') if failures else 'ALL FABLES CHECKS PASSED')
sys.exit(1 if failures else 0)
