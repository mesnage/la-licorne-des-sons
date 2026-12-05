# -*- coding: utf-8 -*-
"""The generic rules of every fable module (validate.py runs them; `python3 tools/parcours/fables check` too).

Fast and self-contained: they need the validated missions (validate.MISSIONS: day, kind, story, words, pseudo) and
segment.available_day. The full validator then checks the fable layer of the missions with every rule of the path
(validate.py runs itself again with PARCOURS_STORIES=fables) and session_check.mjs checks the built sessions.

Errors (E) block the build; warnings (W) are for the writer and the lead.
  - schema: ten missions in order, unlock = last mission, a known habitat, at most two fable characters (Paillette
    and the path's friends are witnesses), every episode written, its fields present;
  - the told text: about 300 characters a narration (story + coda), the Lumi's coda on (and only on) the day of a
    new sound, no death (the frog deflates), the original moral never inside an episode or album text: it is said once, quoted exactly (MORAL_TOLD, owner 4 Dec), after the last episode and on the album's last page;
  - what she reads (`read` lines and album captions): decodable on the day (segment.available_day), at most two lines
    a day, names told before they are read, a new line has two wrong versions (F8), a caption is something she read
    in the fable's missions (the album rereads);
  - the question: each of its words is told that day or before (the full validator then demands the day itself);
  - the album: 6-8 pages telling each episode once and in order, a picture for each page (fable_art).
"""
import os, re, unicodedata

from . import MODULES, HABITATS, filled, narration, new_read
from segment import strip as _strip

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
QTYPES = ('literal', 'inference', 'vocabulary')
FIELDS = ('title', 'hook', 'frame', 'story', 'q', 'a', 'foils', 'qtype', 'pics')
# no death in what the child hears (owner: the frog deflates); threats (« je vais te croquer ») are allowed
DEATH = re.compile(r"\b(mort|morte|morts|mortes|meurt|meurent|mourir|mourra|mourut|tué|tuée|tués|tuer|tue|tua|"
                   r"crever|crève|creva|crevé|cadavre|sang|tuera|noyé|noyée|égorg\w*|dévor[ée]\w*)\b", re.I)
# the coda ends on the sound: « … chante : /a/ ! », or a stop in its syllables « … : {pa} {pa} {pa} ! » (review p1)
CODA_END = re.compile(r'(:\s*/[^/\s]{1,5}/|\{[^}]+\}(\s*\{[^}]+\})*)\s*!\s*$')
TOKEN = re.compile(r"[\wÀ-ÿœ']+")      # as segment reads a line (« l'oiseau »)
WORD = re.compile(r"[\wÀ-ÿœ]+")         # as the told text is searched (« j'arrive » = j + arrive)
# words of the asking itself (as validate.py's question rule)
Q_STOP = set("""qui que quoi quel quelle quels quelles pourquoi comment où combien quand est-ce ce cet cette ces le la les
un une des de du au aux à a et est il elle ils elles on se sa son ses leur leurs lui y en ne pas plus dans sur sous avec
pour par chez qu fait font faire va vont veut veulent peut être avoir ont sont tout toute tous toutes très bien si mais
ou alors après avant enfin encore aussi même fois était pendant peuvent mieux peur sent dire aller ensuite maintenant
ton avis vrai fin besoin sait""".split())
LUMI = 'Paillette'


def _norm(w):
    w = unicodedata.normalize('NFD', w.lower())
    w = ''.join(c for c in w if unicodedata.category(c) != 'Mn').rstrip('sx')
    return w[:5]


def _words(s):
    return [t for t in s.split() if re.search(r'\w', t)]


def told_texts(m, upto=None):
    """Everything the narrator tells in this fable up to mission `upto` (hooks, second lines, stories, codas)."""
    out = []
    for d in sorted(m.EPISODES):
        if upto is not None and d > upto:
            break
        e = m.EPISODES[d]
        out += [e.get('hook', ''), e.get('frame', ''), e.get('story', ''), e.get('coda', ''), e.get('bridge', '')]
    return [x for x in out if x]


def _caps(line):
    """Names in a read line: capitalised words that are not the sentence's first word, plus a first word that is a
    known name (« Ratou a raté ! »)."""
    toks = WORD.findall(line)
    return [t for i, t in enumerate(toks) if t[:1].isupper() and (i > 0 or t.lower() not in Q_STOP)]


