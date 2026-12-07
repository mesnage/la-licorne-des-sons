# -*- coding: utf-8 -*-
"""Checks the answer keys of the oral games against a rough French phonetic reading of each word.

Oral games are heard, never read, so they must follow the sounds, not the spelling:
- « premier son » / « dernier son »: the first / last pronounced sound is the target;
- « syllabes »: syllables as SAID by a child from the north of France (final mute e not counted: « lune » = 1);
  words whose count depends on the accent (final -e after a consonant cluster, i/ou glides) are refused;
- « rime »: same final vowel (+ consonant) for the pair that rhymes, different for the intruder;
- « paires »: the expected answer (pareil / pas pareil) must match the sounds (pot / peau sound the same);
- « phrase »: no apostrophes (« c'est » = one word or two?);
- « un ou plusieurs »: the two forms must not sound the same (« il chante » / « ils chantent »).
Run: python3 tools/parcours/oral_check.py   (exit 1 on any error; imported by validate.py)
"""
import sys, os, json, zlib
from segment import segment, tile_ph, sound_key, SKILL_DAY

VOWELS = {'a', 'i', 'o', 'y', 'u', 'e', 'E', '@', '2', 'O~', 'A~', 'E~'}
# target names used in the content -> phoneme
TARGET = {'a': 'a', 'i': 'i', 'o': 'o', 'u': 'y', 'ou': 'u', 'é': 'e', 'è': 'E', 'on': 'O~', 'an': 'A~', 'in': 'E~',
          'eu': '2', 'oi': 'wa', 'k': 'k', 'c': 'k', 'j': 'Z', 'g': 'g', 's': 's', 'z': 'z', 'f': 'f', 'ch': 'S', 'gn': 'J',
          'l': 'l', 'm': 'm', 'n': 'n', 'p': 'p', 'r': 'R', 't': 't', 'v': 'v', 'b': 'b', 'd': 'd'}


def phonemes(word):
    """Phonemes of a heard word (silent letters dropped, final schwa not said), or None when it cannot be read.
    Oral words need not be decodable: k, z and a few spellings the reading rules do not teach are accepted."""
    out = []
    for g, skill in segment(word.lower()):
        p = tile_ph(g, skill)
        if p is None:
            if g == 'k':
                p = ['k']
            elif g == 'z' and out:            # zèbre, zoo; riz: final z silent
                p = [] if word.lower().endswith(g) else ['z']
            elif g == 'z':
                p = ['z']
            elif g == 'h':                    # hibou: a silent h, heard only
                p = []
            elif g == 'x' and out:            # prix: silent
                p = []
            elif g == 'e':                    # galet: e before final t sounds è
                p = ['E']
            elif skill == 'et_final':         # Fables Phase 0: « et » at the end now has its own (untaught) name
                p = ['E']
            else:
                return None
        out += p
    while out and out[-1] == '@' and sum(p in VOWELS for p in out) > 1:   # a final schwa is not said (« petite »),
        out.pop()                                                          # except in « le », « me » (its only vowel)
    return out


# the word a stop is heard in (« commence comme papa ? »): a stop is never heard alone
STOP_ANCHOR = {'p': 'papa', 't': 'tapis', 'd': 'dodo', 'b': 'bébé', 'c': 'café', 'k': 'café', 'g': 'gâteau', 'qu': 'café'}
STOP_SYLLABLE = {'papa': 'pa', 'tapis': 'ta', 'dodo': 'do', 'bébé': 'bé', 'café': 'ca', 'gâteau': 'gâ'}


def first_syllable(anchor):
    """The first syllable of a stop's anchor word, said in « commence par pa, comme papa ? »."""
    return STOP_SYLLABLE.get(anchor, anchor[:2])


def oral_syllables(word):
    ph = phonemes(word)
    if ph is None:
        return None, 'cannot read'
    n = sum(1 for p in ph if p in VOWELS)
    seg = [s for _, s in segment(word.lower())]
    ambiguous = None
    if seg and seg[-1] == 'e_silent' and len(ph) >= 2 and ph[-1] not in VOWELS and ph[-2] not in VOWELS:
        ambiguous = 'final -e after two consonants (said with or without a last syllable)'
    for a, b in zip(ph, ph[1:]):
        if a in ('i', 'u', 'y') and b in VOWELS:
            ambiguous = 'i/u/ou before a vowel (one or two syllables)'
    for i, p in enumerate(ph):
        # « petit », « cheval », « melon »: a schwa after a single consonant is often dropped (« p'tit »)
        if p == '@' and 0 < i < len(ph) - 1 and ph[i - 1] not in VOWELS and (i == 1 or ph[i - 2] in VOWELS):
            ambiguous = 'e after a single consonant (said or dropped: « p\'tit »)'
    if seg and seg[-1] == 'e_silent' and ph and ph[-1] in ('J', 'j'):
        ambiguous = 'final -e after gn or ill (often said: « li-gne », « feui-lle »)'
    return n, ambiguous


def rime(word):
    ph = phonemes(word) or []
    for i in range(len(ph) - 1, -1, -1):
        if ph[i] in VOWELS:
            return tuple(ph[i:])
    return tuple(ph)


