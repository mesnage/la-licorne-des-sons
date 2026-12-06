#!/usr/bin/env python3
"""The path around the missions (UX r1 plan, round r2), at 1024×768, 390×844 and 844×390:
home « Joue avec Paillette » → today's world (winding path, Paillette on her stone, ▶) → « Les 7 mondes » → back to
the path → the mission → its ending → the path again, where Paillette walks to her new stone; the adults' test mode
plays in its own progress (the child's is never touched) with every stone open; no page error, nothing wider than
the screen. MP3s are answered with a silent clip (the flow, not the recordings, is tested here).
UX r3 plan (round r4): sticky compact map header, no veil, today's gold-pink stone, chest markers, Parents in the
corner, drawn animal, locked workshops that shake, « Continuer mon aventure » = the path, two world cards in view,
the hook's lone gold ▶, doors on sideways phones, the phone HUD gauges, the bulb never over Paillette, the sound doors
heard one after the other, the ending without scrolling, the wheel dialog, the end-of-world ceremony, the parents'
test-mode button reloading into the isolated profile and the test-mode journal.
UX r5 plan (round r6): the map header seen open first then rolled to today's stone, the opaque band above the compact
header and its small Lumis, « Les mondes » icon-only sideways, zZ never over a stone, the loading poster (painting,
painted Paillette, title) instead of the previous world, rebus cards at the top on phones, drawn claps, the 560 px
sideways HUD, the wheel first (96 px gold) then ▶, the full-screen opaque wheel with drawn prizes, the drawn chest with
its plush and costume at full opacity, plushes beside their chest stones, the bedroom without text, the end-of-world
celebration (book in rays, next world grown, Paillette awake), the world released for the books, the test badge bottom
left, the stones row on the phone's gold tile, the parents' stone titles and the sentence about the old curriculum.
Revisions (2 Dec): a mission's ending offers its two revisions (big green button, « plus tard »); each one plays on the
mission's stage with 15-20 questions in three crystal groups (two breaks); after the second the stone turns green on the ending and on the path, and the chest of
five missions opens only once all five are green (closed with its green leaves until then); an older save keeps its
missions done (yellow) and its chests; the parents' legend « jaune / vert ».

python3 tools/parcours/path-browser.py --url http://localhost:8080/index.html [--browser-path CHROME]
"""
import argparse, base64, json, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/index.html')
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

# what each step of a mission looks like (UX r3 plan): where the answers are, the lone ▶, the bulb against Paillette
LOOK = """() => { const P = window.__parcours, s = P.step(); if (!s) return null;
  const r = n => { const b = n && n.getBoundingClientRect(); return b && b.width ? { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height } : null; };
  const frames = [...document.querySelectorAll('#pWorld iframe')], scene = frames.length ? frames[frames.length - 1].contentWindow?.meadowScene : null;
  const pt = scene?.pokeTargets?.()?.paillette, help = document.querySelector('#btnHelp');
  const hb = pt && pt.width ? { l: pt.x, r: pt.x + pt.width, t: pt.y, b: pt.y + pt.height } : null;
  const bb = help && !help.hidden ? r(help) : null;
  return { fmt: s.fmt, ready: P.worldReady, doors: document.querySelectorAll('[data-road-door]').length, solo: document.body.classList.contains('p-panel-solo'),
    arrow: r(document.querySelector('#pActions .p-arrow')), helpOverHero: !!(hb && bb && bb.l < hb.r && bb.r > hb.l && bb.t < hb.b && bb.b > hb.t),
    heard: document.querySelectorAll('.p-voice.heard').length, voices: document.querySelectorAll('.p-voice').length }; }"""
def play_to_end(pg, looks=None):
    last = None
    for _ in range(300):
        st = pg.evaluate(f"() => ({{ s: document.body.dataset.pscreen, w: {P}.run?.walking, l: {P}.run?.locked, i: {P}.run?.index }})")
        if st['s'] == 'screenEnd': return True
        if st['s'] == 'screenMission' and not st['w'] and not st['l']:
            if looks is not None and st['i'] != last:
                pg.wait_for_timeout(250); last = st['i']; looks.append(pg.evaluate(LOOK))
            # « Avec un grand » (owner, 6 Dec): the mission's last step is the grown-up's card: a real tap on « C'est fait »
            if pg.evaluate(f"() => {P}.step()?.fmt") == 'GRAND' and pg.locator('.p-grand-done').count():
                GRAND_SEEN.append(pg.evaluate("() => ({ words: document.querySelectorAll('.p-grand-word').length, panel: getComputedStyle(document.querySelector('#pPanel')).display, wide: document.scrollingElement.scrollWidth <= innerWidth + 1 })"))
                pg.locator('.p-grand-done').click(); pg.wait_for_timeout(300); continue
            pg.evaluate(f"() => {P}.correct()")
        pg.wait_for_timeout(120)
    return False
