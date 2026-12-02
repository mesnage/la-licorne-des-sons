"""Crawl of every child step of the 100 missions and the four workshops at five screen sizes (workstream A, UX req 1, 2, 5).

For every step, as the child sees it at rest:
  - targets: answers (choices, door signs with their door, the « choose » doors of spoken options) are at least 64 px,
    every other child target (corner buttons, speakers, arrows, stones, the bulb) at least 56 px, with 8 px between
    distinct targets; F3 tiles are at least 56 px tall and keep the word's font size when cued, lit and joined;
  - nothing hidden: every target and stimulus (word, sentence, slots, letter card, picture) is inside the viewport and
    not covered (elementFromPoint); words of up to nine graphemes fit their box;
  - voice matches screen: the step says something when it opens and when 👂 is touched, and what it says only talks
    about controls that are on screen (« boutons », « porte », « image », « pierres », « flèche », « pouce », livre/licorne);
  - answer area: doors pass, one place per format (doors or cards) at a given size, at most one switch per stop
    (steps with nothing to answer, such as explanations, have no answer area).

By default it crawls a representative sample: 25 missions spread over the seven worlds and every mission kind (first
missions, practice, contrast, function words, sentences, transfer, checkpoints, books, the longest words, fluency,
mission 99's adult check, mission 100) and the four workshops, at five sizes (about a quarter of the full run).
CRAWL=full (or --days 1-100) crawls all 100 missions (about 36 minutes on two CPUs).

    python3 tools/parcours/crawl-browser.py --url http://localhost:8781/parcours.html [--sizes 390x844] [--days 1-100]
        [--doors-days 3,12,30,45,60,99] [--no-doors] [--shots /tmp/crawl]
    CRAWL=full python3 tools/parcours/crawl-browser.py --url …
Exit code 1 when any check fails. Uses ?debug (window.__parcours), ?fast and the debug-only voice fixture ?voiced
(planned clips count as recorded and play as silence: the child's own flow while recordings wait; never without
?debug); the panel pass also uses ?noworld.
"""
import argparse, json, os, sys, time
from collections import defaultdict
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:8080/parcours.html')
ap.add_argument('--browser-path', default='/usr/bin/google-chrome')
ap.add_argument('--sizes', default='320x568,390x844,844x390,820x1180,1024x768')
# 25 missions: every world (3-5 each) and every kind; the longest words (51, 52, 76, 94); 99 (adult check), 100
SAMPLE = '1,2,4,12,14,15,23,25,27,30,36,41,44,51,52,56,58,60,68,76,80,94,97,99,100'
FULL = os.environ.get('CRAWL') == 'full'
ap.add_argument('--days', default='1-100' if FULL else SAMPLE)
ap.add_argument('--workshops', default='lettres,sons,mots,phrases')
ap.add_argument('--doors-days', default='3,12,30,45,60,99')
ap.add_argument('--no-doors', action='store_true')
ap.add_argument('--shots', default='')
args = ap.parse_args()
SIZES = [tuple(map(int, s.split('x'))) for s in args.sizes.split(',') if s]
DAYS = []
for part in filter(None, args.days.split(',')):
    lo, _, hi = part.partition('-')
    DAYS += list(range(int(lo), int(hi or lo) + 1))
WORKSHOPS = [w for w in args.workshops.split(',') if w]
if args.shots:
    os.makedirs(args.shots, exist_ok=True)