def check_mission(m):
    return check_game(m, m.get('oral')) + check_game(m, m.get('oral2'))


def check_game(m, o):
    errors = []
    if not o or o[0] in ('raconter',):
        return errors
    kind, target, items = o[0], o[1], o[2]
    nyes = o[3] if len(o) > 3 else 2
    d = m['day']
    STOPS = {'p', 't', 'd', 'b', 'k', 'c', 'g'}
    if kind in ('premier son', 'dernier son'):
        t = TARGET.get(target)
        shown = display_grapheme(m)
        like = target in STOPS and kind == 'premier son'
        for i, w in enumerate(items[:nyes]):
            # the sound card shows the spelling the mission teaches: the « oui » words must use it (no « f » card
            # next to « photo », no « o » card next to « auto »)
            seg = [(g, sk) for g, sk in segment(w.lower()) if g and tile_ph(g, sk)]
            edge = seg[0][0] if kind == 'premier son' else seg[-1][0]
            # review p2: closed [o] is heard in « eau », « auto » (orange, oreille have an open o): an o card is fine there
            closed_o = shown == 'o' and edge in ('au', 'eau') and d <= 30
            if edge != shown and not closed_o and not (shown in ('é', 'è') and edge in ('é', 'è', 'ê', 'ai', 'ei')) and (shown, edge) != ('i', 'î'):
                errors.append(f'D{d:03d} {kind}: the card shows « {shown} » but « {w} » spells the sound « {edge} »')
        if len(items) < 4 or len(items) - nyes < 2:
            errors.append(f'D{d:03d} {kind}: needs at least two « oui » and two « non » words')
        # a stop is compared by its syllable in missions 1-30 (« commence par pa, comme papa ? »)
        syl = ''.join(phonemes(first_syllable(STOP_ANCHOR[target]))) if like and d <= 30 and target in STOP_ANCHOR else None
        for i, w in enumerate(items):
            ph = phonemes(w)
            if not ph or not t:
                errors.append(f'D{d:03d} {kind}: cannot read « {w} »'); continue
            hit = ''.join(ph).startswith(syl or t) if kind == 'premier son' else ''.join(ph).endswith(t)
            want = i < nyes
            if hit != want:
                errors.append(f'D{d:03d} {kind} « {target} »: « {w} » {"does not" if want else "does"} '
                              f'{"start" if kind == "premier son" else "end"} with it ({"".join(ph)})')
    elif kind == 'syllabes':
        for w in items:
            word = w.replace('-', '')
            written = len(w.split('-'))
            n, amb = oral_syllables(word)
            seg = [sk for _, sk in segment(word.lower())]
            if seg and seg[-1] == 'e_silent' and d <= 30:
                errors.append(f'D{d:03d} syllabes: « {word} » ends with a silent e (said with or without a last syllable)')
            elif amb:
                errors.append(f'D{d:03d} syllabes: « {word} » is ambiguous ({amb})')
            elif n != written:
                errors.append(f'D{d:03d} syllabes: « {w} » is {n} said syllables, not {written}')
    elif kind == 'rime':
        ref, rest = items[0], items[1:]
        # review p9: the answers follow the sounds (build_runtime: yes = rhymes with the word heard first), in any order;
        # at least one rhyme and one intruder, and in missions 1-30 never more « oui » than « non » (M8 had two of three)
        yes = [w for w in rest if rime(ref) == rime(w)]
        if not yes or len(yes) == len(rest):
            errors.append(f'D{d:03d} rime: « {ref} » needs at least one word that rhymes and one that does not')
        if d <= 30 and len(yes) > len(rest) - len(yes):
            errors.append(f'D{d:03d} rime: {len(yes)} « oui » for {len(rest) - len(yes)} « non » (never more « oui » in 1-30)')
    elif kind == 'paires':
        for it in items:
            same_wanted = '=' in it
            a, b = it.split('=' if same_wanted else '-')
            pa, pb = phonemes(a), phonemes(b)
            if pa is None or pb is None:
                errors.append(f'D{d:03d} paires: cannot read « {it} »'); continue
            ka, kb = sound_key(pa).split(), sound_key(pb).split()
            if same_wanted and ka != kb:
                errors.append(f'D{d:03d} paires: « {a} » and « {b} » do not sound the same; the game expects « pareil »')
            if not same_wanted:
                if ka == kb:
                    errors.append(f'D{d:03d} paires: « {a} » and « {b} » sound the same; the game expects « pas pareil »')
                # a real minimal pair: one sound changed, the rest identical (« son / sang », not « fée / fête »)
                elif len(ka) != len(kb) or sum(x != y for x, y in zip(ka, kb)) != 1:
                    errors.append(f'D{d:03d} paires: « {a} » / « {b} » is not a minimal pair ({" ".join(pa)} / {" ".join(pb)})')
            if 'un' in (a, b) and 'in' in (a, b):
                errors.append(f'D{d:03d} paires: un / in depends on the accent')
    elif kind == 'phrase':
        for s in items:
            if "'" in s or '’' in s:
                errors.append(f'D{d:03d} phrase: « {s} » has an apostrophe (one word or two?)')
            ws = s.lower().strip('.!?').split()
            LIAISON = {'les', 'des', 'mes', 'tes', 'ses', 'ces', 'un', 'mon', 'ton', 'son', 'on', 'ils', 'elles', 'nous',
                       'vous', 'deux', 'trois', 'petit', 'grand', 'très', 'dans', 'chez', 'sans', 'aux', 'en', 'aucun', 'tout'}
            for x, y in zip(ws, ws[1:]):
                if x in LIAISON and y[0] in 'aeiouéèêhy':
                    errors.append(f'D{d:03d} phrase: « {x} {y} » makes a liaison (the words run together when counted)')
    elif kind == 'un ou plusieurs':
        forms = [phonemes(x.split()[-1]) for x in items]
        if len(items) >= 2 and forms[0] == forms[1] and items[0].split()[0] in ('il', 'elle'):
            errors.append(f'D{d:03d} un ou plusieurs: « {items[0]} » / « {items[1]} » sound the same')
    return errors


