"""Browser checks of the extras: home straight after setup with the four revision workshops, each workshop played to the end, the wheel lands on the drawn prize,
the bedroom shows the chests, the welcome plays once. Uses the ?debug hook.
python3 tools/parcours/smoke-extra.py --url http://localhost:8090/parcours.html --shots /tmp/shots-extra"""
import argparse, json, os, time
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/parcours.html')
ap.add_argument('--shots', default='/tmp/parcours-extra')
ap.add_argument('--browser-path', default='/usr/bin/google-chrome')
args = ap.parse_args()
os.makedirs(args.shots, exist_ok=True)
report, errors = {}, []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=args.browser_path, args=['--autoplay-policy=no-user-gesture-required'])
    page = b.new_page(viewport={'width': 390, 'height': 844})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(args.url + '?debug', wait_until='networkidle')
    page.evaluate('() => localStorage.clear()')
    page.reload(wait_until='networkidle')
    page.evaluate("() => document.querySelector('#setupStart').click()")
    time.sleep(0.6)
    # no starting game: the home screen comes straight after the setup, with the four workshops visible
    report['home_after_setup'] = page.evaluate("() => document.body.dataset.pscreen")
    report['workshops'] = page.evaluate("() => [...document.querySelectorAll('#homeWorkshops .p-workshop')].map(b => b.dataset.workshop + (b.disabled ? ':locked' : ':open'))")
    page.evaluate("() => { window.__parcours.store.update(p => { for (let d = 1; d <= 20; d++) p.done[d] = { at: Date.now() }; }); document.querySelector('[data-home]').click(); }")
    time.sleep(0.5)
    for w in ['lettres', 'sons', 'mots', 'phrases']:
        page.evaluate(f"() => document.querySelector('[data-workshop={w}]').click()")
        n = 0
        for _ in range(200):
            if page.evaluate("() => document.body.dataset.pscreen") == 'screenEnd':
                break
            r = page.evaluate("() => { const r = window.__parcours.run; return !!(r && !r.locked && !document.querySelector('.p-stopcard') && document.querySelector('#pStim').children.length) }")
            if r:
                page.evaluate("() => window.__parcours.correct()"); n += 1
            time.sleep(0.25)
        report['workshop_' + w] = f"{n} items, end={page.evaluate('() => document.body.dataset.pscreen')}"
        page.screenshot(path=f'{args.shots}/x0-workshop-{w}.png')
        page.evaluate("() => document.querySelector('[data-home]').click()"); time.sleep(0.4)
    # wheel
    page.evaluate("() => window.__parcours.end()")
    time.sleep(0.5)
    page.evaluate("() => document.querySelector('#endSpin').click()")
    time.sleep(1.2)
    page.screenshot(path=f'{args.shots}/x2-wheel-spinning.png')
    time.sleep(2.8)
    page.screenshot(path=f'{args.shots}/x3-wheel-prize.png')
    report['prize'] = page.evaluate("() => document.querySelector('#endWheel .prize').textContent")
    report['rewards'] = page.evaluate("() => JSON.parse(localStorage.getItem('licorne.rewards.v1'))")
    page.evaluate("() => window.__parcours.room()")
    time.sleep(1.4)
    page.screenshot(path=f'{args.shots}/x4-room.png', full_page=True)
    report['room_on'] = page.evaluate("() => document.querySelectorAll('#roomPlush .plush.on').length")
    page.evaluate("() => document.querySelector('[data-home]').click()")
    time.sleep(0.4)
    page.screenshot(path=f'{args.shots}/x5-home.png')
    report['errors'] = errors
    print(json.dumps(report, ensure_ascii=False))
    b.close()
raise SystemExit(1 if report.get('errors') else 0)