CRAWL_JS = r"""
() => {
  const P = window.__parcours;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const text = k => (P.content.captions && P.content.captions[k]) || '';
  const vis = e => { if (!e || !e.isConnected || e.closest('[hidden]') || e.closest('dialog:not([open])')) return false; const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const enabled = e => !e.disabled && !e.closest('[aria-hidden=true]');
  /* a door sign is one target with its painted door (the sign's ::after reaches down the door) */
  const box = e => { const r = e.getBoundingClientRect(); let b = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    if (e.matches('[data-road-door]:not(.p-voice)')) b.b += parseFloat(getComputedStyle(e).getPropertyValue('--door-reach')) || 0; return b; };
  const W = () => innerWidth, H = () => innerHeight;
  const inside = b => b.l >= -1 && b.t >= -1 && b.r <= W() + 1 && b.b <= H() + 1;
  const covered = e => { const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 24);
    if (x < 0 || y < 0 || x >= W() || y >= H()) return 'outside'; const h = document.elementFromPoint(x, y);
    if (!h || h === e || e.contains(h)) return null; return (h.id ? '#' + h.id : '') + (typeof h.className === 'string' ? '.' + h.className.split(' ')[0] : h.tagName); };
  const name = e => e.id ? '#' + e.id : (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ').filter(c => c.startsWith('p-') || c === 'node').slice(0, 2).join('.') : e.tagName) + (e.dataset.id ? `[${e.dataset.id}]` : '');

  function probe(where) {
    const s = P.step(), bad = [];
    const add = (kind, detail) => bad.push({ kind, fmt: s.fmt + (s.prompt && s.fmt === 'F2' ? '/' + s.prompt : ''), detail, where });
    const doors = [...document.querySelectorAll('[data-road-door]')].filter(vis);
    // ---------- targets
    const answers = [...document.querySelectorAll('#pChoices button.p-choice, #pChoices .p-pick, [data-road-door]:not(.p-voice)')].filter(vis).filter(enabled);
    const others = [...document.querySelectorAll('#btnPause, #btnReplay, #btnHelp, #pStim button, #pActions button, .p-hear, .p-stone')].filter(vis).filter(enabled)
      .filter(e => !answers.includes(e) && !e.closest('.gate-box'));
    const tiles = [...document.querySelectorAll('.p-tile')].filter(vis);
    const all = [...answers, ...others];
    for (const e of all) {
      const b = box(e), w = b.r - b.l, h = b.b - b.t, min = answers.includes(e) ? 64 : 56;
      if (w < min - 0.5 || h < min - 0.5) add('small', `${name(e)} ${Math.round(w)}x${Math.round(h)} < ${min}`);
      if (!inside(b)) add('offscreen', `${name(e)} ${Math.round(b.l)},${Math.round(b.t)},${Math.round(b.r)},${Math.round(b.b)}`);
      else { const c = covered(e); if (c) add('covered', `${name(e)} by ${c}`); }
    }
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], c = all[j];
      if (a.contains(c) || c.contains(a)) continue;
      const A = box(a), B = box(c);
      const g = Math.hypot(Math.max(0, Math.max(A.l, B.l) - Math.min(A.r, B.r)), Math.max(0, Math.max(A.t, B.t) - Math.min(A.b, B.b)));
      if (g < 7.5) add('gap', `${name(a)} / ${name(c)} ${Math.round(g)}px`);
    }
    // ---------- F3 tiles: tall enough, the word's size, inside their box
    if (tiles.length) {
      const word = tiles[0].closest('.p-word'), fs = getComputedStyle(word).fontSize;
      tiles.forEach(t => { const r = t.getBoundingClientRect();
        if (r.height < 55.5) add('tile', `tile ${t.textContent} ${Math.round(r.width)}x${Math.round(r.height)}`);
        if (getComputedStyle(t).fontSize !== fs) add('tile-font', `${t.className}: ${getComputedStyle(t).fontSize} vs ${fs}`);
        if (!inside(box(t))) add('offscreen', `tile ${t.textContent}`); else { const c = covered(t); if (c) add('covered', `tile ${t.textContent} by ${c}`); } });
    }
    // ---------- stimuli: whole and visible
    const stimuli = [...document.querySelectorAll('#pStim .p-read, #pStim .p-slots, #pStim .p-grapheme, #pStim .p-soundcard, #pStim .p-emoji.huge, #pStim .p-book-page, #pStim .p-story img, #pStim .p-vocab, #pStim .p-handover')].filter(vis);
    for (const e of stimuli) {
      const b = box(e);
      if (!inside(b)) add('offscreen', `stimulus ${name(e)} ${Math.round(b.l)},${Math.round(b.t)},${Math.round(b.r)},${Math.round(b.b)}`);
      else { const c = covered(e); if (c) add('covered', `stimulus ${name(e)} by ${c}`); }
    }
    document.querySelectorAll('#pStim .p-read .p-word:not(.p-sentence *), #pStim .p-grapheme > span').forEach(w => {
      const host = w.parentElement, cs = getComputedStyle(host), room = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (w.scrollWidth > room + 1) add('word-fit', `« ${w.textContent} » ${w.scrollWidth}px in ${Math.round(room)}px`); });
    document.querySelectorAll('#pStim .p-slot').forEach(sl => { if (sl.scrollWidth > sl.clientWidth + 2) add('slot-fit', `slot ${sl.textContent}`); });
    // ---------- voice matches the screen
    const said = P.said(), again = P.replaySaid();
    // a format heard before in the same session may open quietly (its full instruction was said the first time)
    if (!said.length && s.intro !== false) add('silent', 'nothing said when the step opens');
    if (!again.length) add('ear', '👂 says nothing');
    const words = [...said, ...again].filter(k => k.startsWith('PI:')).map(text).join(' ').toLowerCase();
    const has = sel => [...document.querySelectorAll(sel)].some(vis);
    const options = [...document.querySelectorAll('#pChoices .p-choice, [data-road-door]')].filter(vis);
    const rules = [
      [/\bboutons?\b/, () => options.length > 0 || has('#pStim .p-listen, #pActions .p-listen'), 'boutons'],
      [/trois boutons/, () => options.length === 3, 'trois boutons'],
      [/\bportes?\b/, () => doors.length > 0 || has('#pChoices .p-pick'), 'porte'],
      [/\bimages?\b/, () => has('#pChoices .p-pic, [data-road-door].p-pic'), 'image'],
      [/\bpierres?\b/, () => has('.p-stone'), 'pierres'],
      [/\bflèche\b/, () => has('.p-arrow'), 'flèche'],
      [/\bpouce\b/, () => options.some(o => /👍|👎/.test(o.textContent)), 'pouce'],
      [/touche le livre/, () => options.some(o => o.textContent.includes('📖')), 'livre'],
      [/haut-parleur/, () => has('.p-hear, .p-listen'), 'haut-parleur'],
    ];
    for (const [re, ok, label] of rules) if (re.test(words) && !ok()) add('voice', `says « ${label} » but the screen has none`);
    // nothing to answer (explanation, word of the day, a page read alone, the adult's check): no answer area
    const region = doors.length ? 'top' : options.length ? 'bottom' : ['MODEL', 'VOCAB', 'READ', 'BOOK', 'HELDOUT'].includes(s.fmt) ? 'none' : 'panel';
    return { fmt: s.fmt, prompt: s.prompt, stop: s.stop, region, bad };
  }

  async function f3States(where) {
    const s = P.step(), bad = [], tiles = [...document.querySelectorAll('.p-tile')];
    const fs = () => getComputedStyle(document.querySelector('#pStim .p-word')).fontSize;
    const check = state => tiles.forEach(t => { if (getComputedStyle(t).fontSize !== fs()) bad.push({ kind: 'tile-font', fmt: 'F3', detail: `${state}: ${t.textContent} ${getComputedStyle(t).fontSize} vs ${fs()}`, where }); });
    if (tiles.length > 1) { tiles[1].click(); await frame(); check('mis-tap'); }
    for (const t of tiles) { t.click(); await sleep(5); await frame(); check('lit'); }
    await sleep(30); await frame(); check('joined');
    if (!document.querySelector('#pStim .p-word.joined')) bad.push({ kind: 'tile', fmt: 'F3', detail: 'word not joined after touching every tile', where });
    return bad;
  }

  const ready = () => { const r = P.run; return !!(r && r.session.steps[r.index] && !r.locked && !window.__parcours.run?.walking && (document.querySelector('#pStim').children.length || document.querySelector('#pActions').children.length || document.querySelector('#pChoices').children.length)); };
  window.__crawl = async (kind, arg, label) => {
    if (kind === 'mission') P.start(arg);
    else document.querySelector(`[data-workshop="${arg}"]`).click();
    // B1: with the painted world, the first item is measured once the world is in place (a question shown on cards while
    // it loads moves onto the doors by design: app.js sceneArrived); ?noworld has no scene to wait for
    if (!location.search.includes('noworld')) for (let t = 0; t < 20000 && !(P.worldReady && P.sceneHere); t += 50) await sleep(50);
    const steps = [];
    for (let guard = 0; guard < 220 && document.body.dataset.pscreen === 'screenMission'; guard++) {
      let t = 0; while (!ready() && t < 15000 && document.body.dataset.pscreen === 'screenMission') { await sleep(10); t += 10; }
      if (!ready()) break;
      await frame(); await sleep(10);
      // door signs fly in (.45 s): measure them at rest
      for (let w = 0; w < 100 && document.getAnimations().some(a => a.playState === 'running' && a.effect?.target?.closest?.('[data-road-door]')); w++) await sleep(20);
      const where = `${label}#${P.run.index}`;
      const r = probe(where);
      if (r.fmt === 'F3') r.bad.push(...await f3States(where));
      steps.push(r);
      P.correct();
      await sleep(5);
    }
    return { end: document.body.dataset.pscreen, steps };
  };
}
"""