def _art(m):
    try:
        import fable_art
        return fable_art.BY_N.get(m.FABLE['n'])
    except Exception:   # the art package is optional for a text-only check
        return None


def checks(missions, available_day, only=None, with_warnings=False):
    """Every rule above, for every fable module (or only fable n). missions: validate.MISSIONS (list or {day: m})."""
    by_day = missions if isinstance(missions, dict) else {m['day']: m for m in missions}
    errors, warnings = [], []
    E = lambda m, s: errors.append(f"fable {m.FABLE['n']} ({m.FABLE['id']}): {s}")
    W = lambda m, s: warnings.append(f"fable {m.FABLE['n']} ({m.FABLE['id']}): {s}")

    # the ten modules together: ten chapters of ten missions, in order, distinct ids
    ns = [m.FABLE['n'] for m in MODULES]
    if only is None:
        if ns != list(range(1, len(MODULES) + 1)):
            errors.append(f'fables: the modules must be numbered 1, 2, 3… in file order ({ns})')
        if len({m.FABLE['id'] for m in MODULES}) != len(MODULES):
            errors.append('fables: two modules share an id')
        span = [d for m in MODULES for d in range(m.FABLE['days'][0], m.FABLE['days'][1] + 1)]
        if span != list(range(1, len(span) + 1)):
            errors.append('fables: the chapters must follow each other without gap or overlap')
    for m in MODULES:
        if only is not None and m.FABLE['n'] != only:
            continue
        f = m.FABLE
        lo, hi = f['days']
        if hi - lo != 9:
            E(m, f'a fable covers ten missions ({lo}-{hi})')
        if f.get('unlock') != hi:
            E(m, f"the album opens on the fable's last mission (unlock {f.get('unlock')}, last {hi})")
        if f.get('habitat') not in HABITATS:
            E(m, f"habitat « {f.get('habitat')} » is not one of the painted worlds {HABITATS}")
        cast = f.get('cast') or []
        if not 1 <= len(cast) <= 2:
            E(m, f'{len(cast)} fable characters (one or two, Paillette and her friends are witnesses)')
        if any(c[0] == LUMI for c in cast):
            E(m, 'Paillette is a witness, never a character of the fable')
        for c in cast:
            if len(c) >= 6:
                for word, said in ((c[0], c[3]), (c[4], c[5])):
                    real = max([available_day(t) for t in TOKEN.findall(word) if t.lower() not in ('le', 'la', 'les')] or [0])
                    if real != said:
                        W(m, f"« {word} »: the module says decodable on mission {said}, available_day says {real if real < 999 else 'never'}")
        if not filled(m):
            continue

        # ---- the episodes ----
        eps = m.EPISODES
        if sorted(eps) != list(range(lo, hi + 1)):
            E(m, f'episodes for missions {sorted(eps)}: one per mission {lo}-{hi}')
        for d in sorted(eps):
            e = eps[d]
            miss = [k for k in FIELDS if not e.get(k)]
            if miss:
                E(m, f'M{d}: missing {miss}')
                continue
            if e['qtype'] not in QTYPES:
                E(m, f"M{d}: qtype « {e['qtype']} » ({QTYPES})")
            if len(e['foils']) != 2:
                E(m, f'M{d}: two wrong answers ({len(e["foils"])})')
            if not (e['pics'].get('a') and len(e['pics'].get('foils', [])) == 2):
                E(m, f'M{d}: pics = {{"a": picture, "foils": [two pictures]}}')
            # Fables F1 (alpha r1 bug 5): no emoji newer than 13.1 (older iPads show a box or two pictures)
            for pic in [e['pics'].get('a'), *e['pics'].get('foils', []), *((e.get('vocab') or ())[2:3])]:
                if pic and too_new(pic):
                    E(m, f'M{d}: the picture {pic} is an emoji newer than 13.1 (iPadOS 15 cannot show it)')
            # round 2 (design r2 P1-2): one picture style per question: every picture drawn (js/parcours/fable-pics.js,
            # fable_art/pics.py) or every picture an emoji (`pic_style='emoji'`: the game keeps the emoji)
            if e.get('pic_style') not in (None, 'emoji'):
                E(m, f"M{d}: pic_style is 'emoji' or absent")
            ps = [e['pics'].get('a'), *e['pics'].get('foils', [])]
            drawn = [is_drawn(p, f['id']) for p in ps]
            if e.get('pic_style') != 'emoji' and any(drawn) and not all(drawn):
                W(m, f"M{d}: drawn and emoji pictures in one question: draw {[p for p, x in zip(ps, drawn) if not x]} (fable_art/pics.py) or set pic_style='emoji'")
            kind = by_day.get(d, {}).get('kind')
            n = narration(m, d)
            if kind == 'NEW' and not e.get('coda'):
                E(m, f"M{d} teaches a new sound: the narration ends on its Lumi (coda « … son Lumi chante : /x/ ! »)")
            if e.get('coda') and kind != 'NEW':
                E(m, f'M{d} has no new sound: no Lumi coda (it would announce a sound the mission does not teach)')
            if e.get('coda') and not CODA_END.search(e['coda']):
                E(m, f"M{d}: the coda ends on the sound, « … chante : /x/ ! » or « {{pa}} {{pa}} ! » ({e['coda']})")
            if len(n) > 330:
                E(m, f'M{d}: the narration has {len(n)} characters (about 300, 330 at most: tell before and after the scene, never stretch it)')
            elif len(n) < 200:
                W(m, f'M{d}: the narration has only {len(n)} characters (about 300)')
            if not 30 <= len(_words(n)) <= 55:
                E(m, f'M{d}: the narration has {len(_words(n))} words (30-55)')
            # the question is answerable from what was told that day or before
            told = {_norm(w) for t in told_texts(m, d) + [e['a']] for w in WORD.findall(t)}
            gaps = [w for w in WORD.findall(e['q']) if w.lower() not in Q_STOP and len(w) > 2 and _norm(w) not in told
                    and _norm((e.get('q_told') or {}).get(w.lower(), '#')) not in told]
            if gaps:
                E(m, f"M{d}: the question relies on « {', '.join(gaps)} », never told so far: {e['q']}")
            # what she reads
            reads = e.get('read') or []
            if len(reads) > 2:
                E(m, f'M{d}: {len(reads)} read lines (at most two a mission)')
            told_names = {w for t in told_texts(m, d) for w in WORD.findall(t)}
            for prev in MODULES:
                if prev.FABLE['n'] < f['n'] and filled(prev):
                    told_names |= {w for t in told_texts(prev) for w in WORD.findall(t)}
            fresh = set(new_read(m, d, by_day))
            for line in reads:
                late = [(t, available_day(t)) for t in TOKEN.findall(line.replace('+', '')) if available_day(t.strip("'")) > d]
                if late:
                    E(m, f"M{d}: « {line} » is not decodable on mission {d}: " + ', '.join(f"{t} needs M{x if x < 999 else '—'}" for t, x in late))
                for name in _caps(line):
                    if name not in told_names:
                        E(m, f'M{d}: « {name} » is read in « {line} » before the story tells it (hook, second line or an earlier episode)')
                if line in fresh:
                    import content_variants
                    vs = (e.get('variants') or {}).get(line) or content_variants.VARIANTS.get(line.replace('+', ''))
                    if not vs or len(vs) != 2:
                        E(m, f'M{d}: the new read line « {line} » needs two wrong versions one word apart (variants)')
        # ---- nothing dies, the moral is never told ----
        texts = [(f'M{d}', x) for d, e in eps.items() for x in (e.get('hook'), e.get('frame'), e.get('story'), e.get('coda'),
                                                               e.get('q'), e.get('a'), *(e.get('foils') or []), e.get('bridge'))]
        texts += [(f'later M{d}', x.get('narr')) for d, x in getattr(m, 'LATER', {}).items()]
        album = getattr(m, 'ALBUM', None)
        if album:
            texts += [('album', album.get('intro')), ('album', album.get('question')), ('album', album.get('bedtime_end'))]
        for where, t in texts:
            if t and DEATH.search(t):
                E(m, f'{where}: « {DEATH.search(t).group()} »: nobody dies in what the child hears ({t[:60]}…)')
        orig = getattr(m, 'ORIGINAL', None)
        if orig and orig.get('moral'):
            low = _plain(orig['moral'])
            for where, t in texts:
                if t and low[:30] in _plain(t):
                    E(m, f"{where}: the original moral is told (« {orig['moral']} »): it stays on the parents' side, never played by itself")

        # ---- owner's request (4 Dec, F1): the original moral, quoted exactly, once, after the last episode ----
        mt = getattr(m, 'MORAL_TOLD', None)
        if not mt or not mt.get('quote') or not mt.get('intro'):
            E(m, "MORAL_TOLD = dict(intro, quote, tail): La Fontaine's moral, said after the last episode and in the album")
        elif orig and orig.get('text'):
            flat = re.sub(r'\s+', ' ', orig['text'])
            if mt['quote'] not in flat:
                E(m, f"MORAL_TOLD quote « {mt['quote']} » is not word for word in ORIGINAL['text']")
            # round 2: `kind` = 'moral' (a stated moral) or 'words' (a character's line, the last verse); `at` = 'after'
            # (said after the story question) or 'narr' (inside the narration, before the episode's `ending`, M100)
            if mt.get('kind', 'moral') not in ('moral', 'words') or mt.get('at', 'after') not in ('after', 'narr'):
                E(m, "MORAL_TOLD: kind is 'moral' or 'words', at is 'after' or 'narr'")
            if mt.get('at') == 'narr' and not eps.get(f['unlock'], {}).get('ending'):
                E(m, "MORAL_TOLD at='narr' needs the last episode's closing line (`ending`), said after the moral")
            if DEATH.search(mt['quote']):
                E(m, f"MORAL_TOLD: « {DEATH.search(mt['quote']).group()} »: cut the quote before it (tail « … »)")

        # ---- the album ----
        if not album:
            E(m, 'a written fable needs its ALBUM (6-8 pages)')
            continue
        if not orig or not orig.get('text') or not orig.get('source'):
            E(m, "ORIGINAL (source, text, moral): La Fontaine's text, checked on a public-domain edition, for the parents")
        elif not orig.get('checked'):
            W(m, "ORIGINAL has no `checked` note: say which public-domain edition the text was checked against")
        for k in ('intro', 'question', 'bedtime_end'):
            if not album.get(k):
                E(m, f'ALBUM needs « {k} »')
        pages = album.get('pages') or []
        if not 6 <= len(pages) <= 8:
            E(m, f'the album has {len(pages)} pages (6-8)')
        told_eps = [d for p in pages for d in p.get('episodes', [])]
        if told_eps != list(range(lo, hi + 1)):
            E(m, f'album pages must tell each episode once, in order: {told_eps}')
        if len({p.get('art') for p in pages}) != len(pages):
            E(m, 'two album pages share a picture id')
        read_here = set()
        for d in range(lo, hi + 1):
            mm = by_day.get(d) or {}
            read_here |= {x.replace('+', '').lower() for x in mm.get('story', [])}
            read_here |= {_strip(w.rstrip('+')).lower() for w in mm.get('words', []) + mm.get('pseudo', [])}
            read_here |= {x.replace('+', '').lower() for x in (eps.get(d, {}).get('read') or [])}
        for p in pages:
            # Fables F1: a page may carry a second line to read (`more`, fables 7-10), same rules as the caption
            if len(p.get('more') or []) > 1:
                E(m, f"album page {p.get('art')}: two lines to read at most (caption + one `more`)")
            for c in [p.get('caption') or '', *(p.get('more') or [])]:
                late = [t for t in TOKEN.findall(c) if available_day(t.strip("'")) > f['unlock']]
                if late:
                    E(m, f"album page {p.get('art')}: « {c} » is not decodable on mission {f['unlock']} ({late})")
                if c.lower() not in read_here:
                    E(m, f"album page {p.get('art')}: « {c} » was not read in missions {lo}-{hi} (the album rereads what she read)")
            # Fables F1 (editor r1 P2): `short` = the album's own telling of the page, without the episodes' side gags
            sh = p.get('short')
            if sh is not None and not 60 <= len(sh) <= 260:
                E(m, f"album page {p.get('art')}: the short telling has {len(sh)} characters (60-260)")
            if sh and DEATH.search(sh):
                E(m, f"album page {p.get('art')}: « {DEATH.search(sh).group()} »: nobody dies in what the child hears")
            if sh and orig and orig.get('moral') and _plain(orig['moral'])[:30] in _plain(sh):
                E(m, f"album page {p.get('art')}: the original moral is told in the short telling")
            if p.get('hint') is not None and not isinstance(p.get('hint'), int):
                E(m, f"album page {p.get('art')}: `hint` is the mission whose reading note is heard first (content_w5_w7.NOTES)")
            for d in p.get('episodes', []):
                if d not in eps:
                    E(m, f"album page {p.get('art')}: no episode {d}")
        art = _art(m)
        if art is not None:
            have = getattr(art, 'ART', None) or {}
            if not have.get('cover'):
                E(m, f'fable_art/{art.__name__.split(".")[-1]}.py: ART needs a cover')
            for p in pages:
                if p.get('art') not in (have.get('pages') or {}):
                    E(m, f"album page {p.get('art')}: no picture in fable_art/{art.__name__.split('.')[-1]}.py ART")
            for a in [have.get('cover'), *(have.get('pages') or {}).values()]:
                for k in ('bg', 'fg'):
                    if a and a.get(k) and not os.path.exists(os.path.join(ROOT, a[k])):
                        E(m, f'picture {a[k]} is missing (python3 tools/parcours/fable_art {f["n"]})')
    return (errors, warnings) if with_warnings else errors


