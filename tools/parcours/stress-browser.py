"""Stress test of parcours.html in a real browser (Playwright + Chrome): interruptions at the worst moment, clumsy
taps, reloads, missing audio, blocked storage, five screen sizes with a check that every button can really be
tapped, a rotation in the middle of a question, and a fast run of all 100 missions.

python3 tools/parcours/stress-browser.py --url http://localhost:8080/parcours.html [--only pause,layout] [--days 1-100]
Exit code 1 when any check fails. Uses the ?debug hook (window.__parcours); ?fast skips speech and waits; the debug-only
voice fixture ?voiced plays as the child while recordings wait (planned clips count as recorded and are silent;
&unvoiced=KEY keeps a clip missing, so a mission is locked on purpose).
"""
import argparse, json, random, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

CONTENT = json.loads((Path(__file__).resolve().parents[2] / 'content/parcours/parcours-v3.json').read_text(encoding='utf-8'))

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/parcours.html')
ap.add_argument('--browser-path', default='/usr/bin/google-chrome')
ap.add_argument('--only', default='')
ap.add_argument('--days', default='1-100')
ap.add_argument('--shots', default='')
args = ap.parse_args()
ONLY = set(filter(None, args.only.split(',')))
results, failures = {}, []


def check(name, ok, detail=''):
    results[name] = 'ok' if ok else f'FAIL {detail}'
    if not ok:
        failures.append(f'{name}: {detail}')


def page_for(b, vp=(390, 844), query='debug&voiced', setup=True, init=None):
    ctx = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, has_touch=True, is_mobile=vp[0] < 900)
    if init:
        ctx.add_init_script(init)
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(f'{args.url}?{query}', wait_until='networkidle')
    if setup:
        pg.evaluate("() => { document.querySelector('#setupStart').click(); }")
        time.sleep(0.3)
    return ctx, pg, errs


def ready(pg, t=10):
    """Waits until a question is on screen (not a stop card, not feedback)."""
    for _ in range(int(t / 0.1)):
        if pg.evaluate("() => { const r = window.__parcours.run; return !!(r && r.session.steps[r.index] && !r.locked && !document.querySelector('.p-stopcard') && document.querySelector('#pStim').children.length) }"):
            return True
        time.sleep(0.1)
    return False


def to_choice_step(pg):
    for _ in range(40):
        ready(pg)
        if pg.evaluate("() => { const s = window.__parcours.step(); return !!(s && s.scored && s.options && s.options.length > 1) }"):
            return True
        pg.evaluate("() => window.__parcours.correct()")
        time.sleep(0.3)
    return False


def idx(pg):
    return pg.evaluate("() => window.__parcours.run ? window.__parcours.run.index : null")


