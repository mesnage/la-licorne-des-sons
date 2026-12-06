#!/usr/bin/env python3
"""« Avec un grand » (owner, 6 Dec): the last step of every mission, at 390×844, 844×390 and 1024×768, MP3s answered
with a silent clip (the debug voice fixture `?debug&voiced` counts planned clips as recorded).

- a mission played to its end reaches the card: Guillaume's invitation is said (never one of the five words), the five
  words of content.missions[d].grand are large and in view with « C'est fait », « Imprimer la carte » and « Plus tard »,
  the question panel and the bulb are hidden, the pause button stays usable, nothing is wider than the screen;
- ✓ / « à revoir » per word, the print card (only the five words, body.printing-grand), « C'est fait » → the ending,
  the stone is counted, the marks are saved (p.grand) and the parents' tracker has the words and the card;
- the minutes spent on the card are not play time (tablet: 7 s on the card add nothing to p.minutes);
- « Plus tard » → the ending at once, the stone counted, the card left « à faire » in the parents' area, where it opens,
  is marked and done (« 1 carte à faire » → 0);
- the adults' test mode (?tout) and the Paillette / Fables switch reach the same card with the same words; the test
  mode never writes the child's tracker.

    python3 tools/parcours/parents-browser.py --url http://localhost:8080/parcours.html [--browser-path CHROME] [--shots DIR]
"""
import argparse, base64, json, os, re, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/parcours.html')
ap.add_argument('--browser-path', default=None)
ap.add_argument('--shots', default=None)
args = ap.parse_args()
SILENT = base64.b64decode('SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAADgAAAiIAYWFhYWFhYW1tbW1tbW15eXl5eXl5hoaGhoaGhpKSkpKSkpKenp6enp6eqqqqqqqqqra2tra2tra2w8PDw8PDw8/Pz8/Pz8/b29vb29vb5+fn5+fn5/Pz8/Pz8/P/////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQDaQAAAAAAAAIiRvRARQAAAAAAAAAAAAAAAAD/8xDEAAAAA0gAAAAATEFNRTMuMTAwVVVVVf/zEMQNAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxBoAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEJwAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMQ0AAADSAAAAABVVVVVVVVVVVVVVVVV//MQxEEAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDETgAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMRbAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxGgAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEdQAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSCAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxI8AAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEnAAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSpAAADSAAAAABVVVVVVVVVVVVVVVVV')
SIZES = {'phone': (390, 844), 'sideways': (844, 390), 'tablet': (1024, 768)}
BASE = args.url.rsplit('/', 1)[0] + '/'
P = 'window.__parcours'
failures, errors = [], []
if args.shots:
    os.makedirs(args.shots, exist_ok=True)


