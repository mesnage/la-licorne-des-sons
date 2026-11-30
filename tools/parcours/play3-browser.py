"""Fast « play 3 missions » suite (one per commit): plays missions as the child with the real recordings and measures
the dead time the plan limits (round 2, L2). Each run starts from a fresh profile.

  first       seconds from the tap on « L'aventure » to the first item on screen (≤ 6 s, mission 1 included);
              first_tap: to the first enabled answer control (an explanation's button waits for its talk)
  between     seconds from the answer that ends a stop to the next stop's first item (≤ 3 s after the praise)
  retry       after a first mistake, seconds until a tap on another answer is accepted (≤ 3 s)
  end         seconds from the last answer to the end screen (≤ 4 s)
  mount       longest task while the world mounts (reported; --cpu 4 for an old tablet)
The child answers right as soon as the voice stops (+ --think seconds), with one mistake on the fourth scored item.

python3 tools/parcours/play3-browser.py --url http://localhost:8792/parcours.html [--days 1,30,70] [--cpu 4] [--json out]
"""
import argparse, json, sys, time
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/parcours.html')
ap.add_argument('--browser-path', default='/usr/bin/google-chrome')
ap.add_argument('--days', default='1,30,70')
ap.add_argument('--cpu', type=float, default=1)
ap.add_argument('--think', type=float, default=0.3)
ap.add_argument('--size', default='390x844')
ap.add_argument('--json', default='')
ap.add_argument('--report-only', action='store_true', help='print the numbers, never fail')
args = ap.parse_args()
W, H = (int(x) for x in args.size.split('x'))
LIMITS = {'first': 6.0, 'between': 3.0, 'retry': 3.0, 'end': 4.0}
failures, out = [], {}

CONTROLS = """() => { const r = window.__parcours?.run; if (!r || r.locked || r.walking) return false;
  const ok = b => b && !b.disabled && b.getClientRects().length;
  return [...document.querySelectorAll('#pChoices button, [data-road-door], #pActions button, .p-pool button, .p-tile')].some(ok); }"""
ITEM = "() => { const r = window.__parcours?.run; return !!(r && !r.walking && r.handlers && r.shownAt && document.querySelector('#pStim, #pChoices, #pActions') && (document.querySelector('#pStim').children.length || document.querySelector('#pActions').children.length || document.querySelector('#pChoices').children.length)); }"
PROBE = """() => { window.__lt = []; window.__frames = [];
  try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push([e.startTime, e.duration]))).observe({type: 'longtask', buffered: true}); } catch (e) {}
  let last = performance.now(); const f = t => { window.__frames.push(t - last); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); }"""


def p95(xs):
    xs = sorted(xs)
    return round(xs[int(len(xs) * .95)] if xs else 0, 1)


def wait_until(page, js, limit, step=0.05):
    t0 = time.time()
    while time.time() - t0 < limit:
        if page.evaluate(js):
            return time.time() - t0
        time.sleep(step)
    return None


