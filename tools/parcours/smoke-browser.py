"""Browser smoke test of parcours.html: first run, one mission end to end, resume after reload, parent area.
Plays as the child with the debug-only voice fixture (?debug&voiced: planned clips count as recorded and are silent).
python3 tools/parcours/smoke-browser.py --url http://localhost:8090/parcours.html --shots /tmp/shots [--days 1,12,45]
"""
import argparse, os, sys, time, json
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/parcours.html')
ap.add_argument('--shots', default='/tmp/shots')
ap.add_argument('--days', default='1')
ap.add_argument('--browser-path', default=None)
args = ap.parse_args()
os.makedirs(args.shots, exist_ok=True)
errors = []
failures = []

def shot(page, name):
    page.screenshot(path=os.path.join(args.shots, name + '.png'))

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=args.browser_path or '/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e) + ' @ ' + (e.stack or '').split('\n')[1].strip() if getattr(e, 'stack', None) else 'pageerror: ' + str(e)))
    page.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' else None)
    page.goto(args.url + '?debug&voiced', wait_until='networkidle')
    page.wait_for_selector('#screenSetup:not([hidden])', timeout=8000)
    shot(page, '01-setup')
    page.click('#setupStart')
    page.wait_for_selector('#screenHome:not([hidden])')
    time.sleep(0.5)
    shot(page, '02-home')
    report = {}
    for day in [int(x) for x in args.days.split(',')]:
        page.evaluate(f"""() => {{ const s = window.__parcours.store; s.update(p => {{ for (let d = 1; d < {day}; d++) p.done[d] = {{at: Date.now(), placed: true}}; p.current = null; p.settings.limit = 999; }}); }}""")
        page.evaluate("() => document.querySelector('[data-home]').click()")
        page.evaluate("() => document.querySelector('#btnContinue').click()")
        page.wait_for_selector('#screenMission:not([hidden])')
        time.sleep(2.5)
        seen = {}
        n = 0
        while page.evaluate("() => !!(window.__parcours.run && window.__parcours.step())") and n < 80:
            fmt = page.evaluate("() => window.__parcours.step().fmt")
            if page.evaluate("() => !!window.__parcours.run?.walking"):
                if 'stopcard' not in report:
                    report['stopcard'] = True
                    time.sleep(0.4)
                    shot(page, f'd{day:03d}-{n:02d}-stopcard')
                for _ in range(60):
                    time.sleep(0.15)
                    if not page.evaluate("() => !!window.__parcours.run?.walking"):
                        break
            if fmt not in seen:
                seen[fmt] = True
                time.sleep(0.6)
                shot(page, f'd{day:03d}-{n:02d}-{fmt}')
            if n == 3:  # one deliberate mistake
                page.evaluate("() => window.__parcours.wrong()")
                time.sleep(0.3)
            before = page.evaluate("() => window.__parcours.run.index")
            page.evaluate("() => window.__parcours.correct()")
            for _ in range(60):
                time.sleep(0.15)
                if page.evaluate("() => !window.__parcours.run || window.__parcours.run.index !== %d" % before):
                    break
                page.evaluate("() => window.__parcours.correct()")
            if n == 6 and day == int(args.days.split(',')[0]):  # resume after reload
                idx = page.evaluate("() => window.__parcours.run.index")
                page.reload(wait_until='networkidle')
                page.wait_for_selector('#screenHome:not([hidden])')
                page.evaluate("() => document.querySelector('#btnContinue').click()")
                page.wait_for_selector('#screenMission:not([hidden])')
                time.sleep(1.5)
                idx2 = page.evaluate("() => window.__parcours.run.index")
                report['resume'] = [idx, idx2]
                if idx != idx2:
                    failures.append(f'resume after reload: index {idx} -> {idx2}')
            n += 1
        page.wait_for_selector('#screenEnd:not([hidden])', timeout=15000)
        time.sleep(0.8)
        shot(page, f'd{day:03d}-zz-end')
        end = page.evaluate("""() => ({ title: document.querySelector('#endTitle').textContent, sticker: !document.querySelector('#endStrip').hidden,
          gems: window.__parcours.store.profile.done[%d]?.scored ?? null, text: [...document.querySelectorAll('#screenEnd p, #screenEnd small, #screenEnd details')].filter(x => x.getClientRects().length && x.textContent.trim()).length, buttons: [...document.querySelectorAll('#screenEnd button:not(#endRevise)')].filter(x => x.getClientRects().length).length, revise: !document.querySelector('#endRevise').hidden,
          done: window.__parcours.store.profile.done[%d], current: window.__parcours.store.profile.current, next: window.__parcours.store.nextDay() })""" % (day, day))
        # revisions (2 Dec): the big green « Révision » button is offered next to the way on (not counted in the three)
        report[day] = {'steps': n, 'formats': list(seen), 'end': {k: end[k] for k in ('title', 'gems', 'next')}}
        if not (end['title'] == 'Bravo !' and end['sticker'] and end['gems'] is not None and end['gems'] >= 1 and end['text'] == 0 and end['buttons'] <= 3 and end['revise'] and end['done'] and end['done'].get('scored', 0) >= 1
                and end['current'] is None and end['next'] == day + 1):
            failures.append(f'mission {day}: end screen or saved state wrong {json.dumps(end, ensure_ascii=False)[:200]}')
    page.evaluate("() => document.querySelector('[data-home]').click()")
    page.click('#btnParent')
    page.wait_for_selector('#gateDialog[open]')
    num = page.evaluate("""async () => { const m = await import('./js/parcours/insights.js'); const t = document.querySelector('.gate-q').textContent;
      for (let n = 100; n < 1000; n++) if (t.includes('«\\u00a0' + m.frenchNumber(n) + '\\u00a0»')) return String(n); return null; }""")
    for dgt in num:
        page.click(f".gate-key:text-is('{dgt}')")
    page.wait_for_selector('#screenParent:not([hidden])')
    shot(page, 'p1-week')
    week = page.evaluate("() => document.querySelector('#parentBody').innerText")
    page.click('[data-ptab=settings]'); shot(page, 'p3-settings')
    # the week shows the missions just played, and one action
    if 'À faire cette semaine' not in week or 'mission' not in week:
        failures.append('parents\' week view incomplete: ' + week[:120])
    report['errors'] = errors
    report['failures'] = failures
    print(json.dumps(report, ensure_ascii=False))
    b.close()
# page errors and wrong outcomes fail the run
sys.exit(1 if failures or any(e.startswith('pageerror') for e in errors) else 0)
