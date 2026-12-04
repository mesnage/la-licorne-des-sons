#!/usr/bin/env python3
"""Ten fables (team step A, owner's decision 3, 3 Dec 2026): the 10-chapter map and « Ma bibliothèque » in a real
browser at 390×844, 844×390 and 1024×768, every MP3 routed to a silent file (`?debug&voiced`), never device speech:

  - Fables mode (the default): « Mon parcours de lecture » lists ten fables (cover thumbnail, title, stones); the path
    of a chapter has ten stones and its album stone after the tenth; the sticky header says « Fable n » and its title;
    today's stone carries Paillette; the book missions (14, 28…) keep their stone inside their chapter;
  - the album stone is locked until the fable's last mission, then opens the album (fable 1); a fable not written yet
    shows « bientôt »; the end of a chapter (mission 10) is celebrated on its album stone, « Fable suivante » wakes up;
  - chests every five stones, revisions (yellow → green) and test mode (?tout: one tap starts any mission) still work;
  - the parents' « Son parcours » keeps the seven worlds; the switch « Histoires : Paillette » brings the seven worlds
    back on the child's map;
  - « Ma bibliothèque »: ten albums (open, locked, bientôt) then the seven reading books; nothing overflows the screen.

    python3 tools/parcours/fables-map-browser.py --url http://localhost:8080/parcours.html [--browser-path CHROME] [--shots DIR]
"""
import argparse, base64, os, re, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/parcours.html')
ap.add_argument('--browser-path', default=None)
ap.add_argument('--shots', default='/tmp/fables-map-shots')
args = ap.parse_args()
BASE = args.url.rsplit('/', 1)[0] + '/'
SH = args.shots
os.makedirs(SH, exist_ok=True)
SILENT = base64.b64decode('SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAADgAAAiIAYWFhYWFhYW1tbW1tbW15eXl5eXl5hoaGhoaGhpKSkpKSkpKenp6enp6eqqqqqqqqqra2tra2tra2w8PDw8PDw8/Pz8/Pz8/b29vb29vb5+fn5+fn5/Pz8/Pz8/P/////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQDaQAAAAAAAAIiRvRARQAAAAAAAAAAAAAAAAD/8xDEAAAAA0gAAAAATEFNRTMuMTAwVVVVVf/zEMQNAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxBoAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEJwAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMQ0AAADSAAAAABVVVVVVVVVVVVVVVVV//MQxEEAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDETgAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMRbAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxGgAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEdQAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSCAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxI8AAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEnAAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSpAAADSAAAAABVVVVVVVVVVVVVVVVV')
P = 'window.__parcours'
SIZES = [(390, 844), (844, 390), (1024, 768)]
failures, errors = [], []


