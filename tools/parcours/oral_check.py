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
import sys
from segment import segment

PH = {
    'a': 'a', 'i': 'i', 'o': 'o', 'au': 'o', 'eau': 'o', 'u': 'y', 'ou': 'u', 'é': 'e', 'er_final': 'e', 'ez_final': 'e',
    'è': 'E', 'ê': 'E', 'ai': 'E', 'ei': 'E', 'e_closed': 'E', 'e_schwa': '@', 'eu': '2', 'on': 'O~', 'an': 'A~',
    'en': 'A~', 'in': 'E~', 'un': 'E~', 'ain': 'E~', 'ein': 'E~', 'ien': 'jE~', 'oin': 'wE~', 'oi': 'wa', 'ill': 'j',
    'b': 'b', 'c': 'k', 'qu': 'k', 'd': 'd', 'f': 'f', 'ph': 'f', 'g': 'g', 'g_soft': 'Z', 'j': 'Z', 'l': 'l', 'm': 'm',
    'n': 'n', 'p': 'p', 'r': 'R', 's': 's', 'ss': 's', 'c_soft': 's', 'ç': 's', 's_z': 'z', 't': 't', 'v': 'v',
    'ch': 'S', 'gn': 'J',
}
VOWELS = {'a', 'i', 'o', 'y', 'u', 'e', 'E', '@', '2', 'O~', 'A~', 'E~', 'wa', 'jE~', 'wE~'}
NASAL_M = {'am': 'A~', 'em': 'A~', 'om': 'O~', 'im': 'E~', 'um': 'E~'}
# target names used in the content -> phoneme
TARGET = {'a': 'a', 'i': 'i', 'o': 'o', 'u': 'y', 'ou': 'u', 'é': 'e', 'è': 'E', 'on': 'O~', 'an': 'A~', 'in': 'E~',
          'eu': '2', 'oi': 'wa', 'k': 'k', 'c': 'k', 'j': 'Z', 'g': 'g', 's': 's', 'z': 'z', 'f': 'f', 'ch': 'S', 'gn': 'J',
          'l': 'l', 'm': 'm', 'n': 'n', 'p': 'p', 'r': 'R', 't': 't', 'v': 'v', 'b': 'b', 'd': 'd'}


def phonemes(word):
    """Rough phoneme list of a word (silent letters dropped), or None when the segmenter cannot read it."""
    out = []
    for g, skill in segment(word.lower()):
        if skill in ('e_silent', 'silent_final', 'ent_verb') or not g:
            continue
        if skill.startswith('CL'):
            continue
        if skill == 'm_nasal':
            out.append(NASAL_M.get(g, 'A~')); continue
        if skill == 'ill':
            # eill / eil -> ɛj, aill -> aj, ill after a consonant -> j (the i is already read), ll after i -> j
            out += ({'e': ['E', 'j'], 'a': ['a', 'j']}.get(g[0], ['j'])); continue
        if skill == 'UNKNOWN':
            if g == 'k':
                out.append('k'); continue
            if g in ('z', 'x') and out:      # riz, prix: silent
                continue
            if g == 'e':                     # galet: e before final t sounds è
                out.append('E'); continue
        if skill == 'double':
            out.append(PH.get(g[0], g[0])); continue
        if skill == 'x':
            out += ['k', 's']; continue
        p = PH.get(skill)
        if p is None:
            return None
        out.append(p)
    # a final schwa is not said (« petite » -> petit)
    while out and out[-1] == '@':
        out.pop()
    return out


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
    return n, ambiguous


def rime(word):
    ph = phonemes(word) or []
    for i in range(len(ph) - 1, -1, -1):
        if ph[i] in VOWELS:
            return tuple(ph[i:])
    return tuple(ph)


def check_mission(m):
    errors = []
    o = m.get('oral')
    if not o or o[0] in ('raconter',):
        return errors
    kind, target, items = o[0], o[1], o[2]
    d = m['day']
    if kind in ('premier son', 'dernier son'):
        t = TARGET.get(target)
        for i, w in enumerate(items):
            ph = phonemes(w)
            if not ph or not t:
                errors.append(f'D{d:03d} {kind}: cannot read « {w} »'); continue
            hit = ''.join(ph).startswith(t) if kind == 'premier son' else ''.join(ph).endswith(t)
            want = i < 2
            if hit != want:
                errors.append(f'D{d:03d} {kind} « {target} »: « {w} » {"does not" if want else "does"} '
                              f'{"start" if kind == "premier son" else "end"} with it ({"".join(ph)})')
    elif kind == 'syllabes':
        for w in items:
            word = w.replace('-', '')
            written = len(w.split('-'))
            n, amb = oral_syllables(word)
            if amb:
                errors.append(f'D{d:03d} syllabes: « {word} » is ambiguous ({amb})')
            elif n != written:
                errors.append(f'D{d:03d} syllabes: « {w} » is {n} said syllables, not {written}')
    elif kind == 'rime':
        ref, yes, no = items
        if rime(ref) != rime(yes):
            errors.append(f'D{d:03d} rime: « {ref} » and « {yes} » do not rhyme')
        if rime(ref) == rime(no):
            errors.append(f'D{d:03d} rime: the intruder « {no} » rhymes with « {ref} »')
    elif kind == 'paires':
        for it in items:
            a, _, b = it.partition('-')
            same = phonemes(a) == phonemes(b)
            if same:
                errors.append(f'D{d:03d} paires: « {a} » and « {b} » sound the same; the game expects « pas pareil »')
    elif kind == 'phrase':
        for s in items:
            if "'" in s or '’' in s:
                errors.append(f'D{d:03d} phrase: « {s} » has an apostrophe (one word or two?)')
    elif kind == 'un ou plusieurs':
        forms = [phonemes(x.split()[-1]) for x in items]
        if len(items) >= 2 and forms[0] == forms[1] and items[0].split()[0] in ('il', 'elle'):
            errors.append(f'D{d:03d} un ou plusieurs: « {items[0]} » / « {items[1]} » sound the same')
    return errors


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
