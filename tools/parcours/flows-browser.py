"""Regression checks of the parcours' state machine and safety paths in a real browser (Playwright + Chrome). Each check
asserts an outcome (what is saved, what is on screen), not only the absence of page errors.

  guard      the voice guard is safe by default: test mode off, the first voiceless mission locked (today's recordings,
             and a deterministic case with the fixture), a reworded line is never played (texts.json), the fixture needs
             ?debug, no developer command in front of the parent (SE W3/W7, UX W8)
  workshop   a workshop never discards a half-finished mission (SE W4)
  pauseclock a 20-minute pause then quitting adds no play time and does not send her to bed (SE W5)
  finish     no final walk: the mission is finished, its ending shows once at once, the next is next (SE W10)
  parent     another tab saving does not close the parents' area (SE W11)
  nosound    every MP3 refused: « pas de son » screen within 3 s, logged, nothing recorded; sound back: the item resumes (SE W2)
  oldbrowser no <dialog> / a module that never loads: a message for the parents instead of waiting forever (SE W12)
  gate       the parents' gate, the tabs at 320 px, no internal keys in the parents' area (UX W8/W9, LS W6)
  grown      « Lire avec un grand » and mission 99's adult check open behind the same gate, only ✓ marks (UX W6, DP W7)
  backup     export, then import on a fresh device: the progress comes back (SE W6)

The scenarios that play as the child use the debug-only voice fixture (?debug&voiced: every planned clip counts as
recorded and is silent), so they run whatever is recorded today; the guard scenario also runs on today's recordings.

python3 tools/parcours/flows-browser.py --url http://localhost:8783/parcours.html [--only guard,nosound]
"""
import argparse, json, re, time
from pathlib import Path
from playwright.sync_api import sync_playwright

CONTENT = json.loads((Path(__file__).resolve().parents[2] / 'content/parcours/parcours-v3.json').read_text(encoding='utf-8'))
_t12 = CONTENT['missions'][11]['titleAudio']
TITLE12 = next(k for k in (_t12 if isinstance(_t12, list) else [_t12]) if isinstance(k, str) and k.startswith('PT:'))

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/parcours.html')
ap.add_argument('--browser-path', default='/usr/bin/google-chrome')
ap.add_argument('--only', default='')
args = ap.parse_args()
ONLY = set(filter(None, args.only.split(',')))
results, failures = {}, []
RAW = re.compile(r'\b[a-z]+_[a-z]+\b|\bCL\d\b|python3|tools/parcours|\bENCODE\b|\bSENT\b|\bVOCAB\b')


def check(name, ok, detail=''):
    results[name] = 'ok' if ok else f'FAIL {detail}'
    if not ok:
        failures.append(f'{name}: {detail}')


def want(name):
    return not ONLY or name in ONLY


def page_for(b, query='debug&fast&noworld&voiced', vp=(390, 844), init=None, setup=True, clock=False):
    ctx = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, has_touch=True, is_mobile=vp[0] < 900)
    if init:
        ctx.add_init_script(init)
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    if clock:
        pg.clock.install()
    pg.goto(f'{args.url}?{query}', wait_until='networkidle')
    if setup:
        pg.wait_for_selector('#screenSetup:not([hidden])', timeout=10000)
        pg.click('#setupStart')
        pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'")
    return ctx, pg, errs


QUESTION = "() => { const r = window.__parcours.run; return !!(r && r.session.steps[r.index] && !r.locked && !window.__parcours.run?.walking && ['#pStim', '#pChoices', '#pActions'].some(q => document.querySelector(q).children.length)) }"


def ready(pg, t=10):
    try:
        pg.wait_for_function(QUESTION, timeout=t * 1000)
        return True
    except Exception:
        return False


def answer_n(pg, n):
    for _ in range(n):
        ready(pg)
        i = pg.evaluate("() => window.__parcours.run.index")
        pg.evaluate("() => window.__parcours.correct()")
        pg.wait_for_function(f"() => !window.__parcours.run || window.__parcours.run.index !== {i}", timeout=10000)