_NEW_EMOJI_SEQ = ('\U0001F426\u200d\u2B1B',   # black bird (15.0)
                  # round 2: the ZWJ sequences of 15.1 (phoenix, lime, brown mushroom, broken chain, head shaking, facing right)
                  '\U0001F426\u200d\U0001F525', '\U0001F34B\u200d\U0001F7E9', '\U0001F344\u200d\U0001F7EB',
                  '\u26D3\uFE0F\u200d\U0001F4A5', '\U0001F642\u200d\u2194', '\U0001F642\u200d\u2195', '\u200d\u27A1')
_OK_1FA = [(0x1FA70, 0x1FA74), (0x1FA78, 0x1FA7A), (0x1FA80, 0x1FA86), (0x1FA90, 0x1FAA8), (0x1FAB0, 0x1FAB6),
           (0x1FAC0, 0x1FAC2), (0x1FAD0, 0x1FAD6)]


_DRAWN = None


def drawn_pics():
    """The emoji the fables draw ({emoji: fables it is limited to, or None}): js/parcours/fable-pics.js, generated by
    fable_art/pics.py."""
    global _DRAWN
    if _DRAWN is None:
        import json
        p = os.path.join(ROOT, 'js', 'parcours', 'fable-pics.js')
        js = open(p, encoding='utf-8').read() if os.path.exists(p) else ''
        only = re.search(r'export const ONLY = (\{.*?\});', js)
        only = json.loads(only.group(1)) if only else {}
        _DRAWN = {k: only.get(k) for k in re.findall(r'^"([^"]+)":', js, re.M)}
    return _DRAWN


def is_drawn(pic, fable_id):
    p = (pic or '').replace('\ufe0f', '')
    d = drawn_pics()
    return p in d and (d[p] is None or fable_id in d[p])


def too_new(pic):
    """An emoji of Unicode 14.0 or later (Symbols and Pictographs Extended-A beyond 13.1, a few others, 🐦‍⬛)."""
    if pic.startswith('<svg') or any(x in pic for x in _NEW_EMOJI_SEQ):
        return not pic.startswith('<svg')
    for ch in pic:
        c = ord(ch)
        if 0x1FA70 <= c <= 0x1FAFF and not any(a <= c <= b for a, b in _OK_1FA):
            return True
        if 0x1F6DD <= c <= 0x1F6DF or c in (0x1F7F0, 0x1F979, 0x1F6DC):
            return True
    return False


def _plain(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z ]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))


def caption_checks(available_day, read_by_day):
    """Kept for old callers: the album rules alone (they are part of checks())."""
    missions = {d: {'day': d, 'story': v, 'words': [], 'pseudo': [], 'kind': None} for d, v in read_by_day.items()}
    return [e for e in checks(missions, available_day) if 'album' in e]
