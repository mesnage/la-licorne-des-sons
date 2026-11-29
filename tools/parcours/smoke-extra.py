"""Browser checks for v3 extras: placement stops early and places correctly, the wheel lands on the drawn prize,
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
    page.evaluate("() => { document.querySelector('#setupPlacement').checked = true; document.querySelector('#setupStart').click(); }")
    page.wait_for_selector('#screenMission:not([hidden])')
    time.sleep(1.5)
    # block 0 right, then a wrong first answer in block 1: placement must stop after block 1 and start at mission 8
    n = 0
    while page.evaluate("() => !!(window.__parcours.run && window.__parcours.step())") and n < 30:
        blk = page.evaluate("() => window.__parcours.step().block")
        before = page.evaluate("() => window.__parcours.run.index")
        if blk == 1 and not report.get('missed'):
            page.evaluate("() => window.__parcours.wrong()"); report['missed'] = True; time.sleep(1.2)
        page.evaluate("() => window.__parcours.correct()")
        for _ in range(60):
            time.sleep(0.15)
            if page.evaluate("() => !window.__parcours.run || window.__parcours.run.index !== %d" % before):
                break
            page.evaluate("() => window.__parcours.correct()")
        n += 1
    page.wait_for_selector('#screenEnd:not([hidden])', timeout=15000)
    report['placement_items_shown'] = n
    report['placement_start'] = page.evaluate("() => window.__parcours.store.profile.placement.start")
    page.evaluate("() => document.querySelector('#endNext').click()")
    time.sleep(0.5)
    report['welcomed_after_placement'] = page.evaluate("() => !!window.__parcours.store.profile.welcomed")
    page.screenshot(path=f'{args.shots}/x1-placement-end.png')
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
