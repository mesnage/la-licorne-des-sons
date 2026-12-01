#!/usr/bin/env python3
"""The path around the missions (UX r1 plan, round r2), at 1024×768, 390×844 and 844×390:
home « Joue avec Paillette » → today's world (winding path, Paillette on her stone, ▶) → « Les 7 mondes » → back to
the path → the mission → its ending → the path again, where Paillette walks to her new stone; the adults' test mode
plays in its own progress (the child's is never touched) with every stone open; no page error, nothing wider than
the screen. MP3s are answered with a silent clip (the flow, not the recordings, is tested here).

python3 tools/parcours/path-browser.py --url http://localhost:8080/parcours.html [--browser-path CHROME]
"""
import argparse, base64, json, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/parcours.html')
ap.add_argument('--browser-path', default=None)
args = ap.parse_args()
# 0.3 s of silence (the clip of the round-1 captures), so every clip « plays » without the « pas de son » screen
SILENT = base64.b64decode('SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAADgAAAiIAYWFhYWFhYW1tbW1tbW15eXl5eXl5hoaGhoaGhpKSkpKSkpKenp6enp6eqqqqqqqqqra2tra2tra2w8PDw8PDw8/Pz8/Pz8/b29vb29vb5+fn5+fn5/Pz8/Pz8/P/////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQDaQAAAAAAAAIiRvRARQAAAAAAAAAAAAAAAAD/8xDEAAAAA0gAAAAATEFNRTMuMTAwVVVVVf/zEMQNAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxBoAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEJwAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMQ0AAADSAAAAABVVVVVVVVVVVVVVVVV//MQxEEAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDETgAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMRbAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxGgAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEdQAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSCAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxI8AAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDEnAAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMSpAAADSAAAAABVVVVVVVVVVVVVVVVV')
SIZES = {'tablet': dict(viewport={'width': 1024, 'height': 768}), 'phone': dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True),
         'sideways': dict(viewport={'width': 844, 'height': 390}, is_mobile=True, has_touch=True)}
results, failures, errors = {}, [], []
def check(name, ok, detail=''):
    results[name] = 'ok' if ok else 'FAIL ' + detail
    if not ok: failures.append(f'{name}: {detail}')
    print(('ok   ' if ok else 'FAIL ') + name + ('' if ok else '  ' + detail), flush=True)
P = 'window.__parcours'
IN_VIEW = """sel => { const n = document.querySelector(sel); if (!n) return false; const r = n.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; }"""
WIDE = "() => document.scrollingElement.scrollWidth <= innerWidth + 1"
DONE = "p => { for (let d = 1; d < %d; d++) p.done[d] = p.done[d] || { at: Date.now() - 864e5 * (40 - d), firstOk: 4, scored: 5 }; p.welcomed = true; p.demoDone = true; p.helpHinted = true; p.current = null; }"

def context(b, size):
    ctx = b.new_context(device_scale_factor=1, **SIZES[size])
    ctx.route('**/*.mp3', lambda r: r.fulfill(status=200, body=SILENT, headers={'Content-Type': 'audio/mpeg'}))
    return ctx

def page(ctx, query):
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(f'{args.url}?{query}', wait_until='networkidle')
    return pg

