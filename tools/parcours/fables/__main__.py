# -*- coding: utf-8 -*-
"""python3 tools/parcours/fables [status | check [N] | show N | plan N]

  status (default)  the ten fables: written or skeleton, episodes, album pages, pictures
  check [N]         the generic fable rules of fable N (all by default), in a second: errors E, warnings W.
                    Reads the missions from the built content (content/parcours/parcours-v3.json, or PARCOURS_CONTENT).
                    The full check is the dry-run build: python3 tools/parcours/build_runtime.py --dry-run
  show N            fable N as the child meets it: per mission the title, hook, second line, story + coda (characters,
                    words), question and answers, the lines she reads (kept / new, decodable day), then the album
  plan N            what fable N must carry: per mission the bible's plan (PLAN), the mission's sound, what she reads
                    there (the episode must tell those sentences and words), the word of the day (in the episode) and
                    the earlier words of the day to bring back (each comes back in two later stories); then ALBUM_PLAN
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import fables as FB  # noqa: E402
from segment import available_day  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
CONTENT = os.environ.get('PARCOURS_CONTENT') or os.path.join(ROOT, 'content', 'parcours', 'parcours-v3.json')


def missions():
    c = json.load(open(CONTENT, encoding='utf-8'))
    return {m['day']: {'day': m['day'], 'kind': m['kind'], 'new': m.get('new'), 'story': [x['t'] for x in m['story']],
                       'words': [w['t'] for w in m['words']], 'pseudo': [w['t'] for w in m['pseudo']],
                       'vocab': (m.get('vocab') or {}).get('w')} for m in c['missions']}


def duties(m):
    """Words of the day: each is in its own mission's narration and comes back in two later narrations (validate.py).
    In the fable layer (the other written fables in place), which words must this fable's episodes carry?
    Returns {day: [(word, why)]}."""
    os.environ['PARCOURS_STORIES'] = 'fables'
    import stories_v2 as S
    lo, hi = m.FABLE['days']
    out = {d: [(S.STORIES[d]['vocab'][0], 'word of the day')] for d in range(lo, hi + 1)}
    for e in range(1, hi + 1):
        # Fables F1: in the fable layer only the fables' own words (episode `vocab`) must come back twice
        if e not in S.FABLE_VOCAB:
            continue
        later = S.reuses(e)
        outside = [x for x in later if not lo <= x <= hi]
        need = 2 - len(outside) if e <= 98 else 0
        if need > 0 and (e >= lo or any(lo <= x <= hi for x in later)):
            first = max(e + 1, lo)
            out.setdefault(first, []).append((S.STORIES[e]['vocab'][0], f'word of M{e}: bring it back in {need} episode(s) after M{e}'
                                               + (f' (Paillette brought it back in {[x for x in later if lo <= x <= hi]})' if any(lo <= x <= hi for x in later) else '')))
    return out


words = lambda s: [t for t in s.split() if re.search(r'\w', t)]
args = sys.argv[1:] or ['status']
cmd = args[0]
n = int(args[1]) if len(args) > 1 else None

if cmd == 'status':
    for m in FB.MODULES:
        f = m.FABLE
        try:
            import fable_art
            art = fable_art.BY_N.get(f['n'])
            pics = len(art.PAGES) if art else 0
        except Exception:
            pics = '?'
        al = getattr(m, 'ALBUM', None)
        print(f"{f['n']:>2}. {f['title']:<58} M{f['days'][0]:>3}-{f['days'][1]:<3} {f['habitat']:<8} "
              f"{'written ' if FB.filled(m) else 'skeleton'}  episodes {len(m.EPISODES):>2}/10  album {len(al['pages']) if al else 0} p.  pictures {pics}")
elif cmd == 'check':
    errs, warns = FB.checks(missions(), available_day, only=n, with_warnings=True)
    for w in warns:
        print('  W', w)
    for e in errs:
        print('  E', e)
    print(f"fables check{f' (fable {n})' if n else ''}: {len(errs)} error(s), {len(warns)} warning(s)")
    sys.exit(1 if errs else 0)
elif cmd == 'show':
    m, ms = FB.BY_N[n], missions()
    f = m.FABLE
    print(f"# Fable {n} — {f['title']} (missions {f['days'][0]}-{f['days'][1]}, {f['habitat']}) — cast: "
          + ', '.join(f'{c[0]} ({c[3] if len(c) > 3 else "?"})' for c in f['cast']))
    if not FB.filled(m):
        print('skeleton: no episode yet (python3 tools/parcours/fables plan %d)' % n)
    for d in sorted(m.EPISODES):
        e, mm = m.EPISODES[d], ms[d]
        nar = FB.narration(m, d)
        print(f"\n## M{d} · {mm['kind']}{' ' + str(mm['new']) if mm['kind'] == 'NEW' else ''} · « {e['title']} »")
        print(f"  hook   {e['hook']}\n  frame  {e['frame']}")
        print(f"  story  ({len(nar)} c, {len(words(nar))} w) {e['story']}" + (f"\n  coda   {e['coda']}" if e.get('coda') else ''))
        if e.get('bridge'):
            print(f"  bridge {e['bridge']}")
        print(f"  Q [{e['qtype']}] {e['q']}  ✓ {e['a']} {e['pics']['a']}  ✗ " + ' / '.join(f'{x} {p}' for x, p in zip(e['foils'], e['pics']['foils'])))
        own = set(mm['story'])
        print(f"  she reads (mission's own): {' · '.join(mm['story']) or '—'}")
        for line in e.get('read') or []:
            late = max([available_day(t) for t in re.findall(r"[\wÀ-ÿœ']+", line.replace('+', ''))] or [0])
            print(f"  fable line: « {line} » — {'kept (already read that day)' if line.replace('+', '') in own else 'NEW (added in the fable layer)'}, decodable from M{late}")
    al = getattr(m, 'ALBUM', None)
    if al:
        print(f"\n## Album ({len(al['pages'])} pages)\n  intro: {al['intro']}")
        for p in al['pages']:
            print(f"  {p['art']}: « {p['caption']} » · episodes {p['episodes']} · {p['note']}")
        print(f"  question: {al['question']}\n  end: {al['bedtime_end']}")
elif cmd == 'plan':
    m, ms = FB.BY_N[n], missions()
    du = duties(m)
    plan = getattr(m, 'PLAN', {})
    lo, hi = m.FABLE['days']
    print(f"# Fable {n} — {m.FABLE['title']} (missions {lo}-{hi}) — cast: " + ', '.join(c[0] for c in m.FABLE['cast']))
    for d in range(lo, hi + 1):
        mm, p = ms[d], plan.get(d)
        print(f"\nM{d} · {mm['kind']}{' « ' + str(mm['new']) + ' »' if mm['kind'] == 'NEW' else ''}" + (' · the narration ends on its Lumi (coda)' if mm['kind'] == 'NEW' else ''))
        if p:
            print(f"   bible: {p['told']}\n   bible reads: " + ' · '.join(f'{t} ({k})' for t, k in p['read']) + f"\n   bible Q: {p['q']}")
        print(f"   she reads (the episode tells these): {' · '.join(mm['story']) or '—'} | words: {', '.join(mm['words'])}")
        for w, why in du.get(d, []):
            print(f"   carry « {w} » — {why}")
    for i, p in enumerate(getattr(m, 'ALBUM_PLAN', []), 1):
        print(f"p{i}: « {p['caption']} » · {p['episodes']} · {p['note']}")
else:
    print(__doc__)
    sys.exit(2)
