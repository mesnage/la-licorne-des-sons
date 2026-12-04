# -*- coding: utf-8 -*-
"""Les Fables enchantées: one module per fable (f01_lievre_tortue.py … f10_grenouille_boeuf.py), loaded in order.

Owner's decisions: /home/claude/fables/team/A-ARCHITECT.md (10 fables × 10 missions, 10-chapter map, library of
albums); how to write a fable: /home/claude/fables/team/WRITER-GUIDE.md; the bible: /home/claude/fables/BIBLE.md.

Each module is self-contained and has the same schema as the pilot (f01):
    FABLE       id, n, title, days, habitat, unlock, settings, cast, book, keywords, status (skeleton | draft | ready)
    EPISODES    {mission: dict(title, hook, frame, story, coda?, q, a, foils, qtype, pics, bridge?, home?, read?, variants?)}
    LATER       {mission: dict(narr=…)}: a later mission whose told text names this fable's cast
    ALBUM       dict(intro, pages=[dict(art, caption, episodes, note, pseudo?)], question, bedtime_end) or None
    ORIGINAL    dict(source, text, moral) or None: La Fontaine's text, for the parents (never played by itself)
    HOOK_RESOLVED_SKIP, WORLD_SPINE, and (skeletons) PLAN / ALBUM_PLAN copied from the bible.
A fable whose EPISODES is empty is a skeleton: its missions keep the Paillette layer (stories_v2.py), its chapter is
on the map with its habitat's picture, its album is « bientôt » in the library.

    python3 tools/parcours/fables                 # status of the ten fables
    python3 tools/parcours/fables check [N]       # the generic fable rules (fast; validate.py runs them too)
    python3 tools/parcours/fables show N          # the episodes of fable N as the child hears them (lengths, keys)

Used by stories_v2.py (overlay() when PARCOURS_STORIES=fables), validate.py (checks()) and build_runtime.py.
"""
import importlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
if os.path.dirname(HERE) not in sys.path:
    sys.path.insert(0, os.path.dirname(HERE))

MODULES = [importlib.import_module(__name__ + '.' + f[:-3]) for f in sorted(os.listdir(HERE)) if re.fullmatch(r'f\d\d_\w+\.py', f)]
BY_N = {m.FABLE['n']: m for m in MODULES}
HABITATS = ('meadow', 'forest', 'jungle', 'beach', 'ice', 'peluches', 'fairy')


def filled(m):
    """A fable is in the game once its episodes are written (a skeleton keeps the Paillette layer)."""
    return bool(getattr(m, 'EPISODES', None))


def written():
    return [m for m in MODULES if filled(m)]


def narration(m, d):
    """The mission's narration: the episode's story, then the Lumi's coda on a new sound's day."""
    e = m.EPISODES[d]
    return e['story'] + (' ' + e['coda'] if e.get('coda') else '')


# Fables F1 (teacher r1 P3-1, editor P3): the revisions of a fable's missions open and close on its own page (not on
# the seven worlds' Lumis): PFR:NN:open / PFR:NN:close, used by js/parcours/fables.js fableRevision()
PAGE_OF = {1: 'de Lili et Lola', 2: 'de Nina et Fifi', 3: 'de Loulou et Filou', 4: 'du lion et de Ratou',
           5: 'de Ratou et Pacha', 6: 'du renard et des raisins', 7: 'du chêne et du roseau', 8: 'du corbeau et du renard',
           9: 'du renard et de la cigogne', 10: 'de la grenouille et du bœuf'}


def revision_lines(m):
    x = PAGE_OF[m.FABLE['n']]
    return {'open': f"Les mots de la page {x} s'effacent un peu : tu les fais briller encore ?",
            'close': f"Ta pierre est verte ! Les mots de la page {x} brillent de nouveau."}


def moral_line(m):
    """Owner's request (4 Dec, F1): « Et La Fontaine conclut : « … » », La Fontaine's exact words (MORAL_TOLD)."""
    x = getattr(m, 'MORAL_TOLD', None)
    return f"{x['intro']} : « {x['quote']}{x.get('tail', '')} »" if x else None


def moral_key(m):
    return f"PFM:{m.FABLE['n']:02d}"


def album_key(m, part):
    """Album lines: « PFA:intro » for the pilot (recorded), « PFA:02:intro » for the others."""
    return f'PFA:{part}' if m.FABLE['n'] == 1 else f"PFA:{m.FABLE['n']:02d}:{part}"


def original_key(m):
    return 'PFX:original' if m.FABLE['n'] == 1 else f"PFX:{m.FABLE['n']:02d}"


