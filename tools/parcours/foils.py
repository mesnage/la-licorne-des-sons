# -*- coding: utf-8 -*-
"""Diagnostic foils for the « read, then choose the voice » games (F5 real words, F7 invented words).

A foil must make the child decode the whole word (learning sciences W1, pedagogy W1):
- it never sounds like the target (sound_key: lapins / lapin, tente / tante, pain / pin, et / est are the same);
- one foil differs from the target ONLY at the mission's new sound (« fâché » / « fâsé »), so a reader who skips
  that sound cannot choose;
- one foil starts and ends like the target (« moulin » / « moulon »), so first-and-last-letter guessing fails.
Foils come from the words and invented words already in the game when one fits, otherwise they are invented here
by changing one sound, and frozen in foils_frozen.json (the recordings are made once; pending a listening pass).
"""
from segment import segment, phonemes, sound_key, tile_ph, available_day, strip

# replacement sounds, closest first (place or manner of articulation, vowel height), spelled as the game teaches them
SUBS = {
    'a': ['o', 'i', 'u', 'é'], 'i': ['u', 'é', 'a', 'o'], 'o': ['ou', 'a', 'u', 'i'], 'y': ['ou', 'i', 'o', 'a'],
    'u': ['o', 'u', 'on', 'a'], 'e': ['i', 'a', 'u', 'o'], 'E': ['a', 'o', 'i', 'ou'], '@': ['a', 'o', 'i'],
    '2': ['ou', 'o', 'a'], 'O~': ['an', 'ou', 'o', 'in'], 'A~': ['on', 'in', 'a', 'ou'], 'E~': ['an', 'on', 'i', 'a'],
    'l': ['r', 'n', 'm', 'v'], 'R': ['l', 'v', 'm', 'n'], 'm': ['n', 'l', 'v', 'r'], 'n': ['m', 'l', 'r', 'v'],
    'f': ['v', 's', 'ch', 'l'], 'v': ['f', 'l', 'r', 'm'], 's': ['ch', 'f', 'v', 'l'], 'S': ['s', 'j', 'f', 'v'],
    'Z': ['ch', 'v', 'l', 'r'], 'p': ['b', 't', 'm', 'v'], 'b': ['d', 'p', 'v', 'm'], 't': ['d', 'p', 'l', 'n'],
    'd': ['b', 't', 'n', 'l'], 'k': ['g', 't', 'p', 'd'], 'g': ['d', 'b', 'v', 'l'], 'J': ['n', 'm', 'l'],
    'z': ['v', 'j', 'l', 'r'], 'j': ['l', 'r', 'v'], 'w': ['v', 'l'],
}
VOWELS = {'a', 'i', 'o', 'y', 'u', 'e', 'E', '@', '2', 'O~', 'A~', 'E~'}
# after the close sounds, any other sound the child already knows (the first missions have very few letters)
ANY_VOWEL = ['a', 'i', 'o', 'u', 'é', 'ou', 'on', 'an', 'in', 'eu', 'oi', 'è']
ANY_CONS = ['l', 'r', 'm', 'n', 's', 'f', 'ch', 'v', 'p', 't', 'j', 'd', 'c', 'b', 'g']
# tiles that say two sounds: the classic misreading (« travail » read « traval », « roi » read « ro »)
MULTI_SUBS = {'ail': ['al', 'a', 'ol'], 'aill': ['all', 'a'], 'eil': ['el', 'é', 'eul'], 'eill': ['ell', 'é'], 'ill': ['l', 'i'], 'ille': ['ile', 'ie'], 'ouill': ['oull', 'ou'], 'euill': ['eull', 'eu'], 'ouil': ['oul', 'ou'], 'euil': ['eul', 'eu'],
              'll': ['l'], 'oi': ['a', 'o', 'ou'], 'oin': ['on', 'in', 'oi'], 'ien': ['in', 'on', 'i']}
RUDE = {'cul', 'con', 'caca', 'pipi', 'pute', 'merde', 'bite', 'zizi', 'nul', 'pet', 'pue', 'chier', 'cucul', 'pine',
        'conne', 'zob', 'nichon', 'teub', 'foutre', 'salope', 'pédé', 'gouine', 'nègre', 'chatte', 'pisse', 'pipe',
        'baise', 'pétasse', 'connard', 'salaud', 'moche', 'nazi', 'drogue', 'mort', 'tuer', 'sang'}
# real words whose pronunciation the reading rules get wrong: never a foil
IRREGULAR = {'plus', 'tous', 'fils', 'sens', 'mars', 'os', 'bus', 'ours', 'cinq', 'six', 'dix', 'huit', 'second', 'oignon',
             'femme', 'monsieur', 'ville', 'mille', 'fusil', 'gentil', 'outil', 'persil', 'est', 'et', 'les', 'des', 'mes',
             'tes', 'ses', 'ces', 'eh', 'oh', 'ah', 'clef', 'nerf', 'porc', 'tabac', 'estomac', 'vis', 'lis', 'jus'}
RUDE |= {w + 's' for w in RUDE}