failures, report = [], {}


def setup(b, vp, query):
    ctx = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, has_touch=True, is_mobile=vp[0] < 900)
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(f'{args.url}?{query}', wait_until='networkidle')
    pg.evaluate('() => localStorage.clear()')
    pg.reload(wait_until='networkidle')
    pg.evaluate("() => document.querySelector('#setupStart').click()")
    time.sleep(0.3)
    pg.evaluate("() => window.__parcours.store.update(p => { p.welcomed = true; p.demoDone = true; p.helpHinted = true; p.settings.limit = 999; })")
    pg.evaluate(CRAWL_JS)
    return ctx, pg, errs


def crawl(pg, kind, arg, label):
    if kind == 'workshop':
        pg.evaluate("() => { window.__parcours.store.update(p => { p.current = null; for (let d = 1; d <= 30; d++) p.done[d] = p.done[d] || { at: Date.now(), placed: true }; }); document.querySelector('#endHouse').click(); }")
        time.sleep(0.8)
    return pg.evaluate('([k, a, l]) => window.__crawl(k, a, l)', [kind, arg, label])


def summarise(tag, runs, errs, need_end=True):
    bad = defaultdict(list)
    n = 0
    for label, r in runs:
        n += len(r['steps'])
        if need_end and r['end'] != 'screenEnd':
            bad[('stuck', '-')].append(f"{label} stopped on {r['end']} after {len(r['steps'])} steps")
        for s in r['steps']:
            for x in s['bad']:
                bad[(x['kind'], x['fmt'])].append(f"{x['where']}: {x['detail']}")
    if errs:
        bad[('pageerror', '-')].extend(errs[:3])
    report[tag] = {'steps': n, 'problems': {f'{k}:{f}': len(v) for (k, f), v in sorted(bad.items())}}
    print(f'== {tag}: {n} steps, {sum(len(v) for v in bad.values())} problems', flush=True)
    for (k, f), v in sorted(bad.items()):
        failures.append(f'{tag} {k} {f} ×{len(v)}: ' + ' | '.join(v[:3]))
        print(f'   {k} {f} ×{len(v)}: ' + ' | '.join(v[:3])[:400], flush=True)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=args.browser_path, args=['--autoplay-policy=no-user-gesture-required'])
    t0 = time.time()
    # 1. panel pass: every mission and workshop, answers as cards (also the layout when the painted world cannot load)
    for vp in SIZES:
        ctx, pg, errs = setup(b, vp, 'debug&fast&noworld&voiced')
        runs = []
        for d in DAYS:
            runs.append((f'M{d}', crawl(pg, 'mission', d, f'M{d}')))
            if args.shots and d in (52, 76):
                pg.screenshot(path=f'{args.shots}/crawl-{vp[0]}x{vp[1]}-m{d}.png')
        for w in WORKSHOPS:
            runs.append((f'A-{w}', crawl(pg, 'workshop', w, f'A-{w}')))
        summarise(f'panel {vp[0]}x{vp[1]}', runs, errs)
        ctx.close()
    # 2. doors pass: the painted world on, the answers on the crossroads doors where the screen has room
    if not args.no_doors:
        ddays = [int(x) for x in args.doors_days.split(',') if x]
        for vp in SIZES:
            ctx, pg, errs = setup(b, vp, 'debug&fast&voiced')
            # the painted world loads once (in play the first card waits for it): start a mission and wait for it
            pg.evaluate('() => window.__parcours.start(1)')
            for _ in range(100):
                if pg.evaluate('() => window.__parcours.worldReady'):
                    break
                time.sleep(0.1)
            runs = []
            # narrow phones (< 360 px) never get doors (cards, as in the panel pass). Sideways phones DO have doors
            # since UX r3 (item 9: a smaller Paillette, the word under the doors); B1: they are crawled like the others
            # (their taps are checked for real by tools/parcours/door-taps-browser.py)
            fits = vp[0] >= 360
            for d in (ddays if fits or FULL else ddays[1::4]):
                r = crawl(pg, 'mission', d, f'M{d}')
                runs.append((f'M{d}', r))
            summarise(f'doors {vp[0]}x{vp[1]}', runs, errs)
            # one place per format at a given size
            places = defaultdict(set)
            switches = []
            for label, r in runs:
                prev, count = None, defaultdict(int)
                for s in r['steps']:
                    key = s['fmt'] + ('/' + s['prompt'] if s['fmt'] == 'F2' and s['prompt'] == 'f2_syll' else '')
                    if s['region'] == 'none':
                        continue
                    if s['region'] != 'panel':
                        places[key].add(s['region'])
                    side = 'top' if s['region'] == 'top' else 'bottom'
                    if prev and prev[0] == s['stop'] and prev[1] != side:
                        count[s['stop']] += 1
                    prev = (s['stop'], side)
                switches.append(max(count.values() or [0]))
            mixed = {k: sorted(v) for k, v in places.items() if len(v) > 1}
            report[f'doors {vp[0]}x{vp[1]}']['places'] = {k: sorted(v) for k, v in places.items()}
            report[f'doors {vp[0]}x{vp[1]}']['max_switches_per_stop'] = max(switches or [0])
            if mixed:
                failures.append(f'doors {vp[0]}x{vp[1]} formats in two places: {mixed}')
            if max(switches or [0]) > 1:
                failures.append(f'doors {vp[0]}x{vp[1]}: the answers change place {max(switches)} times in one stop (at most once)')
            if args.shots:
                pg.screenshot(path=f'{args.shots}/crawl-doors-{vp[0]}x{vp[1]}.png')
            ctx.close()
    report['seconds'] = round(time.time() - t0)
    b.close()

print(json.dumps(report, ensure_ascii=False, indent=1))
if failures:
    print('FAILED:')
    for f in failures:
        print(' -', f[:600])
    sys.exit(1)
print('CRAWL OK')