def want(name):
    return not ONLY or name in ONLY


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=args.browser_path, args=['--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info', '--js-flags=--expose-gc'])

    if want('pause'):
        # pause in the middle of the praise: nothing moves until Continuer, then exactly one step
        ctx, pg, errs = page_for(b)
        pg.evaluate("() => window.__parcours.start(45)")
        to_choice_step(pg)
        i0 = idx(pg)
        pg.evaluate("() => { window.__parcours.correct(); setTimeout(() => document.querySelector('#btnPause').click(), 120); }")
        time.sleep(2.5)
        check('pause.frozen_during_praise', idx(pg) == i0 and pg.evaluate("() => document.querySelector('#pauseDialog').open"), f'index {i0}->{idx(pg)}')
        pg.click('#pauseResume')
        time.sleep(3)
        check('pause.resume_advances_once', idx(pg) == i0 + 1, f'index {i0}->{idx(pg)}')
        # Escape on the pause screen = Continuer
        ready(pg)
        pg.click('#btnPause'); time.sleep(0.3); pg.keyboard.press('Escape'); time.sleep(0.4)
        check('pause.escape_resumes', not pg.evaluate("() => window.__parcours.paused") and not pg.evaluate("() => document.querySelector('#pauseDialog').open"))
        # Back in a mission pauses and stays in the mission
        pg.go_back(); time.sleep(0.6)
        check('pause.back_pauses', pg.evaluate("() => document.body.dataset.pscreen === 'screenMission' && document.querySelector('#pauseDialog').open"))
        pg.click('#pauseResume'); time.sleep(0.3)
        # leaving the app pauses
        pg.evaluate("() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }")
        time.sleep(0.3)
        check('pause.hidden_pauses', pg.evaluate("() => window.__parcours.paused && document.querySelector('#pauseDialog').open"))
        pg.evaluate("() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }")
        time.sleep(0.3)
        check('pause.still_paused_on_return', pg.evaluate("() => window.__parcours.paused"))
        # quit in the middle of the praise: no error, home, progress kept
        pg.click('#pauseResume'); ready(pg); to_choice_step(pg)
        i1 = idx(pg)
        pg.evaluate("() => { window.__parcours.correct(); setTimeout(() => document.querySelector('#btnPause').click(), 120); }")
        time.sleep(0.5); pg.click('#pauseQuit'); time.sleep(2.5)
        cur = pg.evaluate("() => window.__parcours.store.profile.current")
        check('pause.quit_during_praise', not errs and pg.evaluate("() => document.body.dataset.pscreen") == 'screenHome' and cur and cur['index'] >= i1, f'errors {errs[:2]}')
        # back in: same item, its first answer not recorded twice
        logged = pg.evaluate("() => window.__parcours.store.profile.log.length")
        pg.evaluate("() => document.querySelector('#btnContinue').click()"); ready(pg)
        pg.evaluate("() => window.__parcours.correct()"); time.sleep(1.5)
        after = pg.evaluate("() => window.__parcours.store.profile.log.length")
        check('pause.no_double_record_after_quit', after - logged <= 1, f'{after - logged} new records')
        ctx.close()

    if want('taps'):
        ctx, pg, errs = page_for(b)
        pg.evaluate("() => window.__parcours.start(45)")
        to_choice_step(pg)
        n0 = pg.evaluate("() => window.__parcours.store.profile.log.length")
        pg.evaluate("""() => { const s = window.__parcours.step(); s.options.filter(o => o.id !== s.answer)
            .forEach(o => document.querySelector(`[data-id="${CSS.escape(o.id)}"]`).click()); }""")
        time.sleep(0.2)
        st = pg.evaluate("() => ({ tries: window.__parcours.run.tries, logged: window.__parcours.store.profile.log.length })")
        check('taps.two_quick_misses_count_once', st['tries'] == 1 and st['logged'] - n0 == 1, json.dumps(st))
        # a missed item comes back once, never twice
        time.sleep(1.2)
        pg.evaluate("() => window.__parcours.wrong()"); time.sleep(2.5)
        steps = pg.evaluate("() => window.__parcours.run.session.steps.length")
        retry_at = pg.evaluate("() => window.__parcours.run.session.steps.findIndex(s => s.retry)")
        while True:
            ready(pg)
            if idx(pg) >= retry_at:
                break
            pg.evaluate("() => window.__parcours.correct()"); time.sleep(0.4)
        pg.evaluate("() => window.__parcours.wrong()"); time.sleep(1.2); pg.evaluate("() => window.__parcours.wrong()"); time.sleep(2.5)
        st2 = pg.evaluate("() => ({ n: window.__parcours.run.session.steps.length, retries: window.__parcours.run.session.steps.filter(s => s.retry).map(s => s.id), i: window.__parcours.run.index })")
        check('taps.retry_not_requeued', st2['n'] == steps, f'{steps} -> {json.dumps(st2)} retry_at {retry_at}')
        # taps on the panel during a walk do nothing
        check('taps.no_errors', not errs, str(errs[:2]))
        ctx.close()

    if want('reload'):
        ctx, pg, errs = page_for(b)
        pg.evaluate("() => window.__parcours.start(45)")
        random.seed(3)
        bad = []
        for k in range(5):
            for _ in range(random.randint(2, 6)):
                ready(pg); pg.evaluate("() => window.__parcours.correct()"); time.sleep(0.35)
            ready(pg)
            before = pg.evaluate("() => ({ i: window.__parcours.run.index, c: window.__parcours.run.crystals })")
            pg.reload(wait_until='networkidle'); time.sleep(0.4)
            pg.evaluate("() => document.querySelector('#btnContinue').click()"); ready(pg)
            after = pg.evaluate("() => ({ i: window.__parcours.run.index, c: window.__parcours.run.crystals })")
            if before != after:
                bad.append((before, after))
        check('reload.exact_resume_x5', not bad and not errs, f'{bad[:2]} {errs[:2]}')
        ctx.close()

    if want('failures'):
        # no audio at all (network refuses every mp3): the mission waits on the « pas de son » screen, records nothing,
        # and goes on to its end once the sound is back
        ctx, pg, errs = page_for(b, query='debug&noworld&voiced')
        pg.route('**/*.mp3', lambda r: r.abort())
        pg.evaluate("() => window.__parcours.start(12)")
        try:
            pg.wait_for_function("() => window.__parcours.noSound && document.querySelector('#noSoundDialog').open", timeout=6000)
            waiting = True
        except Exception:
            waiting = False
        logged = pg.evaluate("() => window.__parcours.store.profile.log.length")
        check('failures.no_audio_waits', waiting and logged == 0, f'screen {waiting}, {logged} answers recorded')
        pg.unroute('**/*.mp3')
        pg.click('#noSoundRetry')
        for _ in range(160):
            if pg.evaluate("() => document.body.dataset.pscreen") == 'screenEnd':
                break
            # still waiting (a retry may be in progress): tap « try again » only while the screen is really open
            if pg.evaluate("() => window.__parcours.noSound"):
                pg.evaluate("() => { const d = document.querySelector('#noSoundDialog'); if (d.open && !d.classList.contains('trying')) document.querySelector('#noSoundRetry').click(); }")
                time.sleep(0.8); continue
            if ready(pg, 6):
                pg.evaluate("() => window.__parcours.correct()")
            time.sleep(0.3)
        check('failures.sound_back_mission_ends', pg.evaluate("() => document.body.dataset.pscreen") == 'screenEnd' and not errs, str(errs[:2]))
        ctx.close()
        # storage that refuses every write: playable, and the adult is told
        block = "Storage.prototype.setItem = function () { throw new DOMException('quota', 'QuotaExceededError'); };"
        ctx, pg, errs = page_for(b, init=block)
        check('failures.storage_warning_shown', pg.evaluate("() => !document.querySelector('#homeStorage').hidden"))
        pg.evaluate("() => window.__parcours.start(3)")
        for _ in range(60):
            if pg.evaluate("() => document.body.dataset.pscreen") == 'screenEnd':
                break
            if ready(pg, 6):
                pg.evaluate("() => window.__parcours.correct()")
            time.sleep(0.3)
        check('failures.storage_blocked_playable', pg.evaluate("() => document.body.dataset.pscreen") == 'screenEnd' and not errs, str(errs[:2]))
        ctx.close()

    if want('layout'):
        probe = """() => {
          const W = innerWidth, H = innerHeight, out = [], step = window.__parcours.step();
          const sel = '#pChoices .p-choice, #pActions button, .p-stone, #btnHelp, #btnReplay, #btnPause, .p-listen';
          document.querySelectorAll(sel).forEach(b => {
            if (b.hidden || b.disabled) return;
            const r = b.getBoundingClientRect(); if (!r.width || !r.height) return;
            const name = (step ? step.fmt : '-') + ':' + (b.dataset.id || b.id || b.className.split(' ')[0]);
            if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) { out.push(name + ':off-screen'); return; }
            if (r.width < 44 || r.height < 44) out.push(name + `:small ${Math.round(r.width)}x${Math.round(r.height)}`);
            const x = Math.min(W - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(H - 1, Math.max(0, r.top + r.height / 2));
            const hit = document.elementFromPoint(x, y);
            if (!hit || !(hit === b || b.contains(hit))) out.push(name + ':covered by ' + (hit ? (hit.id || hit.className || hit.tagName) : 'nothing'));
          });
          return out;
        }"""
        for vp in [(320, 568), (390, 844), (844, 390), (768, 1024), (1024, 768)]:
            ctx, pg, errs = page_for(b, vp)
            pg.evaluate("() => window.__parcours.start(45)")
            bad = set(); n = 0
            for _ in range(60):
                if pg.evaluate("() => document.body.dataset.pscreen") == 'screenEnd':
                    break
                if not ready(pg, 8):
                    continue
                time.sleep(0.5)  # door signs settle
                bad.update(pg.evaluate(probe)); n += 1
                if args.shots and n in (2, 12, 24):
                    pg.screenshot(path=f'{args.shots}/stress-{vp[0]}x{vp[1]}-{n}.png')
                pg.evaluate("() => window.__parcours.correct()")
                time.sleep(0.3)
            check(f'layout.{vp[0]}x{vp[1]}', not bad and not errs and n > 20, f'{n} steps; ' + '; '.join(sorted(bad)[:6]) + str(errs[:1]))
            ctx.close()
        # rotation in the middle of a door question: the answers stay tappable both ways
        ctx, pg, errs = page_for(b, (390, 844))
        pg.evaluate("() => window.__parcours.start(45)")
        to_choice_step(pg); time.sleep(1)
        pg.set_viewport_size({'width': 844, 'height': 390}); time.sleep(1)
        side = pg.evaluate(probe)
        pg.set_viewport_size({'width': 390, 'height': 844}); time.sleep(1)
        back = pg.evaluate(probe)
        pg.evaluate("() => window.__parcours.correct()"); time.sleep(1.5)
        check('layout.rotation', not side and not back and not errs, f'{side[:3]} {back[:3]} {errs[:1]}')
        ctx.close()

    if want('nav'):
        # a double tap on « Continuer » starts one mission, not two
        ctx, pg, errs = page_for(b)
        pg.evaluate("() => { const c = document.querySelector('#btnContinue'); c.click(); c.click(); }")
        time.sleep(1)
        check('nav.double_tap_one_mission', pg.evaluate("() => window.__parcours.begins") == 1, str(pg.evaluate("() => window.__parcours.begins")))
        # the same game open in a second tab: the first one notices instead of overwriting progress
        pg2 = ctx.new_page(); pg2.goto(f'{args.url}?debug&voiced', wait_until='networkidle'); time.sleep(0.5)
        ready(pg)
        pg2.evaluate("() => window.__parcours.store.update(p => { p.stickers.push(99); })")
        time.sleep(0.8)
        check('nav.second_tab_pauses_first', pg.evaluate("() => window.__parcours.paused && document.querySelector('#pauseDialog').open"))
        pg.click('#pauseQuit'); time.sleep(0.5)
        check('nav.second_tab_state_reloaded', pg.evaluate("() => window.__parcours.store.profile.stickers.includes(99)"))
        check('nav.no_errors', not errs, str(errs[:2]))
        ctx.close()
        # the real guard, deterministic whatever is recorded today: every planned clip counts as recorded except one
        # clip first needed by mission 12 (its title). The child's profile (no test mode) can play mission 11 but not
        # mission 12, by the home button, the map or a direct start (begin() checks the built session again).
        t12 = CONTENT['missions'][11]['titleAudio']
        title12 = next(k for k in (t12 if isinstance(t12, list) else [t12]) if isinstance(k, str) and k.startswith('PT:'))
        ctx, pg, errs = page_for(b, query=f'debug&fast&noworld&voiced&unvoiced={title12}')
        pg.evaluate("() => { window.__parcours.store.update(p => { p.current = null; for (let d = 1; d < 12; d++) p.done[d] = { at: Date.now(), placed: true }; }); document.querySelector('[data-home]').click(); }")
        time.sleep(0.5)
        g = pg.evaluate("""() => ({ lock: window.__parcours.voice().lockedFrom, test: window.__parcours.testOn, off: document.querySelector('#btnContinue').disabled,
          note: document.querySelector('#homeAudio').hidden ? '' : document.querySelector('#homeAudio').textContent,
          node12: [...document.querySelectorAll('#homeMap .node')][11].disabled, node11: [...document.querySelectorAll('#homeMap .node')][10].disabled,
          begins: window.__parcours.begins })""")
        pg.evaluate("() => window.__parcours.start(12)")
        time.sleep(0.5)
        refused = pg.evaluate("""() => ({ screen: document.body.dataset.pscreen, begins: window.__parcours.begins, current: window.__parcours.store.profile.current,
          diag: JSON.parse(localStorage.getItem('licorne.parcours.diag') || '[]').some(d => /voix manquantes/.test(d.msg || d.text || JSON.stringify(d))) })""")
        pg.evaluate("() => window.__parcours.start(11)")
        time.sleep(0.5)
        opened = pg.evaluate("() => ({ screen: document.body.dataset.pscreen, day: window.__parcours.run?.session.day })")
        check('nav.missing_voices_block_start', g['lock'] == 12 and not g['test'] and g['off'] and g['node12'] and not g['node11']
              and 'pas encore enregistrées' in g['note'] and 'python3' not in g['note']
              and refused['screen'] == 'screenHome' and refused['begins'] == g['begins'] and refused['current'] is None and refused['diag']
              and opened == {'screen': 'screenMission', 'day': 11}, json.dumps([g, refused, opened], ensure_ascii=False)[:400])
        ctx.close()

    if want('memory'):
        # eight missions in a row with the painted world: one scene, bounded memory
        ctx, pg, errs = page_for(b)
        heap = []
        for d in [3, 12, 20, 33, 45, 58, 71, 88]:
            pg.evaluate(f"() => window.__parcours.start({d})")
            for _ in range(3):
                ready(pg); pg.evaluate("() => window.__parcours.correct()"); time.sleep(0.4)
            pg.evaluate("() => { document.querySelector('#btnPause').click(); document.querySelector('#pauseQuit').click(); }")
            time.sleep(0.6)
            heap.append(pg.evaluate("() => { if (window.gc) { gc(); gc(); } return performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : 0; }"))
        frames = pg.evaluate("() => document.querySelectorAll('#pWorld iframe').length")
        results['memory.heap_mb'] = heap
        check('memory.one_scene', frames <= 1, f'{frames} iframes')
        # after a forced garbage collection, eight missions must not keep growing the heap
        check('memory.heap_bounded', heap[-1] - heap[1] < 25, f'{heap}')
        check('memory.no_errors', not errs, str(errs[:2]))
        ctx.close()

    if want('all'):
        # every mission once, fast (no speech, no world): one deliberate miss per mission
        lo, _, hi = args.days.partition('-')
        days = range(int(lo), int(hi or lo) + 1)
        # as the child (voice fixture: every planned clip counts as recorded), so the child's own guard and flow run
        ctx, pg, errs = page_for(b, query='debug&fast&noworld&voiced')
        broken = []
        t0 = time.time()
        for d in days:
            pg.evaluate(f"() => window.__parcours.start({d})")
            missed, guard = False, 0
            while pg.evaluate("() => document.body.dataset.pscreen") == 'screenMission' and guard < 160:
                guard += 1
                if not ready(pg, 4):
                    continue
                if not missed and pg.evaluate("() => { const s = window.__parcours.step(); return !!(s.scored && s.options && s.options.length > 1) }"):
                    pg.evaluate("() => window.__parcours.wrong()"); missed = True; time.sleep(0.05)
                    continue
                pg.evaluate("() => window.__parcours.correct()")
            if pg.evaluate("() => document.body.dataset.pscreen") != 'screenEnd' or errs:
                broken.append((d, pg.evaluate("() => window.__parcours.step()?.fmt || null"), errs[:1]))
                errs.clear()
        check('all.missions_complete', not broken, f'{broken[:5]}')
        results['all.seconds'] = round(time.time() - t0)
        ctx.close()
    b.close()

print(json.dumps(results, ensure_ascii=False, indent=1))
if failures:
    print('\n'.join(['FAILED:'] + failures))
    sys.exit(1)