def check(name, ok, detail=''):
    if not ok:
        failures.append(f'{name}: {detail}')
    print(('ok   ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(detail)), flush=True)


def context(b, w, h):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=w < 900, has_touch=True)
    ctx.route('**/*.mp3', lambda r: r.fulfill(status=200, body=SILENT, headers={'Content-Type': 'audio/mpeg'}))
    # never the device's speech synthesis: any call fails the check
    ctx.add_init_script("window.__tts = 0; if (window.speechSynthesis) { const s = window.speechSynthesis; s.speak = () => { window.__tts++; }; }")
    return ctx


def page(ctx, query='debug&voiced&fast'):
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' and 'favicon' not in m.text else None)
    pg.goto(f'{BASE}parcours.html?{query}', wait_until='domcontentloaded')
    pg.wait_for_function("['screenSetup', 'screenHome'].includes(document.body.dataset.pscreen)", timeout=30000)
    if pg.locator('#setupStart').is_visible():
        pg.locator('#setupStart').click()
    pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'")
    return pg


def done_upto(pg, n, green=0):
    pg.evaluate(f"""([n, g]) => {P}.store.update(p => {{ for (let d = 1; d <= n; d++) p.done[d] = {{ at: Date.now() - 864e5 * (120 - d), firstOk: 4, scored: 5 }};
      for (let d = 1; d <= g; d++) p.rev[d] = {{ 1: Date.now(), 2: Date.now() }};
      p.welcomed = true; p.demoDone = true; p.helpHinted = true; p.current = null; p.settings.limit = 999; p.ceremonyDue = null; }})""", [n, green])


def gate(pg):
    pg.wait_for_selector('.gate-q:visible')
    n = pg.evaluate("""async () => { const { frenchNumber } = await import('./js/parcours/insights.js'); const q = document.querySelector('.gate-q:not(:empty)').textContent;
      const w = (q.match(/«\\s*(.+?)\\s*»/) || [])[1]; for (let n = 100; n < 1000; n++) if (frenchNumber(n) === w) return String(n); return null; }""")
    for d in n:
        pg.locator('.gate-key:visible', has_text=re.compile(f'^{d}$')).first.click()


def no_overflow(pg):
    return pg.evaluate("() => document.documentElement.scrollWidth <= innerWidth + 1")


def imgs_loaded(pg, sel):
    return pg.evaluate("""sel => [...document.querySelectorAll(sel)].filter(i => i.offsetParent).every(i => i.complete && i.naturalWidth > 0)""", sel)


def settle(pg, ms=300):
    pg.wait_for_timeout(ms)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=args.browser_path, args=['--autoplay-policy=no-user-gesture-required']) if args.browser_path else p.chromium.launch()
    for (w, h) in SIZES:
        tag = f'{w}x{h}'
        ctx = context(b, w, h)
        pg = page(ctx)
        done_upto(pg, 12, green=10)
        pg.evaluate(f'{P}.worlds()'); settle(pg, 500)
        cards = pg.evaluate("() => [...document.querySelectorAll('#worldsList .pm-world')].map(c => ({ label: c.querySelector('.pm-label').textContent, title: c.querySelector('strong').textContent, state: c.className, img: c.querySelector('img').getAttribute('src') }))")
        check(f'{tag} « Mon parcours » lists ten fables', len(cards) == 10 and cards[0]['label'] == 'Fable 1' and cards[9]['label'] == 'Fable 10', [c['label'] for c in cards])
        check(f'{tag} fable 1 is done with its cover thumbnail, fable 2 is current', 'done' in cards[0]['state'] and cards[0]['img'].endswith('lievre-tortue/vignette.webp') and 'current' in cards[1]['state'], cards[:2])
        check(f'{tag} the later fables sleep (grey picture)', all('locked' in c['state'] and c['img'].endswith('-gris.webp') for c in cards[2:]), [c['img'] for c in cards[2:4]])
        check(f'{tag} the fables\' titles are the owner\'s order', [c['title'] for c in cards][:3] == ['Le Lièvre et la Tortue', 'La Cigale et la Fourmi', 'Le Loup et le Chien'])
        check(f'{tag} worlds list: no horizontal overflow, pictures loaded', no_overflow(pg) and imgs_loaded(pg, '#worldsList img'))
        pg.screenshot(path=f'{SH}/{tag}-fables.png')
        pg.evaluate("() => scrollTo(0, document.body.scrollHeight)"); settle(pg, 200)
        pg.screenshot(path=f'{SH}/{tag}-fables-end.png')

        # the current chapter (fable 2): ten stones, Paillette on 13, the book of mission 14 inside, the album stone at the end
        pg.locator('#worldsList .pm-world.current').click(); settle(pg, 900)
        head = pg.evaluate("() => [document.querySelector('#mapLabel').textContent, document.querySelector('#mapTitle').textContent]")
        check(f'{tag} the chapter header: « Fable 2 », its title', head == ['Fable 2', 'La Cigale et la Fourmi'], head)
        days = pg.evaluate("() => [...document.querySelectorAll('#mapTrail .pm-row[data-day]')].map(r => +r.dataset.day)")
        check(f'{tag} ten stones 11-20', days == list(range(11, 21)), days)
        check(f'{tag} Paillette stands on stone 13', pg.evaluate("() => !!document.querySelector('#mapTrail .pm-row[data-day=\"13\"] .pm-traveler')"))
        check(f'{tag} mission 14 keeps its book stone', pg.evaluate("() => !!document.querySelector('#mapTrail .pm-row[data-day=\"14\"] .pm-stone.k-book')"))
        check(f'{tag} chests on stones 15 and 20', pg.evaluate("() => ['15', '20'].every(d => document.querySelector(`#mapTrail .pm-row[data-day=\"${d}\"] .pm-chest`))"))
        alb = pg.evaluate("() => { const r = document.querySelector('#mapTrail .pm-row.pm-album'); return r && { last: r === document.querySelector('#mapTrail .pm-stones').lastElementChild || r.nextElementSibling?.classList.contains('pm-arrival'), locked: !!r.querySelector('.pm-stone.locked'), label: r.querySelector('.pm-stone').getAttribute('aria-label') } }")
        # team step I: fable 2 is written, its album waits for mission 20 (« bientôt » is only for a fable still to write)
        check(f'{tag} the album stone closes the chapter, locked until mission 20', alb and alb['last'] and alb['locked'] and 'mission 20' in alb['label'] and 'bientôt' not in alb['label'], alb)
        pg.evaluate("() => document.querySelector('#mapTrail .pm-row.pm-album .pm-stone').scrollIntoView({ block: 'center' })"); settle(pg, 300)
        pg.locator('#mapTrail .pm-row.pm-album .pm-stone').click(); settle(pg, 300)
        check(f'{tag} a locked album stone shakes and stays on the map', pg.evaluate("() => document.body.dataset.pscreen") == 'screenMap')
        check(f'{tag} map: no horizontal overflow', no_overflow(pg))
        pg.screenshot(path=f'{SH}/{tag}-chapter2-album.png')
        pg.evaluate("() => scrollTo(0, 0)"); settle(pg, 300)
        pg.screenshot(path=f'{SH}/{tag}-chapter2-top.png')
        stuck_ok = pg.evaluate("() => { scrollTo(0, 400); return true }"); settle(pg, 300)
        check(f'{tag} the header stays on top while the path scrolls', pg.evaluate("() => document.querySelector('#screenMap .pm-head').classList.contains('is-stuck')"))

        # fable 1 finished: its album stone is open and opens the album
        pg.evaluate(f'{P}.map(1)'); settle(pg, 900)
        pg.evaluate("() => document.querySelector('#mapTrail .pm-row.pm-album .pm-stone').scrollIntoView({ block: 'center' })"); settle(pg, 300)
        open1 = pg.evaluate("() => !!document.querySelector('#mapTrail .pm-row.pm-album .pm-stone.open')")
        check(f'{tag} fable 1\'s album stone is open (mission 10 done)', open1)
        pg.screenshot(path=f'{SH}/{tag}-chapter1-album.png')
        pg.locator('#mapTrail .pm-row.pm-album .pm-stone').click(); settle(pg, 700)
        check(f'{tag} … and opens the album over the library', pg.evaluate("() => !document.querySelector('#albumReader').hidden && document.body.dataset.pscreen === 'screenBooks'"))
        pg.locator('#albumReader .alb-close').click(); settle(pg, 300)

        # « Ma bibliothèque »: ten albums, then the reading books
        pg.evaluate(f'{P}.books()'); settle(pg, 500)
        lib = pg.evaluate("""() => ({ title: document.querySelector('#booksTitle').textContent.trim(),
          shelves: [...document.querySelectorAll('#booksList .books-shelf')].map(h => h.textContent),
          albums: [...document.querySelectorAll('#booksList [data-album]')].map(b => ({ id: b.dataset.album, open: !b.disabled, soon: b.classList.contains('soon') })),
          books: document.querySelectorAll('#booksList [data-book]').length })""")
        check(f'{tag} « Ma bibliothèque »: its title and two shelves', lib['title'].endswith('Ma bibliothèque') and len(lib['shelves']) == 2, lib['shelves'])
        # I2 (Fables F1): an album opens page by page from its first episode (missions 11-12 done: album 2 too)
        check(f'{tag} ten albums: fables 1 and 2 open (album 2 page by page), the eight others written and locked', len(lib['albums']) == 10 and lib['albums'][0]['open'] and lib['albums'][1]['open'] and all(not a['soon'] and not a['open'] for a in lib['albums'][2:]), lib['albums'][:3])
        check(f'{tag} seven reading books', lib['books'] == 7, lib['books'])
        check(f'{tag} library: no overflow, pictures loaded', no_overflow(pg) and imgs_loaded(pg, '#booksList img'))
        pg.screenshot(path=f'{SH}/{tag}-library.png')
        pg.evaluate("() => scrollTo(0, document.body.scrollHeight)"); settle(pg, 200)
        pg.screenshot(path=f'{SH}/{tag}-library-end.png')
        foot = pg.evaluate("() => document.querySelector('#btnBooks').textContent.trim()")
        check(f'{tag} the home button says « Ma bibliothèque »', foot == 'Ma bibliothèque', foot)

        # the home tile names her fable
        pg.evaluate("() => document.querySelector('[data-home]')?.click()"); settle(pg, 400)
        homew = pg.evaluate("() => [document.querySelector('#homeWorld').textContent, document.querySelector('#homeThumb').getAttribute('src')]")
        check(f'{tag} home: « Fable 2 · La Cigale et la Fourmi »', homew[0] == 'Fable 2 · La Cigale et la Fourmi', homew)
        pg.screenshot(path=f'{SH}/{tag}-home.png')

        # end of a chapter: mission 20 finished -> the path opens on fable 2's album stone, « Fable suivante »
        done_upto(pg, 19)
        pg.evaluate(f"() => {P}.store.update(p => {{ p.done[20] = {{ at: Date.now(), firstOk: 4, scored: 5 }}; p.ceremonyDue = 20; }})")
        pg.evaluate(f'{P}.map(null, {{ hopFrom: 20 }})'); settle(pg, 1600)
        cer = pg.evaluate("() => ({ rays: !!document.querySelector('#mapTrail .pm-row.pm-album .pm-rays'), next: document.querySelector('#mapTrail .pm-nextworld small')?.textContent, title: document.querySelector('#mapTitle').textContent, traveler: !!document.querySelector('#mapTrail .pm-row.pm-album .pm-traveler') })")
        check(f'{tag} end of fable 2: celebrated on its album stone, Paillette there, « Fable suivante »', cer['rays'] and cer['traveler'] and cer['next'] == 'Fable suivante' and cer['title'] == 'La Cigale et la Fourmi', cer)
        pg.screenshot(path=f'{SH}/{tag}-chapter2-ceremony.png')
        check(f'{tag} the ceremony is seen once', pg.evaluate(f'{P}.store.profile.ceremonyDue') is None)

        # the parents: « Son parcours » keeps the seven worlds; the switch Paillette brings them back on her map
        pg.evaluate("() => document.querySelector('[data-home]')?.click()"); settle(pg, 300)
        pg.locator('#btnParent').click(); gate(pg); settle(pg, 400)
        rows = pg.evaluate("() => document.querySelectorAll('.p-pathmap-row').length")
        check(f'{tag} parents: « Son parcours » shows the seven worlds (the milestones)', rows == 7, rows)
        check(f'{tag} parents: it says her map shows the ten fables', pg.evaluate("() => /10 fables/.test(document.querySelector('.p-path-milestones')?.textContent || '')"))
        pg.locator('[data-ptab=stories]').click(); settle(pg, 300)
        listed = pg.evaluate("() => document.querySelectorAll('.p-fable-list li').length")
        check(f'{tag} parents: « Histoires » lists the ten fables', listed == 10, listed)
        pg.screenshot(path=f'{SH}/{tag}-parents-stories.png', full_page=True)
        if w == 1024:
            pg.locator('[data-stories=paillette]').click()
            pg.wait_for_function(f"() => {P}?.store?.profile?.settings?.stories === 'paillette' && document.body.dataset.pscreen === 'screenHome'", timeout=20000)
            pg.evaluate(f'{P}.worlds()'); settle(pg, 400)
            n = pg.evaluate("() => [...document.querySelectorAll('#worldsList .pm-world .pm-label')].map(x => x.textContent)")
            check(f'{tag} Paillette mode: her map shows the seven worlds again', len(n) == 7 and n[0] == 'Monde 1', n)
            pg.screenshot(path=f'{SH}/{tag}-paillette-worlds.png')
        ctx.close()

        # test mode (?tout): every chapter open, one tap starts any mission
        ctx = context(b, w, h)
        pg = page(ctx, 'tout&debug&voiced&fast')
        pg.wait_for_function("document.body.dataset.pscreen === 'screenWorlds' || document.body.dataset.pscreen === 'screenHome'", timeout=20000)
        pg.evaluate(f'{P}.map(4)'); settle(pg, 800)
        check(f'{tag} test mode: fable 4 open, its title on the map', pg.evaluate("() => document.querySelector('#mapTitle').textContent") == 'Le Lion et le Rat')
        pg.evaluate("() => document.querySelector('#mapTrail .pm-row[data-day=\"35\"] .pm-stone').click()"); settle(pg, 1500)
        check(f'{tag} test mode: one tap on stone 35 starts mission 35', pg.evaluate(f'{P}.run?.session?.day') == 35, pg.evaluate(f'{P}.run?.session?.day'))
        check(f'{tag} never the device speech synthesis', pg.evaluate('window.__tts') == 0)
        ctx.close()
    b.close()

print(f'\n{len(failures)} failure(s), {len(errors)} page error(s)')
for e in errors[:10]:
    print('  page error:', e)
print('screenshots:', SH)
sys.exit(1 if failures or errors else 0)