def quit_mission(pg):
    pg.evaluate("() => { document.querySelector('#btnPause').click(); document.querySelector('#pauseQuit').click(); }")
    pg.wait_for_function("document.body.dataset.pscreen !== 'screenMission'")


def type_gate(pg, scope='#gateDialog', wrong=False):
    """Types the number the adults' gate asks for (written in words), or a wrong one."""
    num = pg.evaluate("""async scope => { const m = await import('./js/parcours/insights.js'); const t = document.querySelector(scope + ' .gate-q').textContent;
      for (let n = 100; n < 1000; n++) if (t.includes('«\\u00a0' + m.frenchNumber(n) + '\\u00a0»')) return String(n); return null; }""", scope)
    if wrong:
        num = '000' if num != '000' else '111'
    for d in num:
        pg.click(f"{scope} .gate-key:text-is('{d}')")


def pass_gate(pg):
    pg.click('#btnParent')
    pg.wait_for_selector('#gateDialog[open]')
    type_gate(pg)
    pg.wait_for_function("document.body.dataset.pscreen === 'screenParent'", timeout=5000)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=args.browser_path, args=['--autoplay-policy=no-user-gesture-required'])

    if want('guard'):
        # 1. today's recordings, the child's default profile
        ctx, pg, errs = page_for(b, 'debug')
        v = pg.evaluate("() => window.__parcours.voice()")
        check('guard.test_mode_off_by_default', pg.evaluate("() => window.__parcours.testOn") is False and pg.evaluate("() => window.__parcours.store.profile.settings.captions") is False)
        check('guard.wheel_off_by_default', pg.evaluate("() => window.__parcours.store.profile.settings.wheel") is False)
        L = v['lockedFrom']
        results['guard.locked_from_today'] = L
        if L <= 100:
            pg.evaluate(f"() => {{ window.__parcours.store.update(p => {{ for (let d = 1; d < {L}; d++) p.done[d] = {{ at: Date.now(), placed: true }}; }}); document.querySelector('[data-home]').click(); }}")
            pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'")
            st = pg.evaluate(f"""() => ({{ off: document.querySelector('#btnContinue').disabled, note: document.querySelector('#homeAudio').textContent,
              shown: !document.querySelector('#homeAudio').hidden, node: !window.__parcours.playable({L - 1 + 1}),
              before: {L} > 1 ? !window.__parcours.playable({L - 2 + 1}) : false }})""")
            check('guard.first_voiceless_mission_locked', st['off'] and st['shown'] and st['node'] and not st['before'], json.dumps(st, ensure_ascii=False)[:200])
            check('guard.no_developer_command', not RAW.search(st['note']), st['note'])
            begins = pg.evaluate("() => window.__parcours.begins")
            pg.evaluate(f"() => window.__parcours.start({L})")
            time.sleep(0.5)
            check('guard.locked_mission_never_starts', pg.evaluate("() => document.body.dataset.pscreen") == 'screenHome' and pg.evaluate("() => window.__parcours.begins") == begins
                  and pg.evaluate("() => window.__parcours.store.profile.current") is None)
        ctx.close()
        # 2. the voice fixture exists for automated checks only: ?voiced without ?debug changes nothing for the child
        ctx = b.new_context(viewport={'width': 390, 'height': 844})
        pg = ctx.new_page()
        pg.goto(f'{args.url}?voiced', wait_until='networkidle')
        pg.click('#setupStart')
        pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'")
        st = pg.evaluate("() => ({ hook: typeof window.__parcours, off: document.querySelector('#btnContinue').disabled })")
        check('guard.fixture_needs_debug', st['hook'] == 'undefined' and st['off'] == (L == 1), json.dumps(st))
        ctx.close()
        # 3. deterministic, whatever is recorded today: every planned clip counts as recorded except mission 12's title
        ctx, pg, errs = page_for(b, f'debug&fast&noworld&voiced&unvoiced={TITLE12}')
        first = pg.evaluate("() => ({ lock: window.__parcours.voice().lockedFrom, open: !document.querySelector('#btnContinue').disabled })")
        pg.evaluate("() => { window.__parcours.store.update(p => { for (let d = 1; d < 12; d++) p.done[d] = { at: Date.now(), placed: true }; }); document.querySelector('[data-home]').click(); }")
        pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'")
        st = pg.evaluate("""() => ({ off: document.querySelector('#btnContinue').disabled, node12: !window.__parcours.playable(12),
          node11: !window.__parcours.playable(11), begins: window.__parcours.begins })""")
        pg.evaluate("() => window.__parcours.start(12)")
        time.sleep(0.4)
        refused = pg.evaluate("() => document.body.dataset.pscreen === 'screenHome' && !window.__parcours.store.profile.current")
        check('guard.one_unrecorded_clip_locks_its_mission', first == {'lock': 12, 'open': True} and st['off'] and st['node12'] and not st['node11'] and refused,
              json.dumps([first, st, refused]))
        ctx.close()
        # 4. adults' test mode (?test): the locked mission can be tried with captions
        if L <= 100:
            ctx, pg, errs = page_for(b, 'debug&test')
            pg.evaluate(f"() => {{ window.__parcours.store.update(p => {{ for (let d = 1; d < {L}; d++) p.done[d] = {{ at: Date.now(), placed: true }}; }}); document.querySelector('[data-home]').click(); }}")
            check('guard.test_mode_opens_for_adults', pg.evaluate("() => !document.querySelector('#btnContinue').disabled"))
            ctx.close()
        # 5. a line reworded since its recording: that recording is never played (and its mission waits for a new one).
        # The key is one recorded from its current text today (found dynamically: it changes as recordings are added).
        ctx, pg, errs = page_for(b, 'debug')
        K = pg.evaluate("""async () => { const v = await import('./js/parcours/voicecheck.js'); const c = window.__parcours.content;
          const man = await (await fetch('audio/parcours/manifest.json')).json();
          const keys = [...v.missionNeeds(c, 1), ...Object.keys(man)];
          return keys.find(k => k in man && window.__parcours.usable(k)) || null; }""")
        stale0 = pg.evaluate("() => window.__parcours.voice().stale")
        ctx.close()
        if K:
            ctx = b.new_context(viewport={'width': 390, 'height': 844})
            pg = ctx.new_page()

            def texts(route):
                resp = route.fetch()
                data = resp.json()
                data[K] = data.get(K, '') + ' (ancien texte)'
                route.fulfill(response=resp, json=data)
            pg.route('**/audio/parcours/texts.json', texts)
            pg.goto(f'{args.url}?debug', wait_until='networkidle')
            pg.click('#setupStart')
            pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'")
            st = pg.evaluate(f"() => ({{ usable: window.__parcours.usable({json.dumps(K)}), v: window.__parcours.voice(), note: document.querySelector('#homeAudio').textContent }})")
            check('guard.reworded_line_never_played', not st['usable'] and st['v']['stale'] == stale0 + 1 and st['v']['lockedFrom'] <= 100
                  and 'réenregistrer' in st['note'], json.dumps([K, stale0, st], ensure_ascii=False)[:300])
            ctx.close()
        else:
            results['guard.reworded_line_never_played'] = 'skipped (no recording is current today)'

    if want('workshop'):
        ctx, pg, errs = page_for(b)
        pg.evaluate("() => window.__parcours.start(12)")
        answer_n(pg, 6)
        ready(pg)
        before = pg.evaluate("() => ({ sid: window.__parcours.run.sessionId, index: window.__parcours.run.index })")
        quit_mission(pg)
        pg.evaluate("() => document.querySelector('[data-workshop=sons]').click()")
        ready(pg)
        answer_n(pg, 1)
        quit_mission(pg)
        saved = pg.evaluate("() => { const p = window.__parcours.store.profile; return { cur: p.current && { sid: p.current.sessionId, index: p.current.index }, ws: !!p.workshop } }")
        pg.evaluate("() => document.querySelector('#btnContinue').click()")
        ready(pg)
        now = pg.evaluate("() => ({ sid: window.__parcours.run.sessionId, index: window.__parcours.run.index, day: window.__parcours.run.session.day })")
        check('workshop.keeps_half_finished_mission', now['sid'] == before['sid'] and now['index'] == before['index'] and now['day'] == 12 and saved['cur'] == before,
              f'{before} -> saved {saved} -> {now}')
        # a whole workshop played to its end: the mission is still there
        quit_mission(pg)
        pg.evaluate("() => document.querySelector('[data-workshop=sons]').click()")
        for _ in range(40):
            if pg.evaluate("() => document.body.dataset.pscreen") == 'screenEnd':
                break
            if ready(pg, 4):
                pg.evaluate("() => window.__parcours.correct()")
        cur = pg.evaluate("() => { const p = window.__parcours.store.profile; return { screen: document.body.dataset.pscreen, sid: p.current?.sessionId, index: p.current?.index, ws: p.workshop } }")
        check('workshop.finished_workshop_keeps_mission', cur['screen'] == 'screenEnd' and cur['sid'] == before['sid'] and cur['index'] == before['index'] and cur['ws'] is None, json.dumps(cur)[:200])
        check('workshop.no_errors', not errs, str(errs[:2]))
        ctx.close()

    if want('pauseclock'):
        ctx, pg, errs = page_for(b, clock=True)
        pg.evaluate("() => { window.__parcours.store.update(p => { p.minutes = {}; }); window.__parcours.start(12); window.__parcours.store.update(p => { p.settings.limit = 15; }); }")
        answer_n(pg, 2)
        ready(pg)
        pg.clock.fast_forward('01:00')   # one minute of real play
        m0 = pg.evaluate("() => { window.__parcours.store.update(p => {}); return window.__parcours.store.minutesToday(); }")
        pg.evaluate("() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }")
        pg.wait_for_function("() => window.__parcours.paused")
        pg.clock.fast_forward('20:00')   # phone locked at dinner
        pg.evaluate("() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }")
        pg.evaluate("() => document.querySelector('#pauseQuit').click()")
        pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'")
        m1 = pg.evaluate("() => window.__parcours.store.minutesToday()")
        home = pg.evaluate("() => ({ off: document.querySelector('#btnContinue').disabled, tired: !document.querySelector('#homeTired').hidden })")
        check('pauseclock.pause_not_play_time', m1 <= 1.6 and m1 >= 0.9, f'minutes before pause {m0}, after quit {m1}')
        check('pauseclock.not_sent_to_bed', not home['off'] and not home['tired'], json.dumps(home))
        ctx.close()

    if want('finish'):
        # the real world (its final walk), no fast mode
        ctx, pg, errs = page_for(b, 'debug&voiced', vp=(1024, 768))
        pg.evaluate("() => window.__parcours.start(2)")
        s0 = pg.evaluate("() => window.__parcours.store.profile.sessions")
        for _ in range(80):
            ready(pg, 15)
            st = pg.evaluate("() => { const r = window.__parcours.run; return r ? { i: r.index, n: r.session.steps.length } : null }")
            if not st or st['i'] >= st['n'] - 1:
                break
            answer_n(pg, 1)
        ready(pg, 15)
        pg.evaluate("() => window.__parcours.correct()")
        hit = False
        for _ in range(400):
            s = pg.evaluate("() => ({ done: !!window.__parcours.store.profile.done[2], screen: document.body.dataset.pscreen })")
            if s['done'] and s['screen'] == 'screenMission':
                pg.evaluate("() => { document.querySelector('#btnPause').click(); document.querySelector('#pauseQuit').click(); }")
                hit = True
                break
            if s['screen'] == 'screenEnd':
                break
            time.sleep(0.03)
        time.sleep(0.6)
        after = pg.evaluate("() => { const p = window.__parcours.store.profile; return { screen: document.body.dataset.pscreen, title: document.querySelector('#endTitle').textContent, sticker: !document.querySelector('#endStrip').hidden, current: p.current, pending: p.pendingEnd, sessions: p.sessions, done: !!p.done[2] } }")
        # round 2: no empty final walk, the ending comes at once (a quit can no longer land between « done » and the end)
        check('finish.no_final_walk', not hit, 'the mission screen stayed after the mission was saved as done')
        check('finish.mission_stays_finished', after['done'] and after['current'] is None and after['sessions'] == s0 + 1, json.dumps(after, ensure_ascii=False)[:240])
        check('finish.ending_shown_once', after['screen'] == 'screenEnd' and after['sticker'] and after['title'] == 'Bravo !' and after['pending'] is None, json.dumps(after, ensure_ascii=False)[:240])
        # one mission a day: the end offers « à demain » (🌙) and home shows the sleeping Paillette
        night = pg.evaluate("() => ({ label: document.querySelector('#endNext').getAttribute('aria-label'), w: document.querySelector('#endNext').getBoundingClientRect().width, h: document.querySelector('#endNext').getBoundingClientRect().height })")
        check('finish.end_says_tomorrow', night['label'] == 'À demain', json.dumps(night))
        check('finish.home_button_round', abs(night['w'] - night['h']) < 2, json.dumps(night))
        # UX r2: the ending's big button goes back to the path, where Paillette sleeps on her stone (moon instead of ▶)
        pg.evaluate("() => document.querySelector('#endNext').click()")
        pg.wait_for_function("document.body.dataset.pscreen === 'screenMap'")
        asleep = pg.evaluate("() => ({ off: document.querySelector('#btnContinue').disabled, art: document.querySelector('#screenMap .pm-traveler').classList.contains('p-asleep') })")
        check('finish.home_sleeps_after_todays_mission', asleep['off'] and asleep['art'], json.dumps(asleep))
        # a parent grants one more (parents' area): the next mission opens
        time.sleep(0.8)   # one action per tap: the house button ignores a second tap within 700 ms
        pg.evaluate("() => { const k = new Date(); const day = k.getFullYear() + '-' + String(k.getMonth() + 1).padStart(2, '0') + '-' + String(k.getDate()).padStart(2, '0'); window.__parcours.store.update(p => { p.extraToday = [day]; }); document.querySelector('[data-home]').click(); }")
        time.sleep(0.4)
        pg.evaluate("() => document.querySelector('#btnContinue').click()")
        pg.wait_for_function("() => window.__parcours.run", timeout=10000)
        nxt = pg.evaluate("() => ({ day: window.__parcours.run.session.day, sessions: window.__parcours.store.profile.sessions })")
        check('finish.next_mission_is_next', nxt['day'] == 3 and nxt['sessions'] == s0 + 1, json.dumps(nxt))
        check('finish.no_errors', not errs, str(errs[:2]))
        ctx.close()

    if want('parent'):
        ctx, pg, errs = page_for(b)
        pass_gate(pg)
        pg.click('[data-ptab=settings]')
        pg2 = ctx.new_page()
        pg2.goto(f'{args.url}?debug&fast&noworld&voiced', wait_until='networkidle')
        pg2.evaluate("() => window.__parcours.store.update(p => { p.done[1] = { at: Date.now(), firstOk: 5, scored: 6 }; })")
        time.sleep(0.8)
        st = pg.evaluate("() => ({ screen: document.body.dataset.pscreen, visible: !document.querySelector('#screenParent').hidden, done: !!window.__parcours.store.profile.done[1] })")
        check('parent.other_tab_does_not_close_it', st['screen'] == 'screenParent' and st['visible'] and st['done'], json.dumps(st))
        ctx.close()

    if want('nosound'):
        ctx, pg, errs = page_for(b, 'debug&noworld&voiced')
        pg.route('**/*.mp3', lambda r: r.abort())
        pg.evaluate("() => window.__parcours.start(12)")
        t0 = time.time()
        try:
            pg.wait_for_function("() => window.__parcours.noSound && document.querySelector('#noSoundDialog').open", timeout=8000)
            seconds = time.time() - t0
        except Exception:
            seconds = None
        st = pg.evaluate("""() => ({ diag: JSON.parse(localStorage.getItem('licorne.parcours.diag') || '[]').length,
          sound: JSON.parse(localStorage.getItem('licorne.parcours.sound') || '[]').length, log: window.__parcours.store.profile.log.length,
          skills: Object.keys(window.__parcours.store.profile.skills).length, paused: window.__parcours.paused })""")
        check('nosound.screen_within_3s', seconds is not None and seconds <= 3.5, f'{seconds} s')
        check('nosound.logged_for_parents', st['diag'] >= 1 and st['sound'] >= 2, json.dumps(st))
        check('nosound.nothing_recorded', st['log'] == 0 and st['skills'] == 0 and st['paused'], json.dumps(st))
        # a guess made in the background does nothing either
        pg.evaluate("() => window.__parcours.correct()")
        check('nosound.no_answer_while_waiting', pg.evaluate("() => window.__parcours.store.profile.log.length") == 0)
        pg.click('#noSoundRetry')
        time.sleep(1.5)
        check('nosound.retry_without_sound_stays', pg.evaluate("() => window.__parcours.noSound && document.querySelector('#noSoundDialog').open"))
        pg.unroute('**/*.mp3')
        pg.click('#noSoundRetry')
        try:
            pg.wait_for_function("() => !window.__parcours.noSound && !document.querySelector('#noSoundDialog').open", timeout=5000)
            back = ready(pg, 15)
        except Exception:
            back = False
        check('nosound.sound_back_resumes', back, 'the mission did not resume')
        if back:
            n0 = pg.evaluate("() => window.__parcours.store.profile.log.length")
            # wait for the instruction to be said with sound, then answer: this one counts
            pg.wait_for_function("() => !window.__parcours.talking", timeout=15000)
            fmt = pg.evaluate("() => window.__parcours.step().scored")
            pg.evaluate("() => window.__parcours.correct()")
            time.sleep(0.3)
            n1 = pg.evaluate("() => window.__parcours.store.profile.log.length")
            check('nosound.answers_count_again', (n1 == n0 + 1) if fmt else True, f'{n0} -> {n1}')
        # the house leaves the mission and keeps it
        pg.route('**/*.mp3', lambda r: r.abort())
        # a mission far from 12, so that its clips are not already decoded (a decoded clip still plays: that is sound)
        pg.evaluate("() => { window.__parcours.store.update(p => { p.current = null; }); window.__parcours.start(40); }")
        pg.wait_for_function("() => window.__parcours.noSound", timeout=8000)
        pg.click('#noSoundHome')
        pg.wait_for_function("document.body.dataset.pscreen === 'screenHome'")
        check('nosound.house_keeps_mission', pg.evaluate("() => window.__parcours.store.profile.current?.session.day") == 40 and not pg.evaluate("() => window.__parcours.paused"))
        check('nosound.no_errors', not errs, str(errs[:2]))
        ctx.close()

    if want('oldbrowser'):
        ctx, pg, errs = page_for(b, 'debug', init='delete window.HTMLDialogElement;', setup=False)
        time.sleep(1)
        st = pg.evaluate("() => ({ text: document.querySelector('#bootStatus').innerText, screen: document.body.dataset.pscreen || null })")
        check('oldbrowser.message_for_parents', 'trop ancien' in st['text'] and '15.4' in st['text'] and st['screen'] is None, json.dumps(st, ensure_ascii=False)[:200])
        ctx.close()
        ctx = b.new_context(viewport={'width': 390, 'height': 844})
        pg = ctx.new_page()
        pg.route('**/js/parcours/app.js*', lambda r: r.abort())
        pg.goto(f'{args.url}?debug&boottimeout=1500', wait_until='load')
        try:
            pg.wait_for_function("document.querySelector('#bootStatus').innerText.includes('ne se charge pas')", timeout=6000)
            ok = True
        except Exception:
            ok = False
        check('oldbrowser.never_waits_forever', ok and pg.locator('#bootStatus button').count() == 1)
        ctx.close()

    if want('gate'):
        ctx, pg, errs = page_for(b, vp=(320, 568))
        pg.click('#btnParent')
        pg.wait_for_selector('#gateDialog[open]')
        q = pg.evaluate("() => document.querySelector('.gate-q').textContent")
        check('gate.number_in_words', not re.search(r'\d', q), q)
        for d in '000':
            pg.click(f".gate-key:text-is('{d}')")
        check('gate.wrong_number_stays_closed', pg.evaluate("() => document.body.dataset.pscreen") == 'screenHome' and pg.evaluate("() => document.querySelector('#gateDialog').open"))
        for d in '000000':
            pg.click(f".gate-key:text-is('{d}')")
        check('gate.rests_after_three_wrong', '30 secondes' in pg.evaluate("() => document.querySelector('.gate-msg').textContent"))
        pg.evaluate("() => document.querySelector('#gateDialog').close()")
        ctx.close()
        ctx, pg, errs = page_for(b, vp=(320, 568))
        pg.evaluate("() => { window.__parcours.start(12); }")
        answer_n(pg, 8)
        quit_mission(pg)
        pass_gate(pg)
        bad, wide = [], []
        for t in ['week', 'settings']:
            pg.click(f'[data-ptab={t}]')
            time.sleep(0.3)
            txt = pg.evaluate("() => document.querySelector('#screenParent').innerText")
            bad += RAW.findall(txt)
            if pg.evaluate("() => document.documentElement.scrollWidth > innerWidth + 1"):
                wide.append(t)
        tabs = pg.evaluate("() => [...document.querySelectorAll('[data-ptab]')].every(b => { const r = b.getBoundingClientRect(); return r.right <= innerWidth && r.height >= 44; })")
        check('gate.parent_area_plain_french', not bad, str(bad[:5]))
        check('gate.tabs_fit_320', tabs and not wide, f'tabs visible {tabs}, wide {wide}')
        check('gate.no_errors', not errs, str(errs[:2]))
        ctx.close()

    if want('grown'):
        # « Lire avec un grand »: the child hears « Va chercher un grand »; the list opens behind the parents' gate (a
        # number in words); a wrong number keeps it closed; only ✓ marks (no ✗ in front of her); saved for the parents
        ctx, pg, errs = page_for(b, vp=(390, 844))
        pg.evaluate("() => window.__parcours.grown(12)")
        pg.wait_for_selector('#grownDialog[open]')
        st = pg.evaluate("""() => ({ gate: !!document.querySelector('#grownDialog .grown-gate .gate-box'), body: !document.querySelector('#grownDialog .grown-body').hidden,
          q: document.querySelector('#grownDialog .gate-q').textContent })""")
        type_gate(pg, '#grownDialog', wrong=True)
        still = pg.evaluate("() => document.querySelector('#grownDialog .grown-body').hidden")
        type_gate(pg, '#grownDialog')
        rows = pg.evaluate("() => [...document.querySelectorAll('#grownDialog .grown-row')].map(r => [...r.querySelectorAll('button')].map(b => b.textContent))")
        pg.click('#grownDialog .grown-row .grown-mark')
        pg.click('#grownDialog .grown-save')
        saved = pg.evaluate("() => window.__parcours.store.profile.adult.slice(-1)[0]")
        check('grown.behind_the_gate', st['gate'] and not st['body'] and not re.search(r'\d', st['q']) and still, json.dumps(st, ensure_ascii=False)[:200])
        check('grown.only_ticks', rows and all(r == ['✓'] for r in rows), str(rows[:3]))
        check('grown.saved_for_parents', saved and saved['day'] == 12 and saved['items'][0]['ok'] is True and all(x['ok'] in (True, None) for x in saved['items']), json.dumps(saved, ensure_ascii=False)[:200])
        # mission 99: the child is asked to fetch a grown-up; the list only opens behind the same gate
        pg.evaluate("() => window.__parcours.start(99)")
        for _ in range(40):
            ready(pg, 6)
            if pg.evaluate("() => window.__parcours.step()?.fmt") == 'HELDOUT':
                break
            pg.evaluate("() => window.__parcours.correct()")
        ready(pg, 6)
        before = pg.evaluate("() => ({ fmt: window.__parcours.step()?.fmt, list: !!document.querySelector('.p-held'), call: !!document.querySelector('#pActions .p-grownup') })")
        pg.click('#pActions .p-grownup')
        inline = pg.evaluate("() => !!document.querySelector('#pStim .gate-box.p-gate-inline .gate-key')")
        type_gate(pg, '#pStim')
        pg.wait_for_selector('.p-held')
        n0 = pg.evaluate("() => window.__parcours.store.profile.adult.length")
        pg.click('.p-held')
        pg.click('#pActions .p-adult-save')
        time.sleep(0.4)
        after = pg.evaluate("() => ({ n: window.__parcours.store.profile.adult.length, last: window.__parcours.store.profile.adult.slice(-1)[0], fmt: window.__parcours.step()?.fmt })")
        check('grown.mission99_hand_over_then_gate', before == {'fmt': 'HELDOUT', 'list': False, 'call': True} and inline, json.dumps(before))
        check('grown.mission99_saved', after['n'] == n0 + 1 and after['last'].get('heldout') == 'H7' and after['fmt'] != 'HELDOUT', json.dumps(after, ensure_ascii=False)[:200])
        check('grown.no_errors', not errs, str(errs[:2]))
        ctx.close()

    if want('backup'):
        ctx, pg, errs = page_for(b)
        pg.evaluate("() => window.__parcours.store.update(p => { for (let d = 1; d <= 7; d++) p.done[d] = { at: Date.now(), firstOk: d, scored: 10 }; p.stickers = [1, 2, 3]; })")
        exported = pg.evaluate("() => window.__parcours.store.export()")
        ctx.close()
        ctx, pg, errs = page_for(b)   # another device, another child
        pg.on('dialog', lambda d: d.accept())
        pass_gate(pg)
        pg.click('[data-ptab=settings]')
        pg.set_input_files('#parentImportFile', files=[{'name': 'paillette.json', 'mimeType': 'application/json', 'buffer': exported.encode('utf-8')}])
        try:
            pg.wait_for_function("() => Object.keys(window.__parcours.store.profile.done).length === 7", timeout=5000)
            ok = True
        except Exception:
            ok = False
        msg = pg.evaluate("() => document.querySelector('.p-backup [role=status]')?.textContent || ''")
        kept = pg.evaluate("() => JSON.parse(localStorage.getItem('licorne.parcours.v3.backups') || '[]').map(b => b.reason)")
        check('backup.import_restores_progress', ok and 'importée' in msg, msg)
        check('backup.previous_progress_kept', 'import' in kept, str(kept))
        check('backup.no_errors', not errs, str(errs[:2]))
        ctx.close()
    b.close()

print(json.dumps(results, ensure_ascii=False, indent=1))
if failures:
    print('\n'.join(['FAILED:'] + failures))
    raise SystemExit(1)
