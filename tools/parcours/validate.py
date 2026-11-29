"""Validator for the Paillette parcours v3 content.

Run from the repository root:
    python3 tools/parcours/validate.py --json content/parcours/parcours-v3.json
Exit code 1 if any error. Needs `pip install wordfreq` for the invented-word checks (skipped with a warning otherwise).
"""
import re, sys, json, random, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
try:
    from wordfreq import zipf_frequency as zf
    HAVE_WF = True
except ImportError:  # frequency checks disabled
    HAVE_WF = False
    def zf(w, lang):
        return 0.0
from segment import segment, available_day, SKILL_DAY, FUNCTION_WORDS, tiles, strip
from content_w1_w2 import W1, W2
from content_w3_w4 import W3, W4
from content_w5_w7 import W5, W6, W7

WORLDS = [W1, W2, W3, W4, W5, W6, W7]
TITLES = ['La Prairie', 'La Forêt', 'La Rivière', 'Les Montagnes', 'Le Village', 'La Bibliothèque', 'Le Château']
MISSIONS = [m for w in WORLDS for m in w]
# rebus/picture words allowed in child-read text before they are decodable (shown as picture + word)
REBUS = {'paillette'}
CONFUSABLE = [('f', 'v'), ('ch', 'j'), ('t', 'd'), ('p', 'b'), ('on', 'an'), ('an', 'en'), ('c', 'g'), ('s', 'z')]

ENT_NOUNS = {'dent', 'vent', 'serpent', 'lentement', 'souvent', 'argent', 'moment', 'ensemble'}

def tokens(sentence):
    s = sentence.replace('+', '§')
    return [t.replace('§', '+') for t in re.findall(r"[A-Za-zÀ-ÿ'§]+", s)]

errors, warnings = [], []
seen_sentences = {}
day_of = {}
for wi, world in enumerate(WORLDS):
    for m in world:
        d = m['day']
        if d in day_of: errors.append(f'D{d:03d} duplicated')
        day_of[d] = m
        for w in m['words']:
            ad = available_day(w)
            if ad > d:
                errors.append(f"D{d:03d} word '{w}' needs day {ad} {segment(w)}")
        for sent in m['story']:
            key = sent.lower()
            if key in seen_sentences and seen_sentences[key][0] == wi:
                warnings.append(f"D{d:03d} story sentence repeated in world {wi+1}: '{sent}' (first D{seen_sentences[key][1]:03d})")
            seen_sentences.setdefault(key, (wi, d))
            for t in tokens(sent):
                tl = strip(t.rstrip('+'))
                if tl in REBUS and available_day(t) > d:
                    continue
                ad = available_day(t)
                if ad > d:
                    errors.append(f"D{d:03d} story '{sent}' token '{t}' needs day {ad} {segment(t)}")
        for sent in m['story']:
            for t in tokens(sent):
                tl = strip(t)
                if tl.endswith('ent') and not t.endswith('+') and tl not in ENT_NOUNS:
                    errors.append(f"D{d:03d} '{t}' ends in -ent: tag the verb with '+' or add it to ENT_NOUNS")
                if tl.endswith('ps'):
                    errors.append(f"D{d:03d} '{t}' ends in -ps (silent p not modelled)")
        # new-skill coverage
        new = m['new']
        if m['kind'] == 'NEW' and new and not new.startswith('FW'):
            grp = {'è': {'è', 'ê'}, 'ai': {'ai', 'ei'}, 'ain': {'ain', 'ein'}, 'oin': {'oin', 'ien'}, 's_z': {'s_z', 'ss'}, 'c_soft': {'c_soft', 'ç'}, 'er_final': {'er_final', 'ez_final'}}.get(new, {new})
            cov = [w for w in m['words'] if any(sk in grp for _, sk in segment(w))]
            if len(cov) < 0.6 * len(m['words']):
                warnings.append(f"D{d:03d} only {len(cov)}/{len(m['words'])} words contain new skill {new}")
        # real words should be familiar
        for w in m['words']:
            wl = strip(w.rstrip('+'))
            if HAVE_WF and len(wl) > 2 and zf(wl, 'fr') < 2.3 and wl not in ('lili', 'momo', 'lulu', 'fifi', 'nono', 'sami', 'lola', 'julie', 'nina', 'loulou'):
                warnings.append(f"D{d:03d} rare word '{w}' (zipf {zf(wl,'fr'):.1f})")
        if not m['narr'] or not m['q'] or not m['a'] or len(m['foils']) != 2:
            errors.append(f'D{d:03d} incomplete comprehension item')