def play_to_end(pg):
    for _ in range(300):
        st = pg.evaluate(f"() => ({{ s: document.body.dataset.pscreen, w: {P}.run?.walking, l: {P}.run?.locked, i: {P}.run?.index }})")
        if st['s'] == 'screenEnd': return True
        if st['s'] == 'screenMission' and not st['w'] and not st['l']: pg.evaluate(f"() => {P}.correct()")
        pg.wait_for_timeout(120)
    return False

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=args.browser_path, args=['--autoplay-policy=no-user-gesture-required'])
    for size in SIZES:
        ctx = context(b, size)
        pg = page(ctx, 'debug&voiced&fast')
        pg.wait_for_selector('#screenSetup:not([hidden])')
        check(f'{size}.setup_start_in_view', pg.evaluate(IN_VIEW, '#setupStart'))
        pg.click('#setupStart'); pg.wait_for_selector('#screenHome:not([hidden])')
        pg.evaluate(f"() => {P}.store.update({DONE % 18})"); pg.evaluate("() => document.querySelector('[data-home]').click()"); pg.wait_for_timeout(300)
        check(f'{size}.home_adventure_in_view', pg.evaluate(IN_VIEW, '#btnAdventure'))
        check(f'{size}.home_no_sideways_scroll', pg.evaluate(WIDE))
        tiles = pg.evaluate("() => [...document.querySelectorAll('#homeWorkshops .p-workshop')].map(t => Math.round(t.getBoundingClientRect().top))")
        check(f'{size}.home_four_workshops', len(tiles) == 4, json.dumps(tiles))
        check(f'{size}.home_world_named_for_adult', pg.inner_text('#homeWorld') == 'Monde 2 · La Forêt', pg.inner_text('#homeWorld'))
        pg.click('#btnAdventure'); pg.wait_for_selector('#screenMap:not([hidden])'); pg.wait_for_timeout(400)
        m = pg.evaluate("""() => ({ title: document.querySelector('#mapTitle').textContent, stones: document.querySelectorAll('.pm-stone').length,
          here: document.querySelector('.pm-traveler')?.closest('.pm-row')?.dataset.day, letters: [...document.querySelectorAll('.pm-stone.done .pm-letter')].map(x => x.textContent) })""")
        check(f'{size}.map_today_world', m['title'] == 'La Forêt' and m['stones'] == 14 and m['here'] == '18' and m['letters'][:2] == ['s', 'f'], json.dumps(m))
        check(f'{size}.map_play_in_view', pg.evaluate(IN_VIEW, '#btnContinue'))
        check(f'{size}.map_traveler_in_view', pg.evaluate(IN_VIEW, '.pm-traveler'))
        check(f'{size}.map_no_sideways_scroll', pg.evaluate(WIDE))
        pg.evaluate("() => document.querySelector('.pm-stone[data-day=\"22\"]').click()"); pg.wait_for_timeout(100)
        check(f'{size}.map_future_stone_only_shakes', pg.evaluate("() => document.querySelector('.pm-stone[data-day=\"22\"]').classList.contains('pm-nope') && document.body.dataset.pscreen === 'screenMap' && !window.__parcours.run"))
        pg.evaluate("() => document.querySelector('.pm-stone[data-day=\"16\"]').click()"); pg.wait_for_timeout(200)
        check(f'{size}.map_done_stone_offers_replay', pg.evaluate("() => !!document.querySelector('.pm-row[data-day=\"16\"] .pm-play.again')"))
        pg.click('#btnWorlds'); pg.wait_for_selector('#screenWorlds:not([hidden])')
        w = pg.evaluate("() => [...document.querySelectorAll('.pm-world')].map(c => c.className.replace('pm-world ', ''))")
        check(f'{size}.worlds_seven_cards', len(w) == 7 and w[0].startswith('done') and w[1].startswith('current') and all('locked' in x for x in w[2:]), json.dumps(w))
        check(f'{size}.worlds_no_sideways_scroll', pg.evaluate(WIDE))
        pg.click('.pm-world[data-world="1"]'); pg.wait_for_selector('#screenMap:not([hidden])')
        check(f'{size}.world1_all_done', pg.evaluate("() => document.querySelectorAll('.pm-stone.done').length === 14 && !!document.querySelector('.pm-nextworld')"))
        pg.click('.pm-nextworld'); pg.wait_for_timeout(300)
        check(f'{size}.next_world_button', pg.text_content('#mapTitle') == 'La Forêt')
        # play today's mission from its stone's ▶, then back on the path: Paillette walks to stone 19
        pg.click('#btnContinue'); pg.wait_for_selector('#screenMission:not([hidden])')
        hud = pg.evaluate("() => ({ groups: document.querySelectorAll('#mStops .stop').length, gems: document.querySelectorAll('#mStops .gem').length, emoji: /[\\u2600-\\u27bf\\u{1F300}-\\u{1FAFF}]/u.test(document.querySelector('.p-mission-head').textContent + document.querySelector('#adventureHud').textContent) })")
        check(f'{size}.hud_crystal_groups_no_emoji', hud['groups'] >= 4 and hud['gems'] >= 8 and not hud['emoji'], json.dumps(hud))
        check(f'{size}.mission_reaches_end', play_to_end(pg))
        pg.wait_for_timeout(400)
        e = pg.evaluate("() => ({ title: document.querySelector('#endTitle').textContent, today: document.querySelector('#endStrip .end-today .pm-letter')?.textContent, next: document.querySelector('#endNext').getAttribute('aria-label') })")
        check(f'{size}.end_lights_todays_stone', e['title'] == 'Bravo !' and e['today'] == 'n', json.dumps(e, ensure_ascii=False))
        check(f'{size}.end_buttons_in_view', pg.evaluate(IN_VIEW, '#endNext'))
        pg.click('#endNext'); pg.wait_for_selector('#screenMap:not([hidden])'); pg.wait_for_timeout(500)
        hop = pg.evaluate("() => ({ here: document.querySelector('.pm-traveler').closest('.pm-row').dataset.day, anim: document.querySelector('.pm-traveler').getAnimations().length, lit: document.querySelector('.pm-stone[data-day=\"18\"] .pm-letter')?.textContent })")
        check(f'{size}.path_after_mission_paillette_walks', hop['here'] == '19' and hop['anim'] >= 1 and hop['lit'] == 'n', json.dumps(hop))
        check(f'{size}.path_tired_moon', pg.evaluate("() => document.querySelector('#btnContinue').disabled && document.querySelector('.pm-traveler').classList.contains('p-asleep')"))
        child = pg.evaluate("() => localStorage.getItem('licorne.parcours.v3')")
        pg.close()
        # adults' tests: their own progress, a badge, every stone open; the child's progress is untouched
        pg = page(ctx, 'tout&debug&fast')
        if pg.is_visible('#setupStart'): pg.click('#setupStart')
        pg.wait_for_selector('#screenHome:not([hidden])')
        check(f'{size}.test_badge', pg.is_visible('#testBadge'))
        check(f'{size}.test_starts_fresh', pg.evaluate(f"() => Object.keys({P}.store.profile.done).length === 0"))
        pg.click('#btnAdventure'); pg.wait_for_selector('#screenMap:not([hidden])')
        pg.evaluate("() => document.querySelector('.pm-stone[data-day=\"9\"]').click()"); pg.wait_for_timeout(200)
        check(f'{size}.test_future_stone_opens', pg.evaluate("() => !!document.querySelector('.pm-row[data-day=\"9\"] .pm-play')"))
        pg.evaluate("() => document.querySelector('.pm-row[data-day=\"9\"] .pm-play').click()"); pg.wait_for_selector('#screenMission:not([hidden])')
        play_to_end(pg)
        after = pg.evaluate("() => ({ child: localStorage.getItem('licorne.parcours.v3'), test: JSON.parse(localStorage.getItem('licorne.parcours.v3.test') || 'null')?.profiles?.[0]?.done })")
        check(f'{size}.test_never_touches_child', after['child'] == child and after['test'] and '9' in after['test'], json.dumps(after['test'])[:120])
        pg.close(); ctx.close()
    check('no_page_errors', not errors, json.dumps(errors[:3]))
    b.close()
print(json.dumps({'failures': failures}, ensure_ascii=False))
sys.exit(1 if failures else 0)