# the spelling shown on the sound card: the mission's own grapheme when it makes that sound (« qu » in mission 58,
# « ph » in 94, « c » for /s/ in 77, « er » in 82), otherwise the plain letter of the sound
SHOWN = {'qu': 'qu', 'c': 'c', 'au': 'au', 'eau': 'eau', 'ph': 'ph', 'c_soft': 'c', 'g_soft': 'g', 'er_final': 'er',
         'en': 'en', 'ai': 'ai'}


def display_grapheme(m):
    o = m.get('oral')
    target = o[1] if o else None
    new = m.get('new')
    if new in SHOWN and m.get('kind') == 'NEW' and TARGET.get(target) == ''.join(tile_ph(SHOWN[new], new) or []):
        return SHOWN[new]
    return {'k': 'c'}.get(target, target)


ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))


def recorded_pictured():
    """Pictured words that already have their own recording (the illustrated words of the main game)."""
    emoji = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'emoji.json'), encoding='utf-8'))
    manifest = json.load(open(os.path.join(ROOT, 'audio', 'manifest.json'), encoding='utf-8'))
    pics = {}
    for w, e in emoji.items():
        pics.setdefault(e, []).append(w)
    from content_known import KNOWN, ORAL_EXTRA
    heldout = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'heldout.json'), encoding='utf-8'))
    held = set(heldout['H7']['real']) | set(heldout['H1']['real'])
    return sorted(w for w, e in emoji.items() if len(pics[e]) == 1 and 'w:' + w in manifest and ' ' not in w
                  and phonemes(w) and w in (KNOWN | ORAL_EXTRA) and w not in held)


def _pick(cands, salt):
    return sorted(cands, key=lambda w: zlib.crc32((salt + w).encode()))


def complete(missions):
    """Adds what the authored oral games miss: two « non » words for first/last-sound games (so « oui » and « non »
    are equally often right), taken from the closed list of familiar pictured words (content_blend.FAMILIAR), and the
    curated blending item of missions 1-30 (content_blend.BLENDS). Nothing is drawn from the whole recording stock."""
    from content_blend import BLENDS, FAMILIAR
    emoji = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'emoji.json'), encoding='utf-8'))
    pool = sorted(w for w in FAMILIAR if w in emoji and phonemes(w))
    for m in missions:
        o = m.get('oral')
        if o and o[0] in ('premier son', 'dernier son') and len(o[2]) == 3:
            t = TARGET.get(o[1])
            first = o[0] == 'premier son'
            have = set(o[2])
            def edge(w):
                p = phonemes(w)
                return ''.join(p[:2] if first else p[-2:])
            cands = [w for w in pool if w not in have and t not in edge(w) and len(phonemes(w)) >= 2]
            m['oral'] = (o[0], o[1], list(o[2]) + _pick(cands, str(m['day']))[:1])
        m['blend'] = BLENDS.get(m['day'])
    return missions


def fusion_foils(w, pool):
    """Two pictures for a blending game that start with the same sound as the word, the closest first
    (« plume »: « pluie », « prune »), so the first sound alone never finds the answer (learning sciences W1)."""
    ph = phonemes(w.replace('-', ''))
    def common(f):
        pf = phonemes(f)
        return next((i for i, (x, y) in enumerate(zip(pf, ph)) if x != y), min(len(pf), len(ph)))
    foils, keys = [], {sound_key(ph)}
    for f in sorted(_pick(pool, w), key=lambda f: -common(f)):
        if f != w.replace('-', '') and phonemes(f)[0] == ph[0] and sound_key(phonemes(f)) not in keys and len(foils) < 2:
            foils.append(f); keys.add(sound_key(phonemes(f)))
    return foils


def check(missions):
    out = []
    for m in missions:
        out += check_mission(m)
    return out


if __name__ == '__main__':
    sys.path.insert(0, '.')
    import validate as V
    errs = check(V.MISSIONS)
    print('\n'.join(errs) or 'oral games: no error')
    print(len(errs), 'errors')
    sys.exit(1 if errs else 0)