missing = [d for d in range(1, 101) if d not in day_of]
if missing: errors.append(f'missing missions {missing}')

# skill-day spacing rule for confusable pairs
for a, b in CONFUSABLE:
    if a in SKILL_DAY and b in SKILL_DAY and abs(SKILL_DAY[a] - SKILL_DAY[b]) < 8:
        errors.append(f'confusable {a}/{b} only {abs(SKILL_DAY[a]-SKILL_DAY[b])} missions apart')

# every skill introduced on a NEW/FUNC mission of the same day
for sk, d in SKILL_DAY.items():
    m = day_of.get(d)
    if not m or m['kind'] not in ('NEW', 'FUNC', 'CONTRAST', 'CHECKPOINT'):
        warnings.append(f'skill {sk} (D{d}) has no introducing mission ({m and m["kind"]})')

# ---- invented words (mots de licorne): authored once, frozen, reviewed later
ONSETS = ['l', 'r', 'm', 's', 'f', 'n', 'ch', 'v', 'p', 't', 'j', 'd', 'c', 'b', 'g', 'qu', 'gn', 'ph']
NUCLEI = ['a', 'i', 'o', 'u', 'é', 'ou', 'on', 'an', 'in', 'oi', 'è', 'au', 'en', 'eau', 'ai', 'eu', 'un', 'oin', 'ain']
all_words = {strip(w.rstrip('+')) for m in MISSIONS for w in m['words']}
rng = random.Random(2026)

USED_PSEUDO = set()
SIMPLE = {'a', 'i', 'o', 'u', 'é', 'ou', 'on'}

def pseudo_for(m):
    d = m['day']
    if d < 5:
        return []
    ons = [o for o in ONSETS if available_day(o + 'a') <= d and o not in ('gn', 'ph')]
    nuc = [n for n in NUCLEI if available_day('l' + n) <= d]
    simple = [n for n in nuc if n in SIMPLE]
    from segment import CL1, CL2, CL3
    ons += [c for c in sorted(CL1 | CL2 | CL3) if available_day(c + 'a') <= d and rng.random() < .5]
    new_g = m['new'] if m['new'] in SKILL_DAY and m['new'] not in ('e_silent', 'silent_final', 'ent_verb') else None
    out, tries = [], 0
    while len(out) < 3 and tries < 6000:
        tries += 1
        n_syl = 2
        sy = []
        for k in range(n_syl):
            pool = nuc if (k == 0 or rng.random() < .3) else simple
            sy.append(rng.choice(ons) + rng.choice(pool))
        if len(set(sy)) < len(sy): continue
        if sum(1 for s in sy if not any(s.endswith(x) for x in SIMPLE)) > 1: continue
        w = ''.join(sy)
        if d >= 33 and rng.random() < .25 and w[-1] in 'aiou':
            w += rng.choice(['l', 'r'])
        if len(w) > 7: continue
        if available_day(w) > d or w in all_words or w in out or w in USED_PSEUDO: continue
        if zf(w, 'fr') >= 1.0 or zf(w, 'en') >= 2.0: continue
        if new_g and len(out) < 2 and not any(sk == new_g for _, sk in segment(w)): continue
        out.append(w)
    USED_PSEUDO.update(out)
    return out