def check(name, ok, detail=''):
    if not ok:
        failures.append(f'{name}: {detail}')
    print(('ok   ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(detail)), flush=True)


def shot(pg, name):
    if args.shots:
        pg.screenshot(path=os.path.join(args.shots, name + '.png'))


def context(b, w, h):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=w < 900, has_touch=True)
    ctx.route('**/*.mp3', lambda r: r.fulfill(status=200, body=SILENT, headers={'Content-Type': 'audio/mpeg'}))
    return ctx


def page(ctx, query='debug&voiced&fast'):
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' and 'favicon' not in m.text else None)
    pg.goto(f'{BASE}parcours.html?{query}', wait_until='domcontentloaded')
    pg.wait_for_function("['screenSetup', 'screenHome', 'screenMap'].includes(document.body.dataset.pscreen)", timeout=30000)
    if pg.locator('#setupStart').is_visible():
        pg.locator('#setupStart').click()
    pg.wait_for_function("['screenHome', 'screenMap'].includes(document.body.dataset.pscreen)")
    pg.evaluate(f"""() => {P}.store.update(p => {{ for (let d = 1; d <= 11; d++) p.done[d] = {{ at: Date.now() - 864e5 * (20 - d), firstOk: 4, scored: 5 }};
      p.welcomed = true; p.demoDone = true; p.helpHinted = true; p.current = null; p.settings.limit = 999; }})""")
    return pg


def gate(pg):
    pg.wait_for_selector('.gate-q:visible')
    n = pg.evaluate("""async () => { const { frenchNumber } = await import('./js/parcours/insights.js'); const q = document.querySelector('.gate-q:not(:empty)').textContent;
      const w = (q.match(/«\\s*(.+?)\\s*»/) || [])[1]; for (let n = 100; n < 1000; n++) if (frenchNumber(n) === w) return String(n); return null; }""")
    for d in n:
        pg.locator('.gate-key:visible', has_text=re.compile(f'^{d}$')).first.click()


def to_grand(pg, day):
    """Starts mission `day` and answers every step right until « Avec un grand »."""
    pg.evaluate(f"() => {{ window.__heard = []; {P}.start({day}); }}")
    for _ in range(400):
        st = pg.evaluate(f"() => ({{ s: document.body.dataset.pscreen, f: {P}.step()?.fmt, w: {P}.run?.walking, l: {P}.run?.locked }})")
        if st['s'] == 'screenMission' and st['f'] == 'GRAND':
            pg.wait_for_selector('.p-grand', timeout=5000)
            pg.wait_for_timeout(400)
            return True
        if st['s'] == 'screenEnd':
            return False
        if st['s'] == 'screenMission' and st['f'] and not st['w'] and not st['l']:
            pg.evaluate(f"() => {P}.correct()")
        pg.wait_for_timeout(80)
    return False


def until_end(pg):
    pg.wait_for_function("document.body.dataset.pscreen === 'screenEnd'", timeout=15000)


LOOK = """() => { const box = document.querySelector('.p-grand'), r = n => { const b = n.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
  const inView = n => { if (!n) return false; const b = n.getBoundingClientRect(); return b.width > 0 && b.top >= 0 && b.left >= 0 && b.bottom <= innerHeight + 1 && b.right <= innerWidth + 1; };
  const words = [...box.querySelectorAll('.p-grand-word')], pause = document.querySelector('#btnPause').getBoundingClientRect();
  const under = document.elementFromPoint(pause.left + pause.width / 2, pause.top + pause.height / 2);
  return { words: words.map(w => w.textContent), size: Math.min(...words.map(w => parseFloat(getComputedStyle(w).fontSize))),
    wordsInView: words.every(inView), done: inView(box.querySelector('.p-grand-done')), later: inView(box.querySelector('.p-grand-later')),
    print: inView(box.querySelector('.p-grand-print-btn')), text: box.querySelector('.p-grand-head p').textContent,
    panel: getComputedStyle(document.querySelector('#pPanel')).display, help: getComputedStyle(document.querySelector('#btnHelp')).display,
    pause: !!under?.closest?.('#btnPause'), wide: document.scrollingElement.scrollWidth <= innerWidth + 1 && box.scrollWidth <= box.clientWidth + 1,
    marks: box.querySelectorAll('.p-grand-ok').length, again: box.querySelectorAll('.p-grand-again').length,
    tooSmall: [...box.querySelectorAll('button')].filter(b => { const x = b.getBoundingClientRect(); return x.width && (x.height < 40 || x.width < 40); }).map(b => b.className) }; }"""


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=args.browser_path, args=['--autoplay-policy=no-user-gesture-required']) if args.browser_path else p.chromium.launch()
    content = None
    for size, (w, h) in SIZES.items():
        tag = size
        ctx = context(b, w, h)
        pg = page(ctx)
        content = content or pg.evaluate(f"() => ({{ m12: {P}.content.missions[11].grand, m13: {P}.content.missions[12].grand, call: {P}.content.prompts.grand_call, done: {P}.content.prompts.grand_done, words12: {P}.content.missions.slice(0, 12).flatMap(m => m.words.map(x => x.a)) }})")

        # 1. mission 12 to its end: the card
        ok = to_grand(pg, 12)
        check(f'{tag} mission 12 ends on « Avec un grand »', ok)
        if not ok:
            ctx.close(); continue
        look = pg.evaluate(LOOK)
        shot(pg, f'{size}-m12-card')
        check(f'{tag} the five words of the mission, large', look['words'] == content['m12']['items'] and look['size'] >= 28, json.dumps(look, ensure_ascii=False))
        check(f'{tag} words, « C’est fait », print and « Plus tard » in view', look['wordsInView'] and look['done'] and look['later'] and look['print'], json.dumps(look))
        check(f'{tag} instructions for the grown-up', look['text'].startswith('Écrivez ces 5 mots sur une feuille ou un tableau'), look['text'])
        check(f'{tag} panel and bulb hidden, pause usable, nothing wider than the screen', look['panel'] == 'none' and look['help'] == 'none' and look['pause'] and look['wide'], json.dumps(look))
        check(f'{tag} a ✓ and an « à revoir » per word, every button ≥ 40 px', look['marks'] == 5 and look['again'] == 5 and not look['tooSmall'], json.dumps(look))
        heard = pg.evaluate(f"() => {P}.said()")
        said = set(heard) & set(content['words12'])
        check(f'{tag} Guillaume invites her to fetch a grown-up; no word is said', heard == [content['call']] and not said, json.dumps(heard))
        rp = pg.evaluate(f"() => {P}.replaySaid()")
        check(f'{tag} 👂 says the invitation again', rp == [content['call']], json.dumps(rp))
        # marks and the print card
        pg.locator('.p-grand-row[data-i="0"] .p-grand-ok').click()
        pg.locator('.p-grand-row[data-i="1"] .p-grand-again').click()
        pr = pg.evaluate("""() => { let seen = null; const old = window.print; window.print = () => { const s = document.querySelector('#grandPrint');
            seen = { on: document.body.classList.contains('printing-grand'), words: [...s.querySelectorAll('li')].map(x => x.textContent), head: s.querySelector('.p-grand-print-head').textContent }; };
          document.querySelector('.p-grand-print-btn').click(); window.print = old; return seen; }""")
        check(f'{tag} the print card holds only the five words', bool(pr) and pr['on'] and pr['words'] == content['m12']['items'] and 'mission 12' in pr['head'], json.dumps(pr, ensure_ascii=False))
        if size == 'tablet':
            pg.wait_for_timeout(900)   # the print card of the button is gone
            pg.emulate_media(media='print')
            pg.evaluate("() => { const s = document.createElement('section'); s.id = 'grandPrint'; s.className = 'p-grand-print'; s.innerHTML = '<p class=\"p-grand-print-head\">La Licorne des Sons · mission 12</p><ol>' + window.__parcours.content.missions[11].grand.items.map(t => '<li>' + t + '</li>').join('') + '</ol>'; document.body.append(s); document.body.classList.add('printing-grand'); }")
            vis = pg.evaluate("() => ({ card: getComputedStyle(document.querySelector('#grandPrint')).display, mission: getComputedStyle(document.querySelector('#screenMission')).display, pt: parseFloat(getComputedStyle(document.querySelector('#grandPrint li')).fontSize) })")
            shot(pg, 'print-card')
            check('print media: only the card, the words ≥ 40 pt', vis['card'] == 'block' and vis['mission'] == 'none' and vis['pt'] >= 50, json.dumps(vis))
            pg.evaluate("() => { document.querySelector('#grandPrint').remove(); document.body.classList.remove('printing-grand'); }")
            pg.emulate_media(media='screen')
            # the card's minutes are not play time
            before = pg.evaluate(f"() => {{ const k = Object.keys({P}.store.profile.minutes).sort().pop(); return {P}.store.profile.minutes[k] || 0; }}")
            pg.wait_for_timeout(7000)
        pg.locator('.p-grand-done').click()
        until_end(pg)
        g = pg.evaluate(f"() => ({{ grand: {P}.store.profile.grand[12], done: !!{P}.store.profile.done[12], suivi: JSON.parse(localStorage.getItem('licorne.suivi.v1') || '{{}}') }})")
        days = g['suivi'].get('days', {})
        row = next((v['parcours:grand'] for v in days.values() if 'parcours:grand' in v), None)
        check(f'{tag} « C’est fait » → the ending, the stone counted', g['done'])
        check(f'{tag} the marks are saved', g['grand'] and g['grand']['done'] and [x['ok'] for x in g['grand']['items']] == [True, False, None, None, None], json.dumps(g['grand']))
        check(f'{tag} the parents’ tracker: one ✓, one « à revoir », one card', row == [1, 1, 1], json.dumps(row))
        heard = pg.evaluate("() => window.__heard || []")
        check(f'{tag} « Bravo ! Tu as lu tes mots… » after « C’est fait »', content['done'] in heard, json.dumps(heard[-4:]))
        if size == 'tablet':
            after = pg.evaluate(f"() => {{ const k = Object.keys({P}.store.profile.minutes).sort().pop(); return {P}.store.profile.minutes[k] || 0; }}")
            check('tablet 7 s on the card add no play time', after - before < 0.1, f'{before} -> {after}')

        # 2. mission 13: « Plus tard »
        ok = to_grand(pg, 13)
        check(f'{tag} mission 13 ends on « Avec un grand »', ok)
        if ok:
            pg.locator('.p-grand-later').click()
            until_end(pg)
            g = pg.evaluate(f"() => ({{ grand: {P}.store.profile.grand[13], done: !!{P}.store.profile.done[13] }})")
            check(f'{tag} « Plus tard » → the ending, the stone counted, the card left to do', g['done'] and g['grand'] and not g['grand']['done'], json.dumps(g))

        # 3. the parents' area: the cards
        pg.evaluate("() => document.querySelector('#endHouse').click()"); pg.wait_for_timeout(300)
        pg.evaluate("() => document.querySelector('#btnParent').click()")
        gate(pg)
        pg.wait_for_selector('.p-grand-cards')
        pg.evaluate("() => document.querySelector('.p-grand-cards').scrollIntoView()")
        cards = pg.evaluate("() => ({ count: document.querySelector('.p-grand-count').textContent, days: [...document.querySelectorAll('.p-grand-card')].map(d => d.dataset.day), sums: [...document.querySelectorAll('.p-grand-card summary small')].map(x => x.textContent) })")
        check(f'{tag} parents: one card to do, one done, the one to do first', cards['count'].startswith('1 carte à faire · 1 faite') and cards['days'][:2] == ['13', '12'] and cards['sums'][1].startswith('fait'), json.dumps(cards, ensure_ascii=False))
        older = pg.evaluate("() => ({ open: document.querySelector('.p-grand-older')?.open, n: document.querySelectorAll('.p-grand-older .p-grand-card').length })")
        check(f'{tag} parents: the missions played before the cards are folded apart', older['open'] is False and older['n'] == 11, json.dumps(older))
        pg.locator('.p-grand-card[data-day="13"] summary').click(); pg.wait_for_timeout(200)
        pg.evaluate("() => document.querySelector('.p-grand-card[data-day=\"13\"]').scrollIntoView()")
        shot(pg, f'{size}-parents-card')
        words = pg.evaluate("() => [...document.querySelectorAll('.p-grand-card[data-day=\"13\"] .p-grand-word')].map(x => x.textContent)")
        check(f'{tag} parents: the card opens with its five words', words == content['m13']['items'], json.dumps(words, ensure_ascii=False))
        for i in range(5):
            pg.locator(f'.p-grand-card[data-day="13"] .p-grand-row[data-i="{i}"] .p-grand-ok').click()
        pg.locator('.p-grand-card[data-day="13"] .p-grand-done').click(); pg.wait_for_timeout(200)
        g = pg.evaluate(f"() => ({{ grand: {P}.store.profile.grand[13], sum: document.querySelector('.p-grand-card[data-day=\"13\"] summary small').textContent, wide: document.scrollingElement.scrollWidth <= innerWidth + 1 }})")
        check(f'{tag} parents: marked and done', g['grand']['done'] and all(x['ok'] is True for x in g['grand']['items']) and g['sum'].startswith('fait · 5 ✓') and g['wide'], json.dumps(g, ensure_ascii=False))
        suivi = pg.evaluate("() => JSON.parse(localStorage.getItem('licorne.suivi.v1') || '{}')")
        row = next((v['parcours:grand'] for v in suivi.get('days', {}).values() if 'parcours:grand' in v), None)
        check(f'{tag} parents: the tracker counts the five words and the second card', row == [6, 1, 2], json.dumps(row))
        pg.close()

        # 4. the adults' test mode and the told layers: the same card, the child's tracker untouched
        pg = page(ctx, 'debug&voiced&fast&tout')
        before = pg.evaluate("() => localStorage.getItem('licorne.suivi.v1')")
        for mode in (['fables', 'paillette'] if size == 'phone' else ['fables']):
            if mode == 'paillette':
                pg.evaluate(f"() => {P}.storiesApi.setMode('paillette')"); pg.wait_for_timeout(1500)
                pg.wait_for_function("['screenHome', 'screenMap', 'screenParent'].includes(document.body.dataset.pscreen)", timeout=20000)
                pg.wait_for_function("!!window.__parcours?.store", timeout=20000)
            ok = to_grand(pg, 30)
            look = pg.evaluate(LOOK) if ok else {}
            if ok and mode == 'paillette':
                shot(pg, f'{size}-tout-paillette-m30')
            check(f'{tag} ?tout ({mode}): mission 30 reaches the card with its words', ok and look['words'] == pg.evaluate(f"() => {P}.content.missions[29].grand.items"), json.dumps(look, ensure_ascii=False))
            if ok:
                pg.locator('.p-grand-done').click(); until_end(pg)
        check(f'{tag} ?tout never writes the child’s tracker', pg.evaluate("() => localStorage.getItem('licorne.suivi.v1')") == before)
        ctx.close()
    b.close()

check('no page error', not errors, errors[:5])
print(f'\n{len(failures)} failure(s)')
sys.exit(1 if failures else 0)