def phonotactic_errors(w):
    """Spellings French never uses (they cannot be read reliably)."""
    errs = []
    import re
    if re.search(r'n[pbm]', w):
        errs.append('n before p, b or m (French writes m: « lampe », « jambe »)')
    if len(w) > 3 and re.search(r'[^aeiouéèêâîôûy]il$', w):
        errs.append('final « il » after a consonant (« fusil » or « avril »: said with or without the l)')
    if re.search(r'(.)\1\1', w):
        errs.append('three identical letters')
    if w.endswith(('ent',)) or w.endswith(('es',)) and len(w) > 3:
        errs.append('ending read differently in verbs or plurals')
    return errs


def toks(w):
    return phonemes(w) or []


CLUSTERS = {'CL1': {'pl', 'pr', 'tr', 'fl', 'fr', 'vr'}, 'CL2': {'bl', 'br', 'cl', 'cr', 'dr'}, 'CL3': {'gl', 'gr'}}
SILENT = {'e_silent', 'silent_final', 'ent_verb'}


def skill_tiles(w, skill):
    """Indices (among the written tiles) that carry `skill`; for a consonant cluster, its second consonant
    (« plume »: the l). Silent skills have no sound to be blind to: none."""
    seg = [(g, sk) for g, sk in segment(w) if g]
    if not skill or skill in SILENT or skill.startswith('FW'):
        return []
    if skill in CLUSTERS:
        return [i + 1 for i in range(len(seg) - 1) if seg[i][0] + seg[i + 1][0] in CLUSTERS[skill]]
    return [i for i, (g, sk) in enumerate(seg) if sk == skill]


def blind_pattern(w, skill):
    """Phonemes of w with the tiles of `skill` replaced by a wildcard (None = one or more unknown sounds)."""
    seg = [(g, sk) for g, sk in segment(w) if g]
    hide = set(skill_tiles(w, skill))
    pat = []
    for i, (g, sk) in enumerate(seg):
        if i in hide:
            if not pat or pat[-1] is not None:
                pat.append(None)
        else:
            pat += tile_ph(g, sk) or []
    return pat


def matches(pat, t):
    def go(i, j):
        if i == len(pat):
            return j == len(t)
        if pat[i] is None:
            return any(go(i + 1, k) for k in range(j + 1, len(t) + 1))
        return j < len(t) and t[j] == pat[i] and go(i + 1, j + 1)
    return go(0, 0)


def first_last(a, b):
    return bool(a) and bool(b) and a[0] == b[0] and a[-1] == b[-1]


def one_sound(a, b):
    """Review p5 (missions 1-30): a voice foil differs from its target by ONE sound (one phoneme changed, added or left
    out: « cheval » / « chemal », « mur » / « mour »), or says the same two sounds in the other order (« il » / « li »).
    « ilal » for « cheval » or « i » for « ra » could be rejected without reading the word. a, b: phoneme lists."""
    a, b = list(a), list(b)
    if a == b:
        return False
    # review p6: only a two-sound word is heard in the other order (« il » / « li »); « lové » for « vélo » swaps two
    # syllables: two sounds away (session.js oneSound is the same rule)
    if len(a) == 2 and a == b[::-1]:
        return True
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        prev, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            prev, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prev + (x != y))
    return d[-1] == 1


def substitute(word, index, day, zf, taken):
    """Foils of `word` with tile number `index` replaced by close sounds. Each candidate is re-read by the segmenter:
    it must say exactly the target's sounds before and after that tile, something else inside it, and be decodable
    at `day`. Real words are fine as foil voices (not rude, regular spelling); invented ones must not look English."""
    seg = [(g, sk) for g, sk in segment(word) if g]
    g0, sk0 = seg[index]
    ph0 = tile_ph(g0, sk0) or []
    if not ph0:
        return []
    target = toks(word)
    pre = [p for g, sk in seg[:index] for p in (tile_ph(g, sk) or [])]
    suf = [p for g, sk in seg[index + 1:] for p in (tile_ph(g, sk) or [])]
    if len(ph0) > 1:
        reps = MULTI_SUBS.get(g0, [])
    else:
        close = SUBS.get(ph0[0], [])
        reps = close + [r for r in (ANY_VOWEL if ph0[0] in VOWELS else ANY_CONS) if r not in close]
    out = []
    for rep in reps:
        w2 = ''.join(g for g, _ in seg[:index]) + rep + ''.join(g for g, _ in seg[index + 1:])
        if w2 in taken or w2 == word.lower() or w2 in RUDE or w2 in IRREGULAR or phonotactic_errors(w2):
            continue
        p2 = phonemes(w2)
        if not p2 or available_day(w2) > day or sound_key(p2) == sound_key(target):
            continue
        mid = p2[len(pre):len(p2) - len(suf)]
        if p2[:len(pre)] != pre or p2[len(p2) - len(suf):] != suf or not mid or len(mid) > 2 or mid == ph0:
            continue
        fr, en = zf(w2, 'fr'), zf(w2, 'en')
        if en >= 2.5 and en > fr:          # English-looking: the voice might read it the English way
            continue
        if fr >= 1.0 and w2[-1] in 'sxzdtp':   # real word with a final consonant: said or silent is lexical (anis, os)
            continue
        out.append(w2)
    return out
