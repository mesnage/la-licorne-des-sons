"""Real blending (F3) and the lean template in the browser: she touches every tile, nothing says the word for her,
the « listen to check » speaker wakes up after a pause for her own reading, and only its tap says the word and
lights the arrow. Also plays missions 2 (thumbs help said) and 3 (not any more) and mission 40 (no thumbs help, no listening game)
to the end. Uses ?debug&voiced.
python3 tools/parcours/blend-browser.py --url http://localhost:8791/parcours.html"""
import argparse, json, sys, time
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/parcours.html')
ap.add_argument('--browser-path', default='/usr/bin/google-chrome')
args = ap.parse_args()
P = 'window.__parcours'
fails, report, errors = [], {}, []
def check(ok, what):
    if not ok: fails.append(what)

def ready(page):
    page.wait_for_function(f"() => {P}.run && !{P}.run.locked && !document.querySelector('.p-stopcard') && ['#pStim', '#pChoices', '#pActions'].some(q => document.querySelector(q).children.length)", timeout=15000)

def play_to_end(page, limit=80):
    for _ in range(limit):
        if page.evaluate("() => document.body.dataset.pscreen") == 'screenEnd': return True
        try: ready(page)
        except Exception: continue
        page.evaluate(f"() => {P}.correct()"); time.sleep(0.3)
    return page.evaluate("() => document.body.dataset.pscreen") == 'screenEnd'

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=args.browser_path, args=['--autoplay-policy=no-user-gesture-required'])
    page = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(args.url + '?debug&voiced', wait_until='networkidle')
    page.evaluate('() => localStorage.clear()'); page.reload(wait_until='networkidle')
    page.evaluate("() => document.querySelector('#setupStart').click()"); time.sleep(0.5)
    # ---- F3 in mission 12
    page.evaluate(f"() => {P}.start(12)")
    for _ in range(60):
        ready(page)
        if page.evaluate(f"() => {P}.step().fmt") == 'F3': break
        page.evaluate(f"() => {P}.correct()"); time.sleep(0.3)
    word = page.evaluate(f"() => {P}.step().word.a")
    page.evaluate("() => { window.__heard = []; }")
    n = page.evaluate("() => document.querySelectorAll('#pStim .p-tile').length")
    for i in range(n):
        page.evaluate(f"() => document.querySelector('#pStim .p-tile[data-i=\"{i}\"]').click()"); time.sleep(0.9)
    report['joined'] = page.evaluate("() => !!document.querySelector('#pStim .p-word.joined')")
    report['check_disabled_at_once'] = page.evaluate("() => document.querySelector('.p-check').disabled")
    report['arrow_disabled'] = page.evaluate("() => document.querySelector('#pActions .p-next').disabled")
    time.sleep(2.3)
    report['word_said_alone'] = page.evaluate("w => window.__heard.includes(w)", word)
    report['check_ready_after_pause'] = page.evaluate("() => !document.querySelector('.p-check').disabled")
    page.evaluate("() => document.querySelector('.p-check').click()"); time.sleep(0.3)
    report['word_said_on_tap'] = page.evaluate("w => window.__heard.includes(w)", word)
    report['arrow_ready_after_check'] = page.evaluate("() => !document.querySelector('#pActions .p-next').disabled")
    check(report['joined'] and report['check_disabled_at_once'] and report['arrow_disabled'], 'F3 before the pause')
    check(not report['word_said_alone'], 'the voice said the word by itself')
    check(report['check_ready_after_pause'] and report['word_said_on_tap'] and report['arrow_ready_after_check'], 'F3 check then arrow')
    page.evaluate("() => document.querySelector('#pActions .p-next').click()"); time.sleep(0.3)
    # ---- thumbs help: said in mission 1–2 only; mission 40 plays to the end without listening games
    for day, want in ((2, True), (3, False), (40, False)):
        page.evaluate("() => { window.__heard = []; }")
        page.evaluate(f"() => {P}.start({day})")
        fmts = set()
        for _ in range(80):
            if page.evaluate("() => document.body.dataset.pscreen") == 'screenEnd': break
            try: ready(page)
            except Exception: continue
            fmts.add(page.evaluate(f"() => {P}.step().fmt"))
            page.evaluate(f"() => {P}.correct()"); time.sleep(0.3)
        yn = page.evaluate("() => window.__parcours.content.prompts.yn_help")
        report[f'd{day}'] = {'end': page.evaluate("() => document.body.dataset.pscreen"), 'yn_help': page.evaluate("k => window.__heard.includes(k)", yn), 'fmts': sorted(fmts)}
        check(report[f'd{day}']['end'] == 'screenEnd', f'mission {day} reaches its end')
        check(report[f'd{day}']['yn_help'] == want, f'thumbs help in mission {day}')
        if day == 40: check('F2' not in fmts, 'listening game in mission 40')
        page.evaluate("() => document.querySelector('[data-home]')?.click()"); time.sleep(0.4)
    b.close()
report['errors'] = errors
print(json.dumps(report, ensure_ascii=False))
if fails or errors:
    print('FAIL:', fails, errors); sys.exit(1)
print('OK')