def play(browser, day):
    ctx = browser.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=W < 700)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    if args.cpu > 1:
        ctx.new_cdp_session(page).send('Emulation.setCPUThrottlingRate', {'rate': args.cpu})
    page.goto(args.url + '?debug', wait_until='networkidle')
    page.wait_for_selector('#screenSetup:not([hidden])', timeout=15000)
    page.click('#setupStart')
    page.wait_for_selector('#screenHome:not([hidden])')
    page.evaluate(f"""() => window.__parcours.store.update(p => {{ for (let d = 1; d < {day}; d++) p.done[d] = {{at: Date.now(), placed: true}};
      p.current = null; p.demoDone = true; p.helpHinted = true; p.settings.limit = 999; }})""")
    page.evaluate("() => document.querySelector('[data-home]').click()")
    time.sleep(0.5)
    page.evaluate(PROBE)
    t_click = page.evaluate("() => performance.now()")
    t0 = time.time()
    page.evaluate("() => document.querySelector('#btnContinue').click()")
    first = wait_until(page, ITEM, 30)
    first_tap = wait_until(page, CONTROLS, 30)
    r = {'day': day, 'first': round(first, 2) if first is not None else None, 'first_tap': round(first + first_tap, 2) if first_tap is not None and first is not None else None, 'between': [], 'retry': None, 'steps': 0}
    mount_tasks = page.evaluate(f"() => window.__lt.filter(([s]) => s >= {t_click} && s < {t_click} + 15000).map(([s, d]) => d)")
    r['mount_longest_ms'] = round(max(mount_tasks or [0]))
    frames0 = page.evaluate("() => window.__frames.length")
    scored, mistake_done, guard = 0, False, 0
    while page.evaluate("() => !!(window.__parcours.run && window.__parcours.step())") and guard < 90:
        guard += 1
        if not wait_until(page, CONTROLS, 40):
            failures.append(f'mission {day}: no control at step {r["steps"]}')
            break
        wait_until(page, "() => !window.__parcours.talking", 15)
        time.sleep(args.think)
        step = page.evaluate("() => { const s = window.__parcours.step(); return {stop: s.stop, scored: !!s.scored, options: !!(s.options && s.answer !== undefined), fmt: s.fmt}; }")
        if step['scored']:
            scored += 1
        if step['scored'] and step['options'] and scored == 4 and not mistake_done:
            mistake_done = True
            page.evaluate("() => window.__parcours.wrong()")
            t = time.time()
            # another option is accepted again: the run is unlocked and the cool-down is over
            took = wait_until(page, "() => { const r = window.__parcours.run; return r && !r.locked && !window.__parcours.talking; }", 20, 0.02)
            r['retry'] = round(took, 2) if took is not None else None
        before = page.evaluate("() => window.__parcours.run.index")
        shown = page.evaluate("() => window.__parcours.run.shownAt")
        stop_before = step['stop']
        page.evaluate("() => window.__parcours.correct()")
        r['steps'] += 1
        t_ans = time.time()
        moved = wait_until(page, f"() => !window.__parcours.run || window.__parcours.run.index !== {before}", 20)
        if moved is None:
            page.evaluate("() => window.__parcours.correct()")
            continue
        if not page.evaluate("() => !!(window.__parcours.run && window.__parcours.step())"):
            break
        nxt = page.evaluate("() => window.__parcours.step().stop")
        if nxt != stop_before:
            # from the end of the praise (the run unlocks and walks) to the next stop's first item
            wait_until(page, "() => !window.__parcours.run || window.__parcours.run.walking || window.__parcours.run.index !== %d" % before, 10, 0.02)
            t_walk = time.time()
            took = wait_until(page, "() => (%s)() && window.__parcours.run.shownAt !== %d" % (ITEM, shown), 30, 0.02)
            if took is not None:
                r['between'].append(round(time.time() - t_walk, 2))
    t_last = time.time()
    end = wait_until(page, "() => !document.querySelector('#screenEnd').hidden", 30)
    r['end'] = round(time.time() - t_last, 2) if end is not None else None
    r['minutes'] = round((time.time() - t0) / 60, 2)
    frames = page.evaluate(f"() => window.__frames.slice({frames0})")
    r['frame_p95_ms'] = p95(frames)
    r['errors'] = errors[:3]
    ctx.close()
    return r


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=args.browser_path, args=['--autoplay-policy=no-user-gesture-required'])
    for day in [int(x) for x in args.days.split(',')]:
        r = play(b, day)
        out[day] = r
        print(json.dumps(r))
        if r['errors']:
            failures.append(f'mission {day}: page errors {r["errors"]}')
        if r['first'] is None or r['first'] > LIMITS['first']:
            failures.append(f'mission {day}: first tap after {r["first"]} s')
        if any(x > LIMITS['between'] for x in r['between']):
            failures.append(f'mission {day}: between stops {r["between"]}')
        if r['retry'] is not None and r['retry'] > LIMITS['retry']:
            failures.append(f'mission {day}: retry after {r["retry"]} s')
        if r['end'] is None or r['end'] > LIMITS['end']:
            failures.append(f'mission {day}: end screen after {r["end"]} s')
    b.close()
if args.json:
    with open(args.json, 'w') as f:
        json.dump(out, f, indent=1)
print('\n'.join(failures) or 'PLAY3 OK')
sys.exit(1 if failures and not args.report_only else 0)