GRAND_SEEN = []

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=args.browser_path, args=['--autoplay-policy=no-user-gesture-required'])
    for size in SIZES:
        ctx = context(b, size)
        pg = page(ctx, 'debug&voiced&fast&mondes')
        pg.wait_for_selector('#screenSetup:not([hidden])')
        check(f'{size}.setup_start_in_view', pg.evaluate(IN_VIEW, '#setupStart'))
        pg.click('#setupStart'); pg.wait_for_selector('#screenHome:not([hidden])')
        lk = pg.evaluate("""() => { const t = document.querySelector('.p-workshop[aria-disabled=true]'); if (!t) return null; t.click();
          const lock = t.querySelector('.p-workshop-lock').getBoundingClientRect(), title = t.querySelector('b').getBoundingClientRect();
          return { shake: t.classList.contains('pm-nope'), screen: document.body.dataset.pscreen, run: !!window.__parcours.run, opacity: getComputedStyle(t).opacity,
            lock: Math.round(lock.width), clear: lock.bottom <= title.top || lock.left >= title.right }; }""")
        check(f'{size}.home_locked_workshop_shakes', bool(lk) and lk['shake'] and lk['screen'] == 'screenHome' and not lk['run'] and lk['opacity'] == '0.6' and lk['lock'] <= 30 and lk['clear'], json.dumps(lk))
        pr = pg.evaluate("() => { const r = document.querySelector('#btnParent').getBoundingClientRect(); return { right: innerWidth - r.right, top: r.top }; }")
        check(f'{size}.home_parents_top_right', pr['right'] <= 24 and pr['top'] <= 16, json.dumps(pr))
        check(f'{size}.home_animal_drawn', pg.evaluate("() => !!document.querySelector('#homeAvatar svg') && !/[\\u{1F300}-\\u{1FAFF}]/u.test(document.querySelector('#homeAvatar').textContent)"))
        pg.evaluate(f"() => {P}.store.update({DONE % 18})"); pg.evaluate("() => document.querySelector('[data-home]').click()"); pg.wait_for_timeout(300)
        check(f'{size}.home_adventure_in_view', pg.evaluate(IN_VIEW, '#btnAdventure'))
        check(f'{size}.home_no_sideways_scroll', pg.evaluate(WIDE))
        tiles = pg.evaluate("() => [...document.querySelectorAll('#homeWorkshops .p-workshop')].map(t => Math.round(t.getBoundingClientRect().top))")
        check(f'{size}.home_four_workshops', len(tiles) == 4, json.dumps(tiles))
        check(f'{size}.home_world_named_for_adult', pg.inner_text('#homeWorld') == 'Monde 2 · La Forêt', pg.inner_text('#homeWorld'))
        check(f'{size}.home_tile_keeps_its_stones', pg.evaluate("() => { const m = document.querySelector('#homeStones .pm-mini'); return !!m && getComputedStyle(m).display !== 'none' && m.getBoundingClientRect().width > 60 && m.children.length === 14; }"))
        check(f'{size}.home_no_scroll', pg.evaluate("() => document.scrollingElement.scrollHeight <= innerHeight + 1") or size == 'phone')
        pg.click('#btnAdventure'); pg.wait_for_selector('#screenMap:not([hidden])'); pg.wait_for_timeout(400)
        m = pg.evaluate("""() => ({ title: document.querySelector('#mapTitle').textContent, stones: document.querySelectorAll('.pm-stone').length,
          here: document.querySelector('.pm-traveler')?.closest('.pm-row')?.dataset.day, letters: [...document.querySelectorAll('.pm-stone.done .pm-letter')].map(x => x.textContent) })""")
        check(f'{size}.map_today_world', m['title'] == 'La Forêt' and m['stones'] == 14 and m['here'] == '18' and m['letters'][:2] == ['s', 'f'], json.dumps(m))
        check(f'{size}.map_play_in_view', pg.evaluate(IN_VIEW, '#btnContinue'))
        check(f'{size}.map_traveler_in_view', pg.evaluate(IN_VIEW, '.pm-traveler'))
        check(f'{size}.map_no_sideways_scroll', pg.evaluate(WIDE))
        pg.evaluate("() => window.scrollBy(0, 300)"); pg.wait_for_timeout(300)
        hd = pg.evaluate("""() => { const h = document.querySelector('#screenMap .pm-head').getBoundingClientRect(), b = document.querySelector('#screenMap .pm-head [data-home]').getBoundingClientRect();
          return { top: Math.round(h.top), h: Math.round(h.height), back: Math.round(b.width), worlds: document.querySelector('#btnWorlds').getBoundingClientRect().top >= 0, scrolled: scrollY > 0 }; }""")
        check(f'{size}.map_header_sticky_compact', hd['scrolled'] and 0 <= hd['top'] <= 12 and hd['h'] <= 64 and hd['back'] >= 44 and hd['worlds'], json.dumps(hd))
        band = pg.evaluate("""() => { const h = document.querySelector('#screenMap .pm-head'), b = getComputedStyle(h, '::before'), r = h.getBoundingClientRect();
          const stars = [...h.querySelectorAll('.pm-lumis i')].filter(i => i.getBoundingClientRect().width >= 12 && i.getBoundingClientRect().bottom <= r.bottom);
          return { band: b.content !== 'none' && b.backgroundImage.includes('gradient'), from: Math.round(r.top + parseFloat(b.top)), left: Math.round(r.left + parseFloat(b.left)), stars: stars.length }; }""")
        check(f'{size}.map_compact_band_and_lumis', band['band'] and band['from'] <= 0 and band['left'] <= 0 and band['stars'] >= 7, json.dumps(band))
        st = pg.evaluate("""() => { const c = document.querySelector('.pm-stone.current'); return { veil: getComputedStyle(document.querySelector('.pm-trail')).backgroundColor,
          gold: getComputedStyle(c).backgroundImage.includes('gradient'), face: c.querySelector('.pm-mystery') ? '?' : c.querySelector('svg') ? 'drawn' : 'other',
          ring: getComputedStyle(c, '::after').borderTopWidth, chests: [...document.querySelectorAll('.pm-stone .pm-chest')].map(x => x.closest('.pm-stone').dataset.day) }; }""")
        check(f'{size}.map_vivid_today_stone_chests', st['veil'] in ('rgba(0, 0, 0, 0)', 'transparent') and st['gold'] and st['face'] == 'drawn' and st['ring'] == '4px' and st['chests'] == ['15', '20', '25'], json.dumps(st))
        pg.evaluate("() => document.querySelector('.pm-stone[data-day=\"22\"]').click()"); pg.wait_for_timeout(100)
        check(f'{size}.map_future_stone_only_shakes', pg.evaluate("() => document.querySelector('.pm-stone[data-day=\"22\"]').classList.contains('pm-nope') && document.body.dataset.pscreen === 'screenMap' && !window.__parcours.run"))
        pg.evaluate("() => document.querySelector('.pm-stone[data-day=\"16\"]').click()"); pg.wait_for_timeout(200)
        check(f'{size}.map_done_stone_offers_replay', pg.evaluate("() => !!document.querySelector('.pm-row[data-day=\"16\"] .pm-play.again')"))
        if size == 'sideways':
            pg.evaluate("() => window.scrollTo(0, 0)"); pg.wait_for_timeout(300)
            wb = pg.evaluate("() => { const r = document.querySelector('#btnWorlds').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), label: getComputedStyle(document.querySelector('#btnWorlds .p-icon-label')).display }; }")
            check(f'{size}.map_worlds_button_icon_only', wb['w'] <= 50 and wb['h'] >= 44 and wb['label'] == 'none', json.dumps(wb))
        pg.click('#btnWorlds'); pg.wait_for_selector('#screenWorlds:not([hidden])')
        w = pg.evaluate("() => [...document.querySelectorAll('.pm-world')].map(c => c.className.replace('pm-world ', ''))")
        check(f'{size}.worlds_seven_cards', len(w) == 7 and w[0].startswith('done') and w[1].startswith('current') and all('locked' in x for x in w[2:]), json.dumps(w))
        check(f'{size}.worlds_no_sideways_scroll', pg.evaluate(WIDE))
        seen = pg.evaluate("() => [...document.querySelectorAll('.pm-world')].filter(c => { const r = c.getBoundingClientRect(); return r.top < innerHeight - 40; }).length")
        check(f'{size}.worlds_two_cards_in_view', seen >= 2, str(seen))
        check(f'{size}.worlds_names_match_paintings', pg.evaluate("() => document.querySelector('.pm-world[data-world=\"5\"] strong').textContent") == 'Le Village de la plage')
        pg.click('#worldsContinue'); pg.wait_for_selector('#screenMap:not([hidden])'); pg.wait_for_timeout(800)
        check(f'{size}.worlds_continue_opens_path', pg.evaluate("() => document.body.dataset.pscreen === 'screenMap' && !window.__parcours.run && document.querySelector('.pm-traveler').closest('.pm-row').dataset.day === '18'"))
        pg.click('#btnWorlds'); pg.wait_for_selector('#screenWorlds:not([hidden])')
        pg.click('.pm-world[data-world="1"]'); pg.wait_for_selector('#screenMap:not([hidden])')
        check(f'{size}.world1_all_done', pg.evaluate("() => document.querySelectorAll('.pm-stone.done').length === 14 && !!document.querySelector('.pm-nextworld')"))
        pg.click('.pm-nextworld'); pg.wait_for_timeout(300)
        check(f'{size}.next_world_button', pg.text_content('#mapTitle') == 'La Forêt')
        # play today's mission from its stone's ▶, then back on the path: Paillette walks to stone 19
        pg.click('#btnContinue'); pg.wait_for_selector('#screenMission:not([hidden])')
        po = pg.evaluate("""() => { const p = document.querySelector('#pPoster'); return { shown: !p.hidden, title: document.querySelector('#posterTitle').textContent,
          forest: getComputedStyle(p).backgroundImage.includes('forest'), art: !!p.querySelector('img[src*="paillette-et-caneton"]'),
          want: window.__parcours.content.missions[17].title }; }""")
        # the title of mission 18 in the active stories (Fables by default since fable 2 is written: « La maison pleine »)
        check(f'{size}.loading_poster_first', po['shown'] and po['title'] == po['want'] and po['title'] in ('Le nid de Nono', 'La maison pleine') and po['forest'] and po['art'], json.dumps(po, ensure_ascii=False))
        pg.wait_for_function(f"() => {P}.sceneHere", timeout=30000); pg.wait_for_timeout(500)
        check(f'{size}.loading_poster_gone_with_the_scene', pg.evaluate("() => document.querySelector('#pPoster').hidden && !document.querySelector('#pWorld iframe').contentDocument.getElementById('load')?.offsetWidth"))
        hud = pg.evaluate("() => ({ groups: document.querySelectorAll('#mStops .stop').length, gems: document.querySelectorAll('#mStops .gem').length, emoji: /[\\u2600-\\u27bf\\u{1F300}-\\u{1FAFF}]/u.test(document.querySelector('.p-mission-head').textContent + document.querySelector('#adventureHud').textContent) })")
        check(f'{size}.hud_crystal_groups_no_emoji', hud['groups'] >= 4 and hud['gems'] >= 8 and not hud['emoji'], json.dumps(hud))
        hudp = pg.evaluate("""() => { const g = [...document.querySelectorAll('#mStops .stop')], cur = g.find(x => x.classList.contains('cur')), other = g.find(x => !x.classList.contains('cur'));
          const vis = n => n && getComputedStyle(n).display !== 'none'; return { bar: vis(cur.querySelector('.gbar')), gems: vis(cur.querySelector('.gems')),
          other: Math.round(other.querySelector('.stop-ico').getBoundingClientRect().width), gem: Math.round(document.querySelector('#mStops .gem').getBoundingClientRect().width) }; }""")
        if size == 'tablet': check(f'{size}.hud_diamonds_14px', hudp['gems'] and not hudp['bar'] and hudp['gem'] >= 14, json.dumps(hudp))
        else: check(f'{size}.hud_gauges_on_phones', hudp['bar'] and not hudp['gems'] and hudp['other'] >= 28, json.dumps(hudp))
        if size == 'sideways':
            hl = pg.evaluate("() => { const h = document.querySelector('#adventureHud').getBoundingClientRect(), i = document.querySelector('#mStops .stop:not(.cur) .stop-ico').getBoundingClientRect(), g = document.querySelector('#mStops .gbar').getBoundingClientRect(); return { w: Math.round(h.width), ico: Math.round(i.width), gauge: [Math.round(g.width), Math.round(g.height)] }; }")
            check(f'{size}.hud_compact_sideways', hl['w'] <= 560 and hl['ico'] >= 32 and hl['gauge'] == [22, 6], json.dumps(hl))
        looks = []
        GRAND_SEEN.clear()
        check(f'{size}.mission_reaches_end', play_to_end(pg, looks))
        check(f'{size}.mission_ends_with_grownup_card', len(GRAND_SEEN) == 1 and GRAND_SEEN[0]['words'] == 5 and GRAND_SEEN[0]['panel'] == 'none' and GRAND_SEEN[0]['wide']
              and pg.evaluate(f"() => !!{P}.store.profile.grand?.[18]?.done"), json.dumps(GRAND_SEEN))
        looks = [x for x in looks if x]
        hook = next((x for x in looks if x['fmt'] == 'HOOK'), None)
        check(f'{size}.hook_lone_gold_play', bool(hook) and hook['solo'] and hook['arrow'] and hook['arrow']['w'] >= 78, json.dumps(hook))
        door_fmts = [x for x in looks if x['fmt'] in ('F1', 'F5', 'F7', 'F8', 'STORY', 'VOCABR') and x['ready']][1:]   # (the first may come before the scene)
        check(f'{size}.door_formats_on_doors', door_fmts and all(x['doors'] >= 2 for x in door_fmts), json.dumps([(x['fmt'], x['doors']) for x in door_fmts]))
        check(f'{size}.bulb_never_over_paillette', not any(x['helpOverHero'] for x in looks), json.dumps([x['fmt'] for x in looks if x['helpOverHero']]))
        pg.wait_for_timeout(400)
        e = pg.evaluate("() => ({ title: document.querySelector('#endTitle').textContent, today: document.querySelector('#endStrip .end-today .pm-letter')?.textContent, next: document.querySelector('#endNext').getAttribute('aria-label') })")
        check(f'{size}.end_lights_todays_stone', e['title'] == 'Bravo !' and e['today'] == 'n', json.dumps(e, ensure_ascii=False))
        check(f'{size}.end_buttons_in_view', pg.evaluate(IN_VIEW, '#endNext'))
        if size != 'phone':
            check(f'{size}.end_two_columns_no_scroll', pg.evaluate("() => document.scrollingElement.scrollHeight <= innerHeight + 1") and pg.evaluate(IN_VIEW, '#endHouse'))
        pg.click('#endNext'); pg.wait_for_selector('#screenMap:not([hidden])'); pg.wait_for_timeout(500)
        hop = pg.evaluate("() => ({ here: document.querySelector('.pm-traveler').closest('.pm-row').dataset.day, anim: document.querySelector('.pm-traveler').getAnimations().length, lit: document.querySelector('.pm-stone[data-day=\"18\"] .pm-letter')?.textContent })")
        check(f'{size}.path_after_mission_paillette_walks', hop['here'] == '19' and hop['anim'] >= 1 and hop['lit'] == 'n', json.dumps(hop))
        check(f'{size}.path_tired_moon', pg.evaluate("() => document.querySelector('#btnContinue').disabled && document.querySelector('.pm-traveler').classList.contains('p-asleep')"))
        pg.wait_for_timeout(1600)
        zz = pg.evaluate("""() => { const z = document.querySelector('.pm-traveler .pm-zz').getBoundingClientRect(), me = document.querySelector('.pm-traveler').closest('.pm-row');
          const hit = [...document.querySelectorAll('.pm-stone')].filter(s => !me.contains(s)).map(s => s.getBoundingClientRect()).some(r => z.left < r.right && z.right > r.left && z.top < r.bottom && z.bottom > r.top);
          const moon = document.querySelector('#btnContinue'); return { hit, w: Math.round(z.width), gold: getComputedStyle(moon).backgroundImage.includes('gradient') }; }""")
        check(f'{size}.path_zz_clear_of_stones_gold_moon', not zz['hit'] and zz['w'] > 0 and zz['gold'], json.dumps(zz))
        # the sound doors are heard one after the other (fast mode: at once), each door marked « heard »
        pg.evaluate(f"() => {{ {P}.store.update(p => {{ p.current = null; p.settings.limit = 999; p.extraToday = []; }}); }}")
        pg.evaluate(f"() => {P}.start(18)"); pg.wait_for_selector('#screenMission:not([hidden])')
        heard = None
        for _ in range(200):
            x = pg.evaluate(f"() => ({{ f: {P}.step()?.fmt, w: {P}.run?.walking, l: {P}.run?.locked, s: document.body.dataset.pscreen }})")
            if x['s'] != 'screenMission': break
            if x['f'] == 'F5' and not x['w']:
                pg.wait_for_timeout(400); heard = pg.evaluate("() => ({ heard: document.querySelectorAll('.p-voice.heard').length, voices: document.querySelectorAll('.p-voice').length, dots: document.querySelectorAll('[data-road-door] .p-dot').length })"); break
            if not x['w'] and not x['l']: pg.evaluate(f"() => {P}.correct()")
            pg.wait_for_timeout(120)
        check(f'{size}.sound_doors_heard_in_turn', bool(heard) and heard['heard'] == heard['voices'] == 3 and heard['dots'] == 3, json.dumps(heard))
        pg.evaluate("() => { document.querySelector('#btnPause').click(); }"); pg.wait_for_timeout(100); pg.evaluate("() => document.querySelector('#pauseQuit').click()"); pg.wait_for_timeout(300)
        # mission 30: drawn claps on cream stones; the rebus (F8P) as three stacked cards at the top on phones, signs elsewhere
        pg.evaluate(f"() => {P}.start(30)"); pg.wait_for_selector('#screenMission:not([hidden])')
        claps = rebus = None
        for _ in range(300):
            x = pg.evaluate(f"() => ({{ f: {P}.step()?.fmt, p: {P}.step()?.prompt, w: {P}.run?.walking, l: {P}.run?.locked, s: document.body.dataset.pscreen }})")
            if x['s'] != 'screenMission': break
            if not x['w'] and not x['l'] and x['p'] == 'f2_syll' and claps is None:
                pg.wait_for_timeout(500)
                claps = pg.evaluate("() => { const c = [...document.querySelectorAll('#pChoices .p-clapcard')]; return { n: c.length, hands: c.map(b => b.querySelectorAll('.p-claps svg').length), h: Math.min(...c.map(b => Math.round(b.getBoundingClientRect().height))), num: Math.round(parseFloat(getComputedStyle(c[0].querySelector('.p-cap')).fontSize)), emoji: c.some(b => /\\u{1F44F}/u.test(b.textContent)) }; }")
            if not x['w'] and not x['l'] and x['f'] == 'F8P' and rebus is None:
                pg.wait_for_timeout(600)
                rebus = pg.evaluate("""() => { const c = [...document.querySelectorAll('#pChoices .p-choice')], r = c.map(b => b.getBoundingClientRect()), signs = document.querySelectorAll('[data-road-door]').length;
                  const over = c.some(b => { const e = b.querySelector('.p-emoji'); return e && e.scrollWidth > b.getBoundingClientRect().width + 1; });
                  return { top: document.body.classList.contains('p-top-cards'), signs, n: c.length, w: Math.round(Math.min(...r.map(x => x.width))), h: Math.round(Math.min(...r.map(x => x.height))),
                    stacked: r.length === 3 && r[0].bottom <= r[1].top && r[1].bottom <= r[2].top, above: r.length ? r[2].bottom < document.querySelector('#pStim').getBoundingClientRect().top : false,
                    pic: Math.round(parseFloat(getComputedStyle(c[0].querySelector('.p-emoji')).fontSize)), over }; }""")
                break
            if not x['w'] and not x['l']: pg.evaluate(f"() => {P}.correct()")
            pg.wait_for_timeout(120)
        check(f'{size}.claps_drawn_on_stones', bool(claps) and claps['n'] == 4 and claps['hands'] == [1, 2, 3, 4] and claps['h'] >= (86 if size == 'sideways' else 118) and claps['num'] >= 15 and not claps['emoji'], json.dumps(claps))
        if size == 'phone':
            check(f'{size}.rebus_stacked_cards_at_top', bool(rebus) and rebus['top'] and rebus['signs'] == 0 and rebus['n'] == 3 and rebus['stacked'] and rebus['above'] and rebus['h'] >= 84 and rebus['w'] >= 340 and rebus['pic'] >= 44, json.dumps(rebus))
        else:
            check(f'{size}.rebus_signs_never_overflow', bool(rebus) and not rebus['top'] and rebus['signs'] == 3 and not rebus['over'], json.dumps(rebus))
        pg.evaluate("() => { document.querySelector('#btnPause').click(); }"); pg.wait_for_timeout(100); pg.evaluate("() => document.querySelector('#pauseQuit').click()"); pg.wait_for_timeout(300)
        # the family wheel opens as its own dialog; the end of a world wakes the next one up
        pg.evaluate(f"() => {P}.end({{ chest: 2, day: 18 }})"); pg.wait_for_timeout(1800)
        sf = pg.evaluate("() => { const s = document.querySelector('#endSpin').getBoundingClientRect(); return { next: document.querySelector('#endNext').hidden, w: Math.round(s.width), gold: getComputedStyle(document.querySelector('#endSpin')).backgroundImage.includes('gradient') }; }")
        check(f'{size}.end_wheel_first_gold_96', sf['next'] and sf['w'] >= 96 and sf['gold'], json.dumps(sf))
        ch = pg.evaluate("""() => { const c = document.querySelector('#endChest'), i = c.querySelector('.p-chest-icon').getBoundingClientRect(), pl = c.querySelector('#endPlush'), co = c.querySelector('#endCostume');
          return { open: c.classList.contains('open'), icon: Math.round(i.width), plush: Math.round(pl.getBoundingClientRect().width), op: [getComputedStyle(pl).opacity, getComputedStyle(co).opacity],
            drawn: !!pl.querySelector('svg') && !!co.querySelector('svg') && !/[\\u{1F300}-\\u{1FAFF}]/u.test(c.textContent) }; }""")
        want = {'tablet': 140, 'phone': 120, 'sideways': 88}[size]
        check(f'{size}.end_chest_drawn_plush_rises', ch['open'] and ch['icon'] == want and ch['plush'] >= min(96, want * .8) - 1 and ch['op'] == ['1', '1'] and ch['drawn'], json.dumps(ch))
        pg.evaluate("() => document.querySelector('#endSpin').click()"); pg.wait_for_timeout(600)
        check(f'{size}.wheel_dialog', pg.evaluate("() => document.querySelector('#wheelDialog').open && !document.querySelector('#endWheel').hidden && !!document.querySelector('#endWheel .prize')"))
        wd = pg.evaluate("""() => { const r = document.querySelector('#wheelDialog').getBoundingClientRect(), bg = getComputedStyle(document.querySelector('#wheelDialog')).backgroundColor;
          return { full: Math.round(r.left) === 0 && Math.round(r.top) === 0 && Math.round(r.width) === innerWidth && Math.round(r.height) === innerHeight, bg,
            seg: document.querySelectorAll('#endWheel .wheel-disc span svg').length, segW: Math.round(document.querySelector('#endWheel .wheel-disc span').getBoundingClientRect().width),
            emoji: /[\\u{1F300}-\\u{1FAFF}]/u.test(document.querySelector('#endWheel').textContent) }; }""")
        check(f'{size}.wheel_full_screen_opaque_drawn', wd['full'] and wd['bg'] == 'rgb(255, 250, 241)' and wd['seg'] == 10 and wd['segW'] >= 30 and not wd['emoji'], json.dumps(wd))
        pg.wait_for_function("() => !document.querySelector('#wheelClose').hidden", timeout=6000)
        pg.wait_for_timeout(1000)
        pz = pg.evaluate(f"() => {{ const i = document.querySelector('#endWheel .prize-ico').getBoundingClientRect(), id = document.querySelector('#endWheel .prize').dataset.prize; return {{ w: Math.round(i.width), id, line: {P}.content.prompts['prize_' + id] || null, optional: Object.hasOwn({P}.content.voiceOptional, {P}.content.prompts['prize_' + id]) }}; }}")
        check(f'{size}.wheel_prize_big_and_spoken_line', pz['w'] >= 86 and bool(pz['line']) and pz['line'].startswith('RI:') and pz['optional'], json.dumps(pz))
        pg.evaluate("() => document.querySelector('#wheelClose').click()"); pg.wait_for_timeout(400)
        check(f'{size}.wheel_then_way_on', pg.evaluate("() => !document.querySelector('#wheelDialog').open && !document.querySelector('#endNext').hidden && document.querySelector('#endSpin').hidden"))
        pg.evaluate(f"() => {P}.map(undefined, {{ hopFrom: 14 }})"); pg.wait_for_timeout(500)
        cer = pg.evaluate("() => ({ title: document.querySelector('#mapTitle').textContent, ceremony: !!document.querySelector('.pm-nextworld.ceremony'), cheer: document.querySelector('.pm-traveler').classList.contains('cheer') })")
        check(f'{size}.end_of_world_ceremony', cer['title'] == 'La Prairie' and cer['ceremony'] and cer['cheer'], json.dumps(cer, ensure_ascii=False))
        check(f'{size}.ceremony_next_world_in_view', pg.evaluate(IN_VIEW, '.pm-nextworld'))
        cel = pg.evaluate("() => ({ book: document.querySelector('.pm-row.book').classList.contains('celebrate'), rays: !!document.querySelector('.pm-row.book .pm-rays svg'), awake: !document.querySelector('.pm-traveler').classList.contains('p-asleep') })")
        pg.wait_for_timeout(2400)
        cel['card'] = pg.evaluate("() => Math.round(document.querySelector('.pm-nextworld').getBoundingClientRect().width) >= Math.min(innerWidth * .92, 420) - 2")
        cel['pic'] = pg.evaluate("() => Math.round(document.querySelector('.pm-nextworld .pm-next-pic').getBoundingClientRect().width)")
        check(f'{size}.ceremony_book_rays_card_grows_awake', cel['book'] and cel['rays'] and cel['awake'] and cel['card'] and cel['pic'] >= 118, json.dumps(cel))
        # plushes sit beside the chest stones she opened (debug end() gave chests 0, 1, 2)
        pl = pg.evaluate("() => [...document.querySelectorAll('.pm-plush')].map(x => x.closest('.pm-row').dataset.day)")
        check(f'{size}.path_plush_beside_chest_stone', pl == ['5', '10'], json.dumps(pl))
        # the bedroom: no sentence for her, a chest gauge of five, stars in the days won, dots for the days to come
        pg.evaluate("() => document.querySelector('#screenMap [data-home]').click()"); pg.wait_for_timeout(300)
        pg.click('#btnRoom'); pg.wait_for_timeout(300)
        rm = pg.evaluate("""() => ({ cells: document.querySelectorAll('#homeCalendar .cal').length, stars: document.querySelectorAll('#homeCalendar .cal.on svg').length, dots: document.querySelectorAll('#homeCalendar .cal-dot').length,
          notches: document.querySelectorAll('#roomChest .room-notches i').length, text: document.querySelector('#roomChest').textContent.trim(), plush: document.querySelectorAll('#roomPlush .plush.on svg').length,
          world: window.__parcours.world === null }) """)
        check(f'{size}.room_without_text', rm['cells'] == 14 and rm['stars'] >= 1 and rm['notches'] == 5 and rm['text'] == '' and rm['plush'] == 3, json.dumps(rm))
        check(f'{size}.world_released_for_the_bedroom', rm['world'])
        child = pg.evaluate("() => localStorage.getItem('licorne.parcours.v3')")
        pg.close()
        # adults' tests: their own progress, a badge, every stone open; the child's progress is untouched
        pg = page(ctx, 'tout&debug&fast&mondes')
        if pg.is_visible('#setupStart'): pg.click('#setupStart')
        pg.wait_for_selector('#screenHome:not([hidden])')
        check(f'{size}.test_badge', pg.is_visible('#testBadge'))
        tb = pg.evaluate("() => { const r = document.querySelector('#testBadge').getBoundingClientRect(); return { left: Math.round(r.left), bottom: Math.round(innerHeight - r.bottom) }; }")
        check(f'{size}.test_badge_bottom_left', tb['left'] <= 16 and tb['bottom'] <= 24, json.dumps(tb))
        check(f'{size}.test_starts_fresh', pg.evaluate(f"() => Object.keys({P}.store.profile.done).length === 0"))
        pg.click('#btnAdventure'); pg.wait_for_selector('#screenMap:not([hidden])')
        pg.evaluate("() => document.querySelector('.pm-stone[data-day=\"9\"]').click()"); pg.wait_for_timeout(200)
        check(f'{size}.test_future_stone_opens', pg.evaluate("() => !!document.querySelector('.pm-row[data-day=\"9\"] .pm-play')"))
        pg.evaluate("() => document.querySelector('.pm-row[data-day=\"9\"] .pm-play').click()"); pg.wait_for_selector('#screenMission:not([hidden])')
        play_to_end(pg)
        after = pg.evaluate("() => ({ child: localStorage.getItem('licorne.parcours.v3'), test: JSON.parse(localStorage.getItem('licorne.parcours.v3.test') || 'null')?.profiles?.[0]?.done })")
        check(f'{size}.test_never_touches_child', after['child'] == child and after['test'] and '9' in after['test'], json.dumps(after['test'])[:120])
        jr = pg.evaluate("""async () => { const before = localStorage.getItem('licorne.parcours.diag'); const d = await import('./js/parcours/diag.js'); d.logDiag('r4 test journal');
          return { child: localStorage.getItem('licorne.parcours.diag') === before, test: (localStorage.getItem('licorne.parcours.diag.test') || '').includes('r4 test journal') }; }""")
        check(f'{size}.test_journal_isolated', jr['child'] and jr['test'], json.dumps(jr))
        pg.close()
        # arriving on the path (no fast mode): the open header first, then the path rolls to today's stone (UX r5, item 1)
        pg = page(ctx, 'debug&voiced&mondes'); pg.wait_for_selector('#screenHome:not([hidden])')
        pg.evaluate(f"() => {P}.store.update({DONE % 40})"); pg.evaluate("() => document.querySelector('[data-home]').click()"); pg.wait_for_timeout(300)
        pg.click('#btnAdventure'); pg.wait_for_timeout(500)
        first = pg.evaluate("() => ({ y: scrollY, stuck: document.querySelector('#screenMap .pm-head').classList.contains('is-stuck') })")
        pg.wait_for_timeout(2200)
        then = pg.evaluate("() => ({ y: scrollY, stuck: document.querySelector('#screenMap .pm-head').classList.contains('is-stuck') })")
        check(f'{size}.map_header_open_first_then_rolls', first['y'] == 0 and not first['stuck'] and then['y'] > 0 and then['stuck'] and pg.evaluate(IN_VIEW, '#btnContinue'), json.dumps([first, then]))
        # the parents' path: every stone's title (phones included) and one sentence about the old curriculum
        pg.evaluate("() => document.querySelector('#screenMap [data-home]').click()"); pg.wait_for_selector('#screenHome:not([hidden])')
        pg.click('#btnParent'); pg.wait_for_timeout(300)
        num = pg.evaluate("""async () => { const { frenchNumber } = await import('./js/parcours/insights.js'); const q = document.querySelector('.gate-q')?.innerText || '';
          const w = (q.match(/«\\s*(.+?)\\s*»/) || [])[1]; for (let n = 100; n < 1000; n++) if (frenchNumber(n) === w) return String(n); return null; }""")
        for d in num or '': pg.locator('.gate-key', has_text=d).first.click(); pg.wait_for_timeout(60)
        pg.wait_for_selector('#screenParent:not([hidden])'); pg.wait_for_timeout(300)
        pt = pg.evaluate("""() => { const open = document.querySelector('.p-pathmap-world[open]'); const li = open ? [...open.querySelectorAll('li')] : [];
          return { worlds: document.querySelectorAll('.p-pathmap-world').length, titles: li.length, visible: li.length ? li[0].getBoundingClientRect().height > 0 : false,
            today: !!open?.querySelector('li.current'), old: !document.querySelector('.p-oldpath') && !/ancien/i.test(document.querySelector('#parentBody')?.textContent || ''),
            world: window.__parcours.world === null }; }""")
        check(f'{size}.parents_stone_titles_no_old_games_text', pt['worlds'] == 7 and pt['titles'] == 14 and pt['visible'] and pt['today'] and pt['old'], json.dumps(pt))
        check(f'{size}.world_released_for_the_parents', pt['world'])
        lg = pg.evaluate("() => document.querySelector('.p-rev-legend')?.textContent || ''")
        check(f'{size}.parents_yellow_green_legend', 'jaune = mission faite (' in lg and 'vert = révisions faites (' in lg, lg)
        pg.close()
        # ---------- revisions (2 Dec): mission -> ending -> two revisions -> green stone, chest opened by five green stones
        pg = page(ctx, 'debug&voiced&fast&mondes'); pg.wait_for_selector('#screenHome:not([hidden])')
        pg.evaluate(f"""() => {P}.store.update(p => {{ p.done = {{}}; p.rev = {{}}; for (let d = 1; d < 20; d++) {{ p.done[d] = {{ at: Date.now() - 864e5 * (40 - d), firstOk: 4, scored: 5 }}; p.rev[d] = d >= 16 ? {{ 1: 1, 2: 1 }} : {{}}; }}
          p.chests = [0, 1, 2]; p.roomSeen = [0, 1, 2]; p.welcomed = true; p.demoDone = true; p.helpHinted = true; p.current = null; p.revision = null; p.pendingEnd = null; p.settings.limit = 999; p.extraToday = []; p.minutes = {{}}; }})""")
        pg.evaluate("() => document.querySelector('[data-home]').click()"); pg.wait_for_timeout(300)
        pg.click('#btnAdventure'); pg.wait_for_selector('#screenMap:not([hidden])'); pg.wait_for_timeout(400)
        pg.click('#btnContinue'); pg.wait_for_selector('#screenMission:not([hidden])')
        check(f'{size}.rev_mission_reaches_end', play_to_end(pg))
        pg.wait_for_timeout(600)
        of = pg.evaluate("""() => { const r = document.querySelector('#endRevise'), b = r.getBoundingClientRect(), n = document.querySelector('#endNext').getBoundingClientRect();
          return { shown: !r.hidden, w: Math.round(b.width), bigger: b.width > n.width, next: !document.querySelector('#endNext').hidden, leaf: !!r.querySelector('svg'),
            dots: r.querySelectorAll('.p-revise-dots i').length, on: r.querySelectorAll('.p-revise-dots i.on').length, stoneDots: document.querySelectorAll('#endStrip .end-today .pm-revdots i').length,
            label: r.getAttribute('aria-label') }; }""")
        check(f'{size}.rev_end_offers_revisions', of['shown'] and of['w'] >= 88 and of['bigger'] and of['next'] and of['leaf'] and of['dots'] == 2 and of['on'] == 0 and of['stoneDots'] == 2 and of['label'] == 'Révision 1', json.dumps(of))
        check(f'{size}.rev_offer_in_view', pg.evaluate(IN_VIEW, '#endRevise') and pg.evaluate(IN_VIEW, '#endNext'))
        check(f'{size}.rev_no_chest_for_a_yellow_mission', pg.evaluate(f"() => document.querySelector('#endChest').hidden && {P}.store.profile.chests.join() === '0,1,2'"))
        for n in (1, 2):
            pg.click('#endRevise'); pg.wait_for_selector('#screenMission:not([hidden])'); pg.wait_for_timeout(200)
            rv = pg.evaluate(f"""() => ({{ kind: {P}.run?.session.kind, rev: {P}.run?.session.rev, day: {P}.run?.session.day, stops: document.querySelectorAll('#mStops .stop').length, gems: document.querySelectorAll('#mStops .gem').length,
              scored: {P}.run?.session.steps.filter(x => x.scored).length, slot: !!{P}.store.profile.revision, current: {P}.store.profile.current }})""")
            check(f'{size}.rev{n}_on_the_mission_stage', rv['kind'] == 'REVISION' and rv['rev'] == n and rv['day'] == 20 and rv['stops'] == 3 and rv['slot'] and rv['current'] is None, json.dumps(rv))
            check(f'{size}.rev{n}_15_to_20_questions_in_three_groups', 15 <= rv['scored'] <= 20 and rv['gems'] == rv['scored'], json.dumps(rv))
            check(f'{size}.rev{n}_reaches_end', play_to_end(pg))
            pg.wait_for_timeout(500)
            st = pg.evaluate(f"""() => {{ const s = document.querySelector('#endStrip .end-today'); return {{ green: s?.classList.contains('green'), turning: s?.classList.contains('turning'), leaf: !!s?.querySelector('.pm-leaf svg'),
              on: s ? s.querySelectorAll('.pm-revdots i.on').length : -1, revise: !document.querySelector('#endRevise').hidden, chest: !document.querySelector('#endChest').hidden,
              chests: {P}.store.profile.chests.join(), saved: Object.keys({P}.store.profile.rev[20] || {{}}).join(), slot: {P}.store.profile.revision }}; }}""")
            if n == 1:
                check(f'{size}.rev1_end_one_dot_then_offers_rev2', not st['green'] and st['on'] == 1 and st['revise'] and not st['chest'] and st['chests'] == '0,1,2' and st['saved'] == '1' and st['slot'] is None, json.dumps(st))
            else:
                check(f'{size}.rev2_end_stone_turns_green_chest_opens', st['green'] and st['turning'] and st['leaf'] and not st['revise'] and st['chest'] and st['chests'] == '0,1,2,3' and st['saved'] == '1,2', json.dumps(st))
                check(f'{size}.rev2_end_buttons_in_view', pg.evaluate(IN_VIEW, '#endNext'))
        pg.click('#endNext'); pg.wait_for_selector('#screenMap:not([hidden])'); pg.wait_for_timeout(500)
        gp = pg.evaluate("""() => { const s = document.querySelector('.pm-stone[data-day="20"]'), r = s.getBoundingClientRect(); return { green: s.classList.contains('green'), greening: s.classList.contains('greening'),
          leaf: !!s.querySelector('.pm-leaf'), open: !!s.querySelector('.pm-chest.open'), plush: !!document.querySelector('.pm-row[data-day="20"] .pm-plush'), inView: r.top >= 0 && r.bottom <= innerHeight,
          replay: !!document.querySelector('.pm-row[data-day="20"] .pm-play.again'), revise: !!document.querySelector('.pm-row[data-day="20"] .pm-rev') }; }""")
        check(f'{size}.rev_path_stone_green_with_its_chest', gp['green'] and gp['greening'] and gp['leaf'] and gp['open'] and gp['plush'] and gp['inView'] and gp['replay'] and not gp['revise'], json.dumps(gp))
        # a closed chest shows its green missions; a yellow stone offers « Révision » and « Rejouer »
        pg.evaluate(f"""() => {P}.store.update(p => {{ for (let d = 20; d < 25; d++) p.done[d] = p.done[d] || {{ at: Date.now() - 864e5 }}; for (const d of [21, 22, 23]) p.rev[d] = {{ 1: 1, 2: 1 }}; p.rev[24] = {{ 1: 1 }}; }})""")
        pg.evaluate(f"() => {P}.map(2)"); pg.wait_for_timeout(400)
        ck = pg.evaluate("""() => { const c = document.querySelector('.pm-stone[data-day="25"] .pm-chest'); return { closed: !!c && !c.classList.contains('open'), leaves: c ? c.querySelectorAll('.pm-chest-leaves b').length : 0,
          on: c ? c.querySelectorAll('.pm-chest-leaves b.on').length : 0, plush: !!document.querySelector('.pm-row[data-day="25"] .pm-plush'),
          yellow: [...document.querySelectorAll('.pm-stone.done:not(.green)')].map(s => s.dataset.day), dots: document.querySelectorAll('.pm-stone[data-day="24"] .pm-revdots i.on').length }; }""")
        check(f'{size}.rev_chest_closed_until_five_green', ck['closed'] and ck['leaves'] == 5 and ck['on'] == 3 and not ck['plush'] and ck['yellow'] == ['15', '24'] and ck['dots'] == 1, json.dumps(ck))
        pg.evaluate("() => document.querySelector('.pm-stone[data-day=\"24\"]').click()"); pg.wait_for_timeout(250)
        cd = pg.evaluate("""() => { const r = document.querySelector('.pm-row[data-day="24"]'), b = r.querySelector('#btnRevise'); return { rev: !!b, label: b?.getAttribute('aria-label'), on: b ? b.querySelectorAll('.pm-rev-dots i.on').length : -1, replay: !!r.querySelector('.pm-play.again') }; }""")
        check(f'{size}.rev_yellow_stone_card_revision_and_replay', cd['rev'] and cd['label'] == 'Révision 2' and cd['on'] == 1 and cd['replay'], json.dumps(cd))
        pg.evaluate("() => document.querySelector('.pm-row[data-day=\"24\"] .pm-card').scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(200)
        check(f'{size}.rev_card_buttons_in_view', pg.evaluate(IN_VIEW, '#btnRevise') and pg.evaluate(IN_VIEW, '.pm-row[data-day="24"] .pm-play.again'))
        pg.click('#btnRevise'); pg.wait_for_selector('#screenMission:not([hidden])'); pg.wait_for_timeout(200)
        check(f'{size}.rev_card_starts_next_revision', pg.evaluate(f"() => {P}.run?.session.kind === 'REVISION' && {P}.run.session.day === 24 && {P}.run.session.rev === 2"))
        pg.evaluate("() => { document.querySelector('#btnPause').click(); }"); pg.wait_for_timeout(100); pg.evaluate("() => document.querySelector('#pauseQuit').click()"); pg.wait_for_timeout(300)
        pg.click('#btnRoom'); pg.wait_for_timeout(300)
        rg = pg.evaluate("() => ({ green: document.querySelectorAll('#roomChest .room-notches i.green').length, yellow: document.querySelectorAll('#roomChest .room-notches i.done').length, plush: document.querySelectorAll('#roomPlush .plush.on').length })")
        check(f'{size}.rev_room_next_chest_green_notches', rg == {'green': 3, 'yellow': 1, 'plush': 4}, json.dumps(rg))
        pg.close()
        # an older save (version 2): its missions done stay done (yellow), its chests stay received
        pg = page(ctx, 'debug&voiced&fast&mondes'); pg.wait_for_selector('#screenHome:not([hidden])')
        pg.evaluate("""() => { const s = JSON.parse(localStorage.getItem('licorne.parcours.v3')); s.version = 2; const p = s.profiles[0];
          p.done = {}; for (let d = 1; d < 8; d++) p.done[d] = { at: Date.now() - 864e5 * (20 - d) }; p.chests = [0]; p.roomSeen = [0]; delete p.rev; delete p.revision; p.current = null; p.pendingEnd = null;
          localStorage.setItem('licorne.parcours.v3', JSON.stringify(s)); }""")
        pg.reload(wait_until='networkidle'); pg.wait_for_selector('#screenHome:not([hidden])')
        pg.click('#btnAdventure'); pg.wait_for_selector('#screenMap:not([hidden])'); pg.wait_for_timeout(400)
        mg = pg.evaluate(f"""() => ({{ version: JSON.parse(localStorage.getItem('licorne.parcours.v3')).version, rev: JSON.stringify({P}.store.profile.rev), chests: {P}.store.profile.chests.join(),
          yellow: document.querySelectorAll('.pm-stone.done:not(.green)').length, green: document.querySelectorAll('.pm-stone.green').length, dots: document.querySelectorAll('.pm-stone.done .pm-revdots').length,
          plush5: !!document.querySelector('.pm-row[data-day="5"] .pm-plush'), open5: !!document.querySelector('.pm-stone[data-day="5"] .pm-chest.open'), closed10: !!document.querySelector('.pm-stone[data-day="10"] .pm-chest:not(.open)') }})""")
        check(f'{size}.rev_old_save_yellow_chests_kept', mg == {'version': 3, 'rev': '{}', 'chests': '0', 'yellow': 7, 'green': 0, 'dots': 7, 'plush5': True, 'open5': True, 'closed10': True}, json.dumps(mg))
        pg.close()
        if size == 'tablet':
            # the parents' « Mode test » button reloads into the isolated profile (never a badge on the child's)
            pg = page(ctx, 'debug&voiced&fast&mondes'); pg.wait_for_selector('#screenHome:not([hidden])')
            check('child_profile_no_badge', not pg.is_visible('#testBadge'))
            pg.click('#btnParent'); pg.wait_for_timeout(300)
            num = pg.evaluate("""async () => { const { frenchNumber } = await import('./js/parcours/insights.js'); const q = document.querySelector('.gate-q')?.innerText || '';
              const w = (q.match(/«\\s*(.+?)\\s*»/) || [])[1]; for (let n = 100; n < 1000; n++) if (frenchNumber(n) === w) return String(n); return null; }""")
            for d in num or '': pg.locator('.gate-key', has_text=d).first.click(); pg.wait_for_timeout(60)
            pg.wait_for_selector('#screenParent:not([hidden])')
            check('parents_banner_round_back', pg.evaluate("() => { const r = document.querySelector('#parentClose').getBoundingClientRect(), b = document.querySelector('.p-parent-banner').getBoundingClientRect(); return r.width >= 56 && Math.abs(r.width - r.height) < 2 && b.height >= 110; }"))
            pg.click('[data-ptab=settings]'); pg.wait_for_timeout(200)
            with pg.expect_navigation(): pg.click('.p-test-switch')
            pg.wait_for_selector('#screenHome:not([hidden]), #screenSetup:not([hidden])')
            check('parents_test_switch_reloads_isolated', 'test' in pg.url and pg.is_visible('#testBadge') and pg.evaluate("() => localStorage.getItem('licorne.parcours.v3') !== null"), pg.url)
            pg.close()
        ctx.close()
    check('no_page_errors', not errors, json.dumps(errors[:3]))
    b.close()
print(json.dumps({'failures': failures}, ensure_ascii=False))
sys.exit(1 if failures else 0)