def read_lines(m, d):
    """The decoded line(s) of an episode (`read`), as written: what the child reads that day for this fable."""
    return list(m.EPISODES.get(d, {}).get('read') or [])


def new_read(m, d, missions):
    """Read lines of episode d that are not already in mission d's own reading layer: they are added to the mission
    in the fable layer (and only there), so validate.py and session_check.mjs check them like any read sentence."""
    own = {x.replace('+', '') for x in missions[d]['story']} if d in missions else set()
    return [t for t in read_lines(m, d) if t.replace('+', '') not in own]


def overlay(S, missions_by_day=None):
    """Put every written fable in place of the Paillette layer of stories_v2 (module S): validate.py's fable pass."""
    titles, bridges, skip, extra, vocab_days = {}, {}, set(), {}, set()
    variants = {}
    for m in written():
        for d, e in m.EPISODES.items():
            s = S.STORIES[d]
            s.update(hook=e['hook'], narr=narration(m, d), q=e['q'], a=e['a'], foils=list(e['foils']), qtype=e['qtype'],
                     pics=e['pics'], **({'home': e['home']} if e.get('home') else {}))
            S.FRAMES[d] = e['frame']
            titles[d] = e['title']
            if e.get('bridge'):
                bridges[d] = e['bridge']
            if e.get('q_told'):   # another wording of the question's words (validate.py's question rule, stories_v2.Q_TOLD)
                S.Q_TOLD[d] = {**S.Q_TOLD.get(d, {}), **e['q_told']}
            if e.get('vocab'):   # Fables F1: a word of the fable becomes the word of the day (fable layer only)
                s['vocab'] = tuple(e['vocab'])
                vocab_days.add(d)
                if e.get('riddle'):
                    S.RIDDLES[d] = e['riddle']
                else:
                    S.RIDDLES.pop(d, None)
            if e.get('read'):
                extra[d] = list(e['read'])
                variants.update(e.get('variants') or {})
        for d, x in getattr(m, 'LATER', {}).items():
            S.STORIES[d].update(x)
        skip |= set(getattr(m, 'HOOK_RESOLVED_SKIP', set()))
        spine = getattr(m, 'WORLD_SPINE', None)
        if spine:
            S.WORLDS[spine[0]]['spine'] = spine[1]
        names = [c[0] for c in m.FABLE['cast']]
        lo, hi = m.FABLE['days']
        for wn, w in S.WORLDS.items():
            if w.get('characters') is not None and _world_overlaps(wn, lo, hi):
                w['characters'] = [c for c in w['characters'] if c[0] not in names] + [tuple(c[:3]) for c in m.FABLE['cast']]
    S.FABLE_TITLES, S.FABLE_BRIDGES, S.HOOK_RESOLVED_SKIP = titles, bridges, skip
    # Fables F1 (owner's decision taken by the lead, 4 Dec): the fables' own words of the day (`vocab`) come back in
    # later episodes; the Paillette words still on a mission are told that day but no longer forced into two more
    S.FABLE_VOCAB = vocab_days
    # new decoded lines (`read` not already in the mission): stories_v2.apply() adds them to the mission's sentences
    S.FABLE_READ = extra
    if variants:
        import content_variants
        for k, v in variants.items():
            content_variants.VARIANTS.setdefault(k.replace('+', ''), list(v))
    S.FABLE_MODE = True


# the seven pedagogical worlds (content.worlds): they do not move, the fables are cut across them
WORLD_DAYS = {1: (1, 14), 2: (15, 28), 3: (29, 42), 4: (43, 56), 5: (57, 70), 6: (71, 84), 7: (85, 100)}


def _world_overlaps(n, lo, hi):
    a, b = WORLD_DAYS[n]
    return not (b < lo or a > hi)


def chapters():
    """The ten chapters of the map (js/parcours/map.js chapterModel): one per fable, written or not."""
    out = []
    for m in MODULES:
        f = m.FABLE
        out.append({'n': f['n'], 'id': f['id'], 'title': f['title'], 'days': list(f['days']), 'unlock': f['unlock'],
                    'habitat': f['habitat'], 'written': filled(m), 'album': bool(filled(m) and getattr(m, 'ALBUM', None))})
    return out


from .checks import checks, caption_checks  # noqa: E402  (the generic rules, after the registry they read)


# ---- the pilot's names, kept for old callers (fable 1) ----
_F1 = BY_N[1]
FABLE, EPISODES, LATER, ALBUM, ORIGINAL = _F1.FABLE, _F1.EPISODES, _F1.LATER, _F1.ALBUM, _F1.ORIGINAL