FROZEN = {int(k): p for k, p in json.load(open(os.path.join(HERE, 'pseudo_frozen.json'))).items()}
USED_PSEUDO.update(p for ps in FROZEN.values() for p in ps)
for m in MISSIONS:
    if m['pseudo'] is None:
        m['pseudo'] = FROZEN[m['day']] if m['day'] in FROZEN else (pseudo_for(m) if m['kind'] not in ('BOOK', 'CHECK') else [])
    for p in m['pseudo']:
        if zf(p, 'fr') >= 1.0: errors.append(f"D{m['day']:03d} pseudo '{p}' is a French word")
        if available_day(p) > m['day']: errors.append(f"D{m['day']:03d} pseudo '{p}' not decodable")

# ---- dictation (build) items with distractor tiles
CONF_TILE = {'u': 'ou', 'ou': 'u', 'b': 'd', 'd': 'b', 'p': 'b', 't': 'd', 'f': 'v', 'v': 'f', 'ch': 'j', 'j': 'ch',
             'on': 'an', 'an': 'on', 'in': 'an', 'en': 'an', 'é': 'è', 'è': 'é', 'o': 'au', 'au': 'o', 'eau': 'au',
             'm': 'n', 'n': 'm', 'l': 'r', 'r': 'l', 'i': 'é', 'a': 'o', 's': 'ss', 'ss': 's', 'c': 'g', 'g': 'c',
             'oi': 'ou', 'ai': 'è', 'eu': 'ou', 'gn': 'n', 'qu': 'c', 'ain': 'in', 'oin': 'oi', 'un': 'in', 'ph': 'f'}
for m in MISSIONS:
    d = m['day']
    cand = [w for w in m['words'] if len(tiles(w)) >= 2 and strip(w) not in FUNCTION_WORDS][:4]
    build = []
    for w in cand[:3]:
        t = tiles(w)
        dis = []
        for g in t:
            c = CONF_TILE.get(g)
            if c and available_day((c + 'a') if c[0] not in 'aeiouéèêy' else ('l' + c)) <= d and c not in t and c not in dis:
                dis.append(c)
        build.append({'word': w, 'tiles': t, 'distractors': dis[:2]})
    m['build'] = build
    if m['kind'] in ('NEW', 'PRACTICE') and d >= 5 and not any(b['distractors'] for b in build):
        warnings.append(f'D{d:03d} no distractor tile available')

if '--json' in sys.argv:
    out = sys.argv[sys.argv.index('--json') + 1]
    data = {'version': '3.0.0-draft', 'status': 'pending_specialist_review',
            'skills': SKILL_DAY, 'function_words': FUNCTION_WORDS,
            'worlds': [{'n': i + 1, 'title': TITLES[i], 'missions': [m['day'] for m in w]} for i, w in enumerate(WORLDS)],
            'missions': MISSIONS}
    data['heldout'] = json.load(open(os.path.join(HERE, 'heldout.json')))
    json.dump(data, open(out, 'w'), ensure_ascii=False, indent=1)

# oral games are heard: their answer keys must follow the sounds, not the spelling (pot / peau, « lune » = 1 syllable)
from oral_check import check as _oral_check
errors += ['E ' + e for e in _oral_check(MISSIONS)]
print(f'{len(MISSIONS)} missions, {sum(len(m["words"]) for m in MISSIONS)} reading words, '
      f'{sum(len(m["story"]) for m in MISSIONS)} child-read sentences, {sum(len(m["pseudo"]) for m in MISSIONS)} invented words')
print(f'ERRORS {len(errors)}'); [print('  E', e) for e in errors]
if not HAVE_WF:
    warnings.append('wordfreq not installed: invented-word and rare-word checks skipped (pip install wordfreq)')
print(f'WARNINGS {len(warnings)}'); [print('  W', w) for w in warnings]
if __name__ == '__main__':
    sys.exit(1 if errors else 0)
