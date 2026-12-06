"""Validator for the Paillette parcours v3 content.

Run from the repository root:
    python3 tools/parcours/validate.py --json content/parcours/parcours-v3.json
Exit code 1 if any error. Needs `pip install wordfreq` for the invented-word checks (skipped with a warning otherwise).
"""
import re
import unicodedata, sys, json, random, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
try:
    from wordfreq import zipf_frequency as zf
    HAVE_WF = True
except ImportError:  # frequency checks disabled
    HAVE_WF = False
    def zf(w, lang):
        return 0.0
from segment import segment, available_day, SKILL_DAY, FUNCTION_WORDS, tiles, strip, sound_key, tile_ph
from content_w1_w2 import W1, W2
from content_w3_w4 import W3, W4
from content_w5_w7 import W5, W6, W7

WORLDS = [W1, W2, W3, W4, W5, W6, W7]
TITLES = ['La Prairie', 'La Forêt', 'La Rivière', 'Les Montagnes', 'Le Village', 'La Bibliothèque', 'Le Château']
MISSIONS = [m for w in WORLDS for m in w]
# the narrated layer (narration, question, options and their pictures, word of the day, home activity, hook) comes from
# the reviewed stories; the content files keep the child-read data (words, sentences, models, oral games)
import stories_v2 as STORIES_V2
STORIES_V2.apply(MISSIONS)
# rebus/picture words allowed in child-read text before they are decodable (shown as picture + word)
REBUS = {'paillette'}
CONFUSABLE = [('f', 'v'), ('ch', 'j'), ('t', 'd'), ('p', 'b'), ('on', 'an'), ('an', 'en'), ('c', 'g'), ('s', 'z')]

ENT_NOUNS = {'dent', 'vent', 'serpent', 'lentement', 'souvent', 'argent', 'moment', 'ensemble'}

def tokens(sentence):
    s = sentence.replace('+', '§')
    # « œ » (bœuf, sœur, cœur) is outside À-ÿ: without it « bœuf » was cut into « b » + « uf » (team step I)
    return [t.replace('§', '+') for t in re.findall(r"[A-Za-zÀ-ÿœŒæÆ'§]+", s)]

errors, warnings = [], []
# oral games: two « non » words for first/last-sound games, a blending game in missions 1-30 (oral_check.complete)
from oral_check import complete as _complete_oral
_complete_oral(MISSIONS)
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

# review E1 (C17): the revisions' own gap sentences (content_w1_w2.FW_REV) are decodable on their day and differ from
# the mission's
from content_w1_w2 import FW_REV
for _d, _items in FW_REV.items():
    _own = {x['t'] for x in day_of[_d].get('fw') or []}
    for _t, _ans, _others in _items:
        if _t in _own:
            errors.append(f"D{_d:03d} revision gap sentence « {_t} » is already a mission item")
        if _ans not in _t.split():
            errors.append(f"D{_d:03d} revision gap sentence « {_t} » does not contain « {_ans} »")
        for _tok in tokens(_t):
            if available_day(_tok) > _d:
                errors.append(f"D{_d:03d} revision gap sentence « {_t} »: « {_tok} » needs day {available_day(_tok)}")

# review E1 (B13): the word an accent note shows is read on that day (or before), and the note says no sound notation
from content_w5_w7 import NOTES
for _d, (_w, _t) in NOTES.items():
    if available_day(_w) > _d:
        errors.append(f"D{_d:03d} note: « {_w} » is not decodable yet")
    if re.search(r'/[^/\s]{1,5}/', _t):
        errors.append(f"D{_d:03d} note: sound notation in « {_t} »")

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

# review E1 (A2, A6): only taught spellings are read (« parfum »: um is never taught); the game never tells the child
# « Tu sais lire » for finishing (cahier § 6)
for m in MISSIONS:
    for w in m['words'] + m['pseudo'] + [x for x in m['story']]:
        for _tok in tokens(w):
            if any(g == 'um' for g, _ in segment(_tok)):
                errors.append(f"D{m['day']:03d} « {_tok} »: « um » is never taught")
    for _txt in (m['narr'], m['hook'], m['model'] or ''):
        if re.search(r'tu sais lire', _txt, re.I):
            errors.append(f"D{m['day']:03d} « Tu sais lire » (cahier § 6: never for finishing)")

# ---- invented words follow French spelling (no « n » before p/b/m, no ambiguous final « il »)
from foils import phonotactic_errors, blind_pattern, matches, first_last, substitute, toks, skill_tiles, RUDE, IRREGULAR, one_sound
for m in MISSIONS:
    for p in m['pseudo']:
        for e in phonotactic_errors(p):
            errors.append(f"D{m['day']:03d} pseudo '{p}': {e}")

# ---- diagnostic foils for « read, then choose the voice » (F5 real words, F7 invented words): see foils.py
FOILS_PATH = os.path.join(HERE, 'foils_frozen.json')
FOILS_FROZEN = json.load(open(FOILS_PATH, encoding='utf-8')) if os.path.exists(FOILS_PATH) else {}
GENERATED = set()           # invented foils (need a recording)
_fbank = []                 # (text, pseudo) in mission order
_taken = {strip(w.rstrip('+')).lower() for m in MISSIONS for w in m['words']} | {p for m in MISSIONS for p in m['pseudo']}
foils_used = {}           # mission:word -> invented foils it uses (written back to foils_frozen.json)

def _gdist(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        prev, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            prev, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prev + (x != y))
    return d[-1]

from homophones import sounds_like
# review p3: close sounds stay apart until the mission that contrasts them (session.js APART_UNTIL): no « rulé » voice
# for « roulé » before the u/ou contrast, no tile u in the dictation of « mou »
APART_UNTIL = [('e_schwa', 'é', 20), ('u', 'ou', 22), ('f', 'v', 26)]   # review p7: u / ou side by side from the day of ou
def _skills(w):
    return {sk for _, sk in segment(w)}
def apart_clash(w, f, d):
    """True when the foil f brings the close sound of one the word w has, before their contrast mission."""
    a, b = _skills(w), _skills(f)
    return any(d < until and ((x in a and y in b and y not in a) or (y in a and x in b and x not in a)) for x, y, until in APART_UNTIL)
AUTHORED_FOILS = []
def select_foils(m, w, pseudo):
    d, P = m['day'], toks(w)
    G = m['new'] if m['kind'] == 'NEW' and skill_tiles(w, m['new']) else None
    key = f"{d}:{w.rstrip('+')}"
    hk = sound_key(P)
    pool = [t for t, ps in _fbank if (ps or not pseudo) and t.rstrip('+') != w.rstrip('+').lower() and sound_key(toks(t)) != hk
            and not apart_clash(w, t, d) and not (d <= 30 and ps and sounds_like(t)) and (d > 30 or one_sound(toks(t), P))
            and not (d <= 30 and t in m['pseudo'])]   # review p5: a voice is never another of today's invented words (read after)
    pool = sorted(set(pool), key=lambda t: (_gdist(toks(t), P), t))
    chosen, keys = [], {hk}
    def take(t):
        k = sound_key(toks(t))
        if t and k not in keys:
            chosen.append(t); keys.add(k); return True
        return False
    frozen = FOILS_FROZEN.get(key, [])
    # review p2: authored foils first (M23 « sur »: « sour » and « sor », the contrast of the day)
    for t in m.get('vfoils', {}).get(w.rstrip('+'), []):
        if t not in _taken and phonotactic_errors(t):
            errors.append(f'D{d:03d} authored voice foil {t!r} breaks the spelling rules')
        if d <= 30 and not one_sound(toks(t), P):
            errors.append(f'D{d:03d} authored voice foil {t!r} of « {w} » differs by more than one sound (review p5)')
        if take(t) and t not in _taken:
            GENERATED.add(t)
        AUTHORED_FOILS.append((t, d))
    seg = [(g, sk) for g, sk in segment(w) if g]
    sounded = [i for i, (g, sk) in enumerate(seg) if tile_ph(g, sk)]
    def invent(gi, ok, share=True):
        """An invented foil changing tile `gi`: the frozen one if it still fits, else a new one (frozen afterwards)."""
        # review p3: a frozen foil a reordered mission cannot read yet is replaced; in missions 1-30 an invented foil
        # never sounds like a real word (« mér » = mer, homophones.py)
        fits = lambda f: ok(f) and not re.search(r'([aiouyéè])\1', f) and available_day(f) <= d and not (d <= 30 and sounds_like(f)) and not apart_clash(w, f, d) and (d > 30 or one_sound(toks(f), P))
        for f in [f for f in frozen if f not in chosen and fits(f)] or [f for f in substitute(w.rstrip('+'), gi, d, zf, _taken) if fits(f)]:
            if take(f):
                GENERATED.add(f); _taken.add(f); foils_used.setdefault(key, []).append(f)
                if share:   # review p5: the extra voices of 1-30 (step 4) are not offered to later missions
                    _fbank.append((f, True))
                return True
        return False
    # 1. differs only at the new sound (blind reader)
    if G:
        pat = blind_pattern(w, G)
        alts = [t for t in pool if matches(pat, toks(t))]
        alts.sort(key=lambda t: (not first_last(P, toks(t)), _gdist(toks(t), P)))
        if not (alts and take(alts[0])):
            invent(skill_tiles(w, G)[0], lambda f: matches(pat, toks(f)))
        # a second foil that differs only at the new sound, when the game already has one (no new recording)
        for t in alts[1:]:
            if first_last(P, toks(t)) and take(t):
                break
    # 2. starts and ends like the target (first-and-last-letter reader)
    if len(P) >= 3 and not any(first_last(P, toks(t)) for t in chosen):
        fl = [t for t in pool if first_last(P, toks(t))]
        if not any(take(t) for t in fl):
            inner = [i for i in sounded[1:-1] if not (G and i in skill_tiles(w, G))] or sounded[1:-1]
            for gi in sorted(inner, key=lambda i: -SKILL_DAY.get(seg[i][1], 0)):
                if invent(gi, lambda f: first_last(P, toks(f))):
                    break
    # 3. the closest other words complete the choice (and give some variety from one game to the next)
    for t in pool:
        if len(chosen) >= 4:
            break
        take(t)
    # 4. review p5 (missions 1-30): only one-sound foils are allowed, so a word read on several days gets more invented
    # ones (one tile changed each), enough for a new pair of voices every time (vary_pair)
    if d <= 30:
        for gi in sounded * 2:
            if len(chosen) >= 6:
                break
            invent(gi, lambda f: not weak_foil(w, f), share=False)
    return chosen

# review p4: a word read again in missions 1-30 never comes back with the same two voices (« fini »: fifi, mini in
# M18 and M20): the first pair of its foils not used before, keeping a foil that starts and ends like it if the
# first pair had one (a first-and-last-letter reader must still fail)
_pairs_used = {}
_letters = lambda t: re.sub(r'[^a-zàâçéèêëîïôûùœ]', '', t.lower())
def weak_foil(w, f):
    """session.js weakFoil: a foil she could reject without reading it (a fragment of the word, the word inside it, or
    three letters longer or shorter); the game replaces it, so it must not be counted as one of the two voices."""
    a, b = _letters(w), _letters(f)
    # review p8: « po » for « pou » is the ou -> o misreading itself (she must read the whole ou), not a fragment
    if 'ou' in a and a.replace('ou', 'o', 1) == b:
        return False
    return (len(b) <= 2 and len(a) >= 4) or b in a or a in b or abs(len(a) - len(b)) >= 3
def vary_pair(m, w, chosen, pseudo=False):
    if m['day'] > 30 or len(chosen) < 2:
        return chosen
    d, P, key = m['day'], toks(w), w.rstrip('+').lower()
    hk = sound_key(P)
    fl = lambda t: first_last(P, toks(t))
    # candidates: the selected foils, then the closest items the game already has (no new recording), never weak,
    # never sounding like the word or like each other, never a close sound before its contrast
    extra = sorted({t for t, ps in _fbank if (ps or not pseudo) and t.rstrip('+') != key and t not in chosen},
                   key=lambda t: (_gdist(toks(t), P), t))
    cands, keys = [], {hk}
    for t in list(chosen) + extra:
        k = sound_key(toks(t))
        if k in keys or weak_foil(w, t) or apart_clash(w, t, d) or (t not in chosen and t in GENERATED and sounds_like(t)) or not one_sound(toks(t), P):
            continue
        cands.append(t); keys.add(k)
        if len(cands) >= 8:
            break
    if len(cands) < 2:
        return chosen
    need_fl = any(fl(t) for t in cands)
    seen = _pairs_used.setdefault(key, set())
    pairs = [(a, b) for i, a in enumerate(cands) for b in cands[i + 1:] if not need_fl or fl(a) or fl(b)]
    for a, b in pairs:
        if frozenset((a, b)) not in seen:
            seen.add(frozenset((a, b)))
            return [a, b] + [t for t in chosen if t not in (a, b)]
    return chosen

for m in MISSIONS:
    for w in m['words']:
        if strip(w.rstrip('+')).lower() not in FUNCTION_WORDS:   # « chantent+ » keeps its mark: silent -ent
            _fbank.append((strip(w).lower() + ('+' if w.endswith('+') else ''), False))
    for p in m['pseudo']:
        _fbank.append((p, True))
    m['voice_foils'] = {}
    for w in m['words']:
        if len(toks(w)) >= 1:
            m['voice_foils'][w.rstrip('+')] = vary_pair(m, w, select_foils(m, w, False))
    for p in m['pseudo']:
        m['voice_foils'][p] = vary_pair(m, p, select_foils(m, p, True), True)
for k, fs in foils_used.items():
    for f in fs:
        if phonotactic_errors(f) or f in RUDE or f in IRREGULAR or available_day(f) > int(k.split(':')[0]):
            errors.append(f'invented foil {f!r} for {k} breaks the rules')
if HAVE_WF and foils_used != FOILS_FROZEN:
    fresh = sum(len([f for f in v if f not in FOILS_FROZEN.get(k, [])]) for k, v in foils_used.items())
    json.dump(dict(sorted(foils_used.items(), key=lambda kv: (int(kv[0].split(':')[0]), kv[0]))), open(FOILS_PATH, 'w', encoding='utf-8'),
              ensure_ascii=False, indent=0)
    warnings.append(f'foils_frozen.json updated: {fresh} new invented foils (to record)')

# ---- sentence variants (F8): real, grammatical, one word changed, never a homophone (learning sciences W1)
from content_variants import VARIANTS
from segment import phonemes as _phon
def _sound(tok):
    # review E1 (A4): a verb in -ent is heard without its ending (« chantent » sounds like « chante »)
    _b = strip(tok.rstrip('+')).lower()
    if not tok.endswith('+') and _b.endswith('ent') and len(_b) > 4 and _b not in ENT_NOUNS:
        tok = tok + '+'
    p = _phon(tok.lower())
    return sound_key(p) if p is not None else tok.lower()
_used_variants = set()
for m in MISSIONS:
    if m['kind'] == 'BOOK':
        continue
    for sent in m['story']:
        clean = sent.replace('+', '')
        vs = VARIANTS.get(clean)
        if not vs or len(vs) != 2 or len(set(vs)) != 2:
            errors.append(f"D{m['day']:03d} sentence « {clean} » needs two variants in content_variants.py"); continue
        _used_variants.add(clean)
        a = tokens(clean)
        for v in vs:
            b = tokens(v)
            diff = [i for i, (x, y) in enumerate(zip(a, b)) if x != y]
            if len(a) != len(b) or len(diff) != 1:
                errors.append(f"D{m['day']:03d} variant « {v} » must differ from « {clean} » by exactly one word"); continue
            x, y = a[diff[0]], b[diff[0]]
            if re.sub(r"[\w'’]", '', v) != re.sub(r"[\w'’]", '', clean):
                errors.append(f"D{m['day']:03d} variant « {v} »: punctuation must stay the same")
            if _sound(x) == _sound(y):
                errors.append(f"D{m['day']:03d} variant « {v} »: « {y} » sounds like « {x} »")
            known = y.lower() in all_words or (HAVE_WF and zf(y.lower(), 'fr') >= 2.0) or y in ('Lulu', 'Lili', 'Momo', 'Nina', 'Fifi', 'Nono', 'Sami', 'Julie')
            if not known:
                errors.append(f"D{m['day']:03d} variant « {v} »: « {y} » is not a word a child knows")
            if y.lower() in FUNCTION_WORDS or x.lower() in ('le', 'la', 'les', 'un', 'une', 'des', 'du', "l'"):
                errors.append(f"D{m['day']:03d} variant « {v} »: an article never changes (agreement)")
for k in set(VARIANTS) - _used_variants:
    errors.append(f'content_variants.py: « {k} » is not a child-read sentence any more')

# ---- explanations (pedagogy W6): blend with sounds, never letter names (« l et a, ça fait la » is read « èl et a »);
# « collées » means two letters / one sound, so clusters are « deux lettres qui se suivent »; definitions are sentences
for m in MISSIONS:
    t = m['model'] or ''
    if re.search(r"\b[a-zéè]{1,2} et [a-zéè]{1,2}\s*(, ça fait|:)\s*«", t) or re.search(r"\b[a-zé]{1,2} et [aeiouéè], « ", t):
        errors.append(f"D{m['day']:03d} model blends letter names: {t}")
    if m['new'] in ('CL1', 'CL2', 'CL3') and 'collé' in (t + m['title']).lower():
        errors.append(f"D{m['day']:03d} « collées » is for two letters that make one sound, not for {m['new']}")
    if re.search(r'\b(voyelles?|consonnes?)\b', t) and not re.search(r'\b(voyelles?|consonnes?), des lettres comme', t):
        errors.append(f"D{m['day']:03d} model uses « voyelle/consonne » without saying what it is")
    if m['vocab'] and not m['vocab'][1].startswith('=') and re.match(r"(qui|elle|il|des|les|quand)\b", m['vocab'][1]):
        errors.append(f"D{m['day']:03d} definition « {m['vocab'][0]}, c'est {m['vocab'][1]} » is not a French sentence")

# ---- the held-out test words (H1, H7) never appear in writing in the game (learning sciences W6)
_held = json.load(open(os.path.join(HERE, 'heldout.json'), encoding='utf-8'))
_held_words = {w.lower() for k in ('H1', 'H7') for w in _held[k]['real'] + _held[k]['invented']}
for m in MISSIONS:
    written = m['words'] + m['story'] + [m['a']] + m['foils'] + [m['title']] + (list(m['vocab'][:2]) if m['vocab'] else [])
    for t in written:
        for tok in tokens(t):
            if strip(tok.rstrip('+')).lower() in _held_words:
                errors.append(f"D{m['day']:03d} « {tok} » is a held-out test word shown in writing ({t})")

# ---- words a five-year-old knows (F9 « vrai mot »): every entry is a child-read word
from content_known import KNOWN, SYLLABLES
for k in sorted(KNOWN - all_words):
    errors.append(f'content_known.py: « {k} » is not a child-read word')

# ---- tile sounds = pronunciation (pedagogy W2): every tiled word, invented word and foil says what pron.json says
PRON = json.load(open(os.path.join(HERE, 'pron.json'), encoding='utf-8'))['words']
def check_pron(w, where):
    from segment import phonemes as _ph
    got = _ph(w)
    key = w.rstrip('+')
    if got is None:
        errors.append(f'{where} « {key} »: a tile cannot be read {segment(w)}')
    elif key not in PRON:
        errors.append(f'{where} « {key} »: no confirmed pronunciation in pron.json (tiles say « {" ".join(got)} »)')
    elif ' '.join(got) != PRON[key]:
        errors.append(f'{where} « {key} »: tiles say « {" ".join(got)} », pron.json says « {PRON[key]} »')
for _t, _d in AUTHORED_FOILS:
    check_pron(_t, f'D{_d:03d} authored voice foil')

# ---- dictation (build) items with distractor tiles
CONF_TILE = {'u': 'ou', 'ou': 'u', 'b': 'd', 'd': 'b', 'p': 'b', 't': 'd', 'f': 'v', 'v': 'f', 'ch': 'j', 'j': 'ch',
             'on': 'an', 'an': 'on', 'in': 'an', 'en': 'on', 'é': 'i', 'è': 'a', 'o': 'ou', 'au': 'ou', 'eau': 'ou',
             'm': 'n', 'n': 'm', 'l': 'r', 'r': 'l', 'i': 'é', 'a': 'o', 's': 'ss', 'ss': 's', 'c': 'g', 'g': 'c',
             'oi': 'ou', 'ai': 'a', 'eu': 'ou', 'gn': 'n', 'qu': 'g', 'ain': 'an', 'oin': 'oi', 'un': 'on', 'ph': 'v'}
SILENT_CONS = {'silent_final', 'ent_verb'}

def spells_same(tiles_, i, d):
    """True when tile i replaced by d still reads like the word: a homophone spelling (« dant » for « dent »)."""
    w2 = ''.join(tiles_[:i] + [d] + tiles_[i + 1:])
    from segment import phonemes as _p
    a, b = _p(''.join(tiles_)), _p(w2)
    return b is not None and sound_key(a) == sound_key(b)

for m in MISSIONS:
    d = m['day']
    # dictation targets the child can spell from the sounds alone: no silent consonant (« chat », « lapins »,
    # « chantent ») whose letter only memory gives; a final silent e is taught (D33) and its tile is given
    cand = [w for w in (m.get('build_words') or m['words']) if len(tiles(w)) >= 2 and strip(w) not in FUNCTION_WORDS
            and not any(sk in SILENT_CONS for _, sk in segment(w))][:4]
    for w in m.get('build_words') or []:
        if available_day(w) > d:
            errors.append(f"D{d:03d} dictation word « {w} » needs day {available_day(w)}")
    build = []
    for w in cand[:3]:
        t = tiles(w)
        dis = []
        for g in t:
            c = CONF_TILE.get(g)
            if d <= 30 and {g, c} in ({'m', 'n'}, {'u', 'n'}):   # look-alikes never side by side before their contrast
                continue
            if any(d < until and {g, c} == {x.replace('e_schwa', 'e'), y} for x, y, until in APART_UNTIL):
                continue
            if c and available_day((c + 'a') if c[0] not in 'aeiouéèêy' else ('l' + c)) <= d and c not in t and c not in dis \
                    and not any(spells_same(t, i, c) for i in range(len(t))):
                dis.append(c)
        # review p3: the first missions have no close letter to offer: a known letter that is not in the word, so the
        # last stone is never found by elimination (M4: li with l, i and a)
        if not dis and d <= 30:
            known = [x for x in ('a', 'i', 'o', 'l', 'r', 'm', 'é', 'u', 's', 'f', 'n', 'ch', 'ou', 'v')
                     if available_day(x + 'a' if x not in ('a', 'i', 'o', 'u', 'ou', 'é') else 'l' + x) <= d and x not in t
                     and not any(d < until and {g_, x} == {a_.replace('e_schwa', 'e'), b_} for g_ in t for a_, b_, until in APART_UNTIL)]
            dis = known[-1:]
            # review p9: no letter outside the word is known yet (M5 « Ali »: a, l, i are all the letters): a second copy of
            # one of its consonants, so the last stone is still never found by elimination
            if not dis:
                dis = [g for g in t if g not in ('a', 'i', 'o', 'u', 'ou', 'é')][:1]
        # review p2: a long word (« animal », 6 stones) gets one wrong stone, not two
        build.append({'word': w, 'tiles': t, 'distractors': dis[:1 if len(t) >= 5 else 2]})
    m['build'] = build
    if m['kind'] in ('NEW', 'PRACTICE') and d >= 5 and not any(b['distractors'] for b in build):
        warnings.append(f'D{d:03d} no distractor tile available')
    for b in build:   # re-check what is offered (pedagogy W7): never a homophone spelling, never a silent letter
        if any(sk in SILENT_CONS for _, sk in segment(b['word'])):
            errors.append(f"D{d:03d} dictation « {b['word']} » has a silent consonant")
        for c in b['distractors']:
            if c not in b['tiles'] and any(spells_same(b['tiles'], i, c) for i in range(len(b['tiles']))):   # p9: a second copy is not a spelling
                errors.append(f"D{d:03d} dictation « {b['word']} »: tile « {c} » spells the same sounds")

# ---- rich stories (stories_v2.py, B2; pedagogy W9, W10): length, inference, Paillette, voice, options, words of the day
SW = STORIES_V2.STORIES
_words = lambda s: [t for t in s.split() if re.search(r'\w', t)]
_unquoted = lambda s: re.sub(r'«[^»]*»', '', s)
FIRST_PERSON = re.compile(r"\b(je|me|moi|mon|ma|mes|nous|notre|nos)\b|\b[jm]['’]", re.I)
ARTICLES = {'le', 'la', 'les', 'un', 'une', 'des', 'du', "l'", 'au', 'aux'}
if sorted(SW) != list(range(1, 101)):
    errors.append('stories_v2.py: STORIES must have the days 1 to 100')
for i, w in enumerate(WORLDS):
    sw = STORIES_V2.WORLDS[i + 1]
    if sw['missions'] != (w[0]['day'], w[-1]['day']):
        errors.append(f"stories_v2.py: world {i + 1} covers {sw['missions']}, the content files {w[0]['day']}-{w[-1]['day']}")
    if not all(sw.get(k) for k in ('name', 'landmark', 'spine', 'habitat')):
        errors.append(f'stories_v2.py: world {i + 1} needs a name, a landmark, a spine and a habitat')
for m in MISSIONS:
    d, s = m['day'], SW[m['day']]
    n = len(_words(s['narr']))
    if not 30 <= n <= 55:
        errors.append(f'D{d:03d} narration has {n} words (30-55)')
    if s['qtype'] not in ('literal', 'inference', 'vocabulary'):
        errors.append(f"D{d:03d} question type « {s['qtype']} »")
    if len(_words(s['hook'])) > 16 or re.search(r'[.!?…](?=\s+\S)', s['hook'].strip()):
        errors.append(f"D{d:03d} hook must be one short sentence: {s['hook']}")
    # the narrator tells the story; Paillette never speaks in words (quoted speech of other characters is fine)
    for field, text in [('narr', s['narr']), ('hook', s['hook']), ('q', s['q']), ('def', s['vocab'][1])] + [('option', o) for o in [s['a'], *s['foils']]]:
        if FIRST_PERSON.search(_unquoted(text)):
            errors.append(f'D{d:03d} {field} speaks in the first person: {text}')
    # one clearly right answer: three different options that never sound alike, not even with another article
    opts = [s['a'], *s['foils']]
    if len(s['foils']) != 2 or len({o.lower() for o in opts}) != 3:
        errors.append(f'D{d:03d} story options must be one answer and two different foils: {opts}')
    heard = [tuple(_sound(t) for t in tokens(o)) for o in opts]
    bare = [tuple(_sound(t) for t in tokens(o) if t.lower() not in ARTICLES) for o in opts]
    if len(set(heard)) != 3 or len(set(bare)) != 3:
        errors.append(f'D{d:03d} story options sound alike: {opts}')
    for o in opts:
        if len(_words(o)) > 6:
            errors.append(f'D{d:03d} option « {o} » is longer than six words')
    # the word of the day is in its own story, then in at least two later ones (the last two days: in every later
    # story, and in the finale lines)
    rx = re.compile(STORIES_V2.vocab_pattern(s['vocab'][0]), re.I)
    if not rx.search(s['narr']):
        errors.append(f"D{d:03d} word of the day « {s['vocab'][0]} » is not in its narration")
    later = STORIES_V2.reuses(d)
    finale = [k for k, (tag, t) in STORIES_V2.LINES.items() if tag.startswith('finale') and rx.search(t)]
    # Fables F1: in the fable layer only the fables' own words (STORIES_V2.FABLE_VOCAB) must come back (twice, in the
    # fable or after it); a Paillette word left on a fable mission is told that day only (no forced comeback)
    if STORIES_V2.FABLE_MODE:
        if d in STORIES_V2.FABLE_VOCAB and d <= 98 and len(later) < 2:
            errors.append(f"D{d:03d} fable word of the day « {s['vocab'][0]} » comes back in {len(later)} later narrations {later}")
    elif (len(later) < 2) if d <= 98 else (len(later) + len(finale) < 101 - d):
        errors.append(f"D{d:03d} word of the day « {s['vocab'][0]} » comes back in {len(later)} later narrations {later}")
    # worlds 1-2 (pre-readers): a picture on every option, three different pictures
    if d <= 28:
        p = s['pics'] or {}
        pics = [p.get('a'), *p.get('foils', [])]
        if len(pics) != 3 or not all(pics) or len(set(pics)) != 3:
            errors.append(f'D{d:03d} story options need three different pictures (worlds 1-2): {p}')
    elif s['pics'] and len({s['pics']['a'], *s['pics']['foils']}) != 3:
        errors.append(f'D{d:03d} story pictures must differ')
inf = sum(SW[d]['qtype'] == 'inference' for d in SW)
if inf < 30:
    errors.append(f'only {inf} inference questions in the stories (at least 30 %)')
with_p = sum('Paillette' in SW[d]['narr'] for d in SW)
if with_p < 80:
    errors.append(f'Paillette is in {with_p} narrations (at least 80)')
# no picture strategy: a picture seen in three or more choices of worlds 1-2 is right in at most two thirds of them
_seen, _right = {}, {}
for d in range(1, 29):
    p = SW[d]['pics']
    _right[p['a']] = _right.get(p['a'], 0) + 1
    for x in [p['a'], *p['foils']]:
        _seen[x] = _seen.get(x, 0) + 1
for x, k in _seen.items():
    if k >= 3 and _right.get(x, 0) * 3 > k * 2:
        errors.append(f'picture {x} is the right answer in {_right[x]} of its {k} story choices (worlds 1-2)')
# no yes/no strategy: the answer is the only « oui » (or the only « non ») in at most half of the yes/no questions
_yn = [d for d in SW if all(re.match(r'(oui|non)\b', o) for o in [SW[d]['a'], *SW[d]['foils']])]
_lone = [d for d in _yn if [o.split(',')[0] for o in SW[d]['foils']].count(SW[d]['a'].split(',')[0]) == 0]
if len(_lone) * 2 > len(_yn):
    errors.append(f'the answer is the lone « oui » or « non » in {len(_lone)} of {len(_yn)} yes/no story questions: {_lone}')
# yesterday's word is recalled by its picture: every word of the day has its own picture
_vp = [SW[d]['vocab'][2] for d in SW]
for x in sorted({x for x in _vp if _vp.count(x) > 1}):
    errors.append(f'picture {x} is used by two words of the day')

# ---- review p1 (missions 1-30): full sentences around every sound, the Lumi's sound in its story, titles that
# match the story, closed lists of familiar pictured words for the listening games, familiar reading words, and
# characters read only once a story has introduced them
SOUND_MARK = re.compile(r"/(?:ill|ou|on|an|en|in|un|eu|oi|ch|gn|[a-zéè])/|\{[^{}]+\}")
CONTINUATION = re.compile(r"^[a-zàâçéèêëîïôûù]")

def spoken_chunks(text):
    """Narrator chunks of a spoken text, as build_runtime.spoken() cuts it around sound and Robin clips."""
    out, last = [], 0
    for mt in SOUND_MARK.finditer(text):
        out.append((text[last:mt.start()], True)); last = mt.end()
    out.append((text[last:], False))
    return out

def sentence_errors(text, strict=True):
    errs = []
    parts = spoken_chunks(text)
    for i, (chunk, before_sound) in enumerate(parts):
        c = chunk.strip()
        bare = c.strip(' .,;:!?…')
        if i > 0 and bare and not re.fullmatch(r"(«[^»]+»[\s,.!?…]*)+", c):
            if CONTINUATION.match(c.lstrip('.;:!?… ')):
                errs.append(f'a narrator part starts in the middle of a sentence after a sound: « {c[:40]} »')
        if strict and before_sound and bare and not c.endswith(':'):
            errs.append(f'a sound is not announced at the end of a full sentence (« … Écoute : »): « …{c[-40:]} »')
    return errs

from content_blend import FAMILIAR
_emoji = json.load(open(os.path.join(HERE, 'emoji.json'), encoding='utf-8'))
NAMES = {'lili', 'momo', 'lulu', 'lola', 'rémi', 'sami', 'fifi', 'nono', 'nina', 'léon', 'julie', 'papi', 'ali'}
UNFAMILIAR = {'élu', 'ému', 'mari', 'nul', 'fumé', 'filé', 'niché', 'séché', 'lâché', 'fâché', 'élevé', 'semé', 'opéra',
              'pilé', 'pari', 'poli', 'vu', 'lé', 'mé', 'me', 'ne', 'se', 'mu', 'ru', 'ou'}
GRAMMAR_TITLE = re.compile(r"\b(lettres?|sons?|mots?|phrases?|petits mots)\b", re.I)
NEW_SOUND = {'a': '/a/', 'i': '/i/', 'l': '/l/', 'r': '/r/', 'o': '/o/', 'm': '/m/', 'u': '/u/', 'é': '/é/', 's': '/s/',
             'f': '/f/', 'n': '/n/', 'e_schwa': '/e/', 'ch': '/ch/', 'ou': '/ou/', 'v': '/v/', 'p': '{pa}'}
_deacc = lambda w: ''.join(c for c in __import__('unicodedata').normalize('NFD', w.lower()) if c.isalpha())
introduced = set()
for m in MISSIONS:
    d = m['day']
    for field in ('model', 'narr', 'hook', 'title'):
        for e in sentence_errors(m.get(field) or '', strict=d <= 30):
            errors.append(f'D{d:03d} {field}: {e}')
    if re.search(SOUND_MARK, m['hook']) or d <= 30 and re.search(SOUND_MARK, m['title']):
        errors.append(f'D{d:03d} the title and the hook are said by the narrator alone (no sound inside)')
    # review p3: in missions 1-30 a name is met BEFORE it is read: in an earlier story, or in today's opening (the
    # hook and its second line are said first; today's story comes at the end of the mission)
    met = introduced | {t.lower() for t in tokens(m['hook'] + ' ' + (m.get('frame') or ''))}
    introduced |= {t.lower() for t in tokens(m['narr'])}
    if d > 30:
        continue
    narr = m['narr']
    if m['kind'] == 'NEW':
        snd = NEW_SOUND.get(m['new'])
        if not snd or snd not in narr:
            errors.append(f"D{d:03d} the story never lets the Lumi's sound be heard ({snd})")
        elif not narr.rstrip(' !.…').endswith(snd):
            errors.append(f"D{d:03d} the story must end on the Lumi's sound ({snd})")
    if GRAMMAR_TITLE.search(m['title']):
        errors.append(f"D{d:03d} title « {m['title']} » sounds like a lesson, not a story")
    title = re.sub(r'^Livre \d+ :', '', m['title'])
    words_of = lambda x: [w for t in tokens(x) for w in re.split(r"['’]", t) if w]
    stems = {_deacc(t)[:4] for t in words_of(narr)}
    for t in words_of(title):
        if len(_deacc(t)) >= 4 and t.lower() not in ('dans', 'avec', 'pour', 'tout', 'fait') and _deacc(t)[:4] not in stems:
            errors.append(f"D{d:03d} title word « {t} » is not in the story")
    o = m.get('oral')
    heard = []
    if o and o[0] in ('premier son', 'dernier son', 'syllabes', 'rime'):
        heard = [x.replace('-', '') for x in o[2]]
    for spec, word, foils in m.get('blend') or []:
        heard += [word, *foils]
    for w in heard:
        if w not in FAMILIAR or w not in _emoji:
            errors.append(f'D{d:03d} listening game word « {w} » is not in the closed list of familiar pictured words')
    for w in m['words']:
        wl = strip(w.rstrip('+')).lower()
        if wl in UNFAMILIAR:
            errors.append(f"D{d:03d} reading word « {w} » is not a word a five-year-old knows (or its clip is doubtful)")
        if wl in NAMES and wl not in met:
            errors.append(f"D{d:03d} « {w} » is read before a story or the opening has introduced this character")
    for t in m['story']:
        for tok in tokens(t):
            if tok.lower() in NAMES and tok.lower() not in met:
                errors.append(f"D{d:03d} « {tok} » is read before a story or the opening has introduced this character")
    if any(c in ''.join(m['words'] + m['story']) for c in 'àâ'):
        errors.append(f'D{d:03d} child-read text with « à » or « â » (never taught in missions 1-30)')

# ---- review p2 (missions 1-30): bridge and own opening line, riddles, blending items, rotating foils, the u/ou and
# e/é teaching, pictures that match, nothing read before its story or its word of the day
from content_blend import BLENDS
import content_blend as _BS   # the sounds a held glide can hold (GLIDE_SOUND)
_GENERIC_FRAME = "Pour réveiller le Lumi"
_BAD_PICS = {'🦁', '🎼', '💆', '🔙', '〰️', '🔀', '🍲', '👨'}
_HOMOPHONE_PSEUDO = {'lachi', 'fouva', 'sounou'}   # « la chie », « fou va », « nounou »: invented words must not sound like words
_VOWELS = {'a', 'i', 'o', 'u', 'ou', 'é'}
_first_ph = lambda w: (OCP(w.replace('-', '')) or ['?'])[0]
from oral_check import phonemes as OCP
taught = lambda g, d: SKILL_DAY.get({'e': 'e_schwa'}.get(g, g), 999) <= d
fillers, targets = {}, {}
for m in MISSIONS:
    d = m['day']
    if d > 30:
        break
    if not m.get('frame') or m['frame'].startswith(_GENERIC_FRAME):
        errors.append(f'D{d:03d} the opening needs its own second line (stories_v2.FRAMES)')
    for e in sentence_errors(m.get('frame') or '') + sentence_errors(m.get('bridge') or ''):
        errors.append(f'D{d:03d} frame/bridge: {e}')
    if m['kind'] == 'NEW' and not m.get('bridge'):
        errors.append(f'D{d:03d} a new letter needs a bridge line from the story (`bridge`)')
    if d <= 30 and not m.get('riddle'):   # review p4: day 30's riddle too (it had the generic wording)
        errors.append(f'D{d:03d} the word of the day needs its riddle for tomorrow (stories_v2.RIDDLES)')
    if m['vocab'] and len(m['vocab']) > 2 and m['vocab'][2] in _BAD_PICS:
        errors.append(f"D{d:03d} the picture {m['vocab'][2]} does not show « {m['vocab'][0]} »")
    for t in (m['model'] or '', m['narr'], m.get('bridge') or ''):
        if m['new'] in ('u',) or m['kind'] == 'CONTRAST':
            if 'bisou' in t:
                errors.append(f'D{d:03d} « bisou » has the sound ou: never the cue for u')
    for p_ in m['pseudo']:
        if p_ in _HOMOPHONE_PSEUDO:
            errors.append(f'D{d:03d} invented word « {p_} » sounds like real words')
    # blending: 2-3 items, short first; glides of taught continuous sounds ending on a vowel; never the model's clip
    items = BLENDS.get(d, [])
    if not 2 <= len(items) <= 3:
        errors.append(f'D{d:03d} blending: {len(items)} items (2 or 3)')
    model_clips = set(re.findall(r'\{([^{}]+)\}', m['model'] or ''))
    for spec, word, foils in items:
        if spec in model_clips:
            errors.append(f'D{d:03d} blending « {spec} » is the clip of the day\'s model')
        if word == 'renard':
            errors.append(f'D{d:03d} « renard » is not blended (schwa and final r)')
        if '~' in spec:
            if d < 3:   # review p6: from the day of l, the first continuous consonant (« llllliiii » -> lit, M3)
                errors.append(f'D{d:03d} held glides start in mission 3 (the first continuous consonant)')
            for chunk in spec.split('-'):
                parts = chunk.split('~')
                for g in parts:
                    if g not in _BS.GLIDE_SOUND:
                        errors.append(f'D{d:03d} glide « {spec} »: « {g} » cannot be held')
                    elif not taught(g, d) and g not in _BS.HEARD_ONLY:
                        errors.append(f'D{d:03d} glide « {spec} »: « {g} » is not taught yet')
                # review p4: glides are assembled from the approved sounds (glides.py): a final held consonant keeps its
                # own release and no longer fades (the TTS said « vache » « va »), so « m~ou~ch » and « v~a~ch » are fine
        targets.setdefault(word, []).append(d)
        if d <= 9 and any(_first_ph(f) == _first_ph(word) for f in foils):
            errors.append(f'D{d:03d} blending « {word} »: up to mission 9 the foils start with another sound')
        fillers.setdefault(d, []).extend(foils)
    o = m.get('oral')
    for game in (o, m.get('oral2')):
        if not game:
            continue
        if game[0] in ('premier son', 'dernier son'):
            ny = game[3] if len(game) > 3 else 2
            fillers.setdefault(d, []).extend(game[2][ny:])
        if game[0] == 'rime':
            from oral_check import rime as _rime   # review p9: the intruders are the words that do not rhyme
            fillers.setdefault(d, []).extend(w for w in game[2][1:] if _rime(w) != _rime(game[2][0]))
            # review p5: three items are enough after the spoken example (one pair that rhymes, one that does not)
            if len(game[2]) < (4 if m.get('demo') else 5):
                errors.append(f'D{d:03d} rhymes: four items after the word heard first, or three after the example (not a coin toss)')
        if game[0] in ('premier son', 'dernier son', 'syllabes', 'rime'):
            for w in game[2]:
                w = w.replace('-', '')
                if w not in FAMILIAR or w not in _emoji:
                    errors.append(f'D{d:03d} listening game word « {w} » is not in the closed list of familiar pictured words')
    # a word read is never the word of the day of a later mission (« ravi » before mission 25)
    later_vocab = {re.sub(STORIES_V2._ART, '', SW[e]['vocab'][0]) for e in range(d + 1, 31)}
    for w in m['words'] + [t for x in m['story'] for t in tokens(x)]:
        if strip(w.rstrip('+')).lower() in later_vocab:
            errors.append(f'D{d:03d} « {w} » is read before the mission whose word of the day it is')
for w, days in targets.items():
    # review p6: the same blend comes back seven missions apart at least (« mai… son » M3 -> M9 was yesterday's clip)
    if len(days) > 2 or any(b - a < 7 for a, b in zip(days, days[1:])):
        errors.append(f'blending « {w} » in missions {days}: at most twice in 1-30, seven missions apart at least')
for d in range(1, 31):
    seen_here = fillers.get(d, [])
    for w in set(seen_here):
        if seen_here.count(w) > 1:
            errors.append(f'D{d:03d} foil « {w} » twice in the mission')
        near = [e for e in (d - 2, d - 1) if w in fillers.get(e, [])]
        if near:
            errors.append(f'D{d:03d} foil « {w} » already in mission {near[0]} (foils rotate: two missions without it)')
# salami was read in five missions (review p2): a reading word comes back in at most two missions of 1-30, names apart
_read_in = {}
for m in MISSIONS[:30]:
    for w in m['words']:
        _read_in.setdefault(strip(w.rstrip('+')).lower(), []).append(m['day'])
if len(_read_in.get('salami', [])) > 2:
    errors.append(f"« salami » is read in missions {_read_in['salami']} (twice at most)")
if _emoji.get('papa') != '🐻':   # review p6: one picture of Papa Ours everywhere (the word, the scenes, the story)
    errors.append('papa is Papa Ours: its picture is 🐻')

# ---- review p3 (missions 1-30): pace, blending with the day's letter, bridges that give nothing away, hooks resolved,
# invented words that sound like no real word, dictation tiles, the word « briller »
_new_days = [SKILL_DAY[k] for k in SKILL_DAY if SKILL_DAY[k] <= 30] + [FUNCTION_WORDS['et']]
for a_ in range(1, 31, 5):
    n_ = sum(a_ <= x < a_ + 5 for x in _new_days)
    if n_ > 3:
        errors.append(f'missions {a_}-{a_ + 4} bring {n_} new correspondences (three at most in five missions)')
_TARGET_PH = {'a': 'a', 'i': 'i', 'l': 'l', 'r': 'R', 'o': 'o', 'm': 'm', 'é': 'e', 'u': 'y', 's': 's', 'f': 'f', 'n': 'n',
              'e_schwa': '@', 'ch': 'S', 'ou': 'u', 'v': 'v', 'p': 'p'}
_STOPW = {'lumi', 'le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'il', 'elle', 'est', 'et', 'a', 'en', 'au', 'son', 'sa', 'ses',
          'dans', 'sur', 'avec', 'pour', 'qui', 'que', 'ce', 'se', 'paillette', 'chant', 'chante', 'lettre', 'lettres', 'avait',
          'lumis', 'à', 'près', 'plus', 'coccinelle', 'caneton', 'lama', 'vache', 'ourson', 'serpent', 'fourmi', 'hérisson',
          'chouette', 'loup', 'cheval', 'ours', 'loutre'} | NAMES
# review p8: a story question relies only on what the day's story tells (M28 asked about soup Paillette no longer took):
# each name, thing and action of the question is in the hook, the narration or the answer (stems, accents and plurals
# aside); words of the asking itself are in stories_v2.QUESTION_WORDS, other wordings name their story words in Q_TOLD
_Q_STOP = set("""qui que quoi quel quelle quels quelles pourquoi comment où combien quand est-ce ce cet cette ces le la les
un une des de du au aux à a et est il elle ils elles on se sa son ses leur leurs lui y en ne pas plus dans sur sous avec
pour par chez qu fait font faire va vont veut veulent peut être avoir ont sont tout toute tous toutes très bien si mais
ou alors après avant enfin encore aussi même fois était pendant peuvent""".split())
def _qnorm(w):
    w = unicodedata.normalize('NFD', w.lower())
    w = ''.join(c for c in w if unicodedata.category(c) != 'Mn').rstrip('sx')
    return w[:5]
def question_gaps(d, s):
    told = {_qnorm(w) for w in re.findall(r"[\wÀ-ÿœ]+", ' '.join([s['hook'], s['narr'], s['a']]))}
    out = []
    for w in re.findall(r"[\wÀ-ÿœ]+", s['q']):
        lw = w.lower()
        if lw in _Q_STOP or len(lw) <= 2 or lw in STORIES_V2.QUESTION_WORDS or _qnorm(lw) in told:
            continue
        alt = STORIES_V2.Q_TOLD.get(d, {}).get(lw)
        if alt and _qnorm(alt) in told:
            continue
        out.append(w)
    return out
for _d in sorted(SW):
    _gap = question_gaps(_d, SW[_d])
    if _gap:
        errors.append(f"D{_d:03d} the story question relies on « {', '.join(_gap)} », not told in the day's story: {SW[_d]['q']}")
# the rule catches the p8 regression itself (M28 told without « Paillette en reprend trois fois »)
# (on the Paillette layer: in the fable layer M28 tells fable 3)
if 'Paillette en reprend trois fois : miam ! ' in SW[28]['narr']:
    assert question_gaps(28, {**SW[28], 'narr': SW[28]['narr'].replace('Paillette en reprend trois fois : miam ! ', '')}) == ['Paillette', 'reprend', 'trois'], 'question rule'
HOOK_RESOLVED = {9: 'moulin', 29: 'cascade'}   # hooks asking about something that must be set right at the end
for m in MISSIONS[:30]:
    d = m['day']
    if m['kind'] == 'NEW' and m['new'] in _TARGET_PH:
        ph = _TARGET_PH[m['new']]
        if not any(ph in (OCP(word) or []) for spec, word, foils in BLENDS.get(d, [])):
            errors.append(f"D{d:03d} no blending item uses the day's letter « {m['new']} »")
    heard_here = set()
    for game in (m.get('oral'), m.get('oral2')):
        if game and game[0] != 'paires':
            heard_here |= {x.replace('-', '').lower() for x in game[2]}
    for spec, word, foils in BLENDS.get(d, []):
        if word in heard_here:
            errors.append(f'D{d:03d} « {word} » is heard in a listening game, then blended: memory, not blending')
    answer = {t.lower() for t in tokens(m['a'])} - _STOPW
    for field in ('bridge', 'frame'):
        give = answer & {t.lower() for t in tokens(m.get(field) or '')}
        if give and m['qtype'] != 'vocabulary':
            errors.append(f"D{d:03d} the {field} says « {', '.join(sorted(give))} », the answer of the story question")
    if d in HOOK_RESOLVED and d not in STORIES_V2.HOOK_RESOLVED_SKIP:
        last = re.split(r'(?<=[.!?…])\s+', m['narr'].strip())[-1]
        if HOOK_RESOLVED[d] not in last:
            errors.append(f'D{d:03d} the hook ({HOOK_RESOLVED[d]}) is not resolved in the last sentence of the story')
    if 'scintill' in m['narr']:
        errors.append(f'D{d:03d} the story says « scintiller »: the word learnt is « briller »')
    for p_ in m['pseudo']:
        if sounds_like(p_):
            errors.append(f"D{d:03d} invented word « {p_} » sounds like « {sounds_like(p_)} »")
    for w, fs in m['voice_foils'].items():
        for f in fs[:2]:
            if f in GENERATED and f.lower() not in all_words and sounds_like(f):
                errors.append(f"D{d:03d} invented voice foil « {f} » (for « {w} ») sounds like « {sounds_like(f)} »")
            if apart_clash(w, f, d):
                errors.append(f"D{d:03d} voice foil « {f} » for « {w} » mixes sounds kept apart until their contrast")
    for b_ in m['build']:
        if not b_['distractors'] and m['kind'] != 'BOOK':
            errors.append(f"D{d:03d} dictation « {b_['word']} » has no wrong stone (the last stone would be found by elimination)")
        for c in b_['distractors']:
            if apart_clash(b_['word'], c + ('a' if c not in ('a', 'i', 'o', 'u', 'ou', 'é', 'e') else ''), d):
                errors.append(f"D{d:03d} dictation « {b_['word']} »: stone « {c} » before its contrast mission")
_sw = sum(1 for d in range(31, 101) for p_ in day_of[d]['pseudo'] if sounds_like(p_))
if _sw:
    warnings.append(f'{_sw} invented words of missions 31-100 sound like a real word (homophones.py; reviewed with world 3)')

# ---- review p4 (missions 1-30): blends built from the approved sounds say their word, the model's glide is not
# replayed as a blend for seven missions, a new letter's blending foils never start with it, the Lumis are counted,
# nothing is read without a picture or a story, nothing is named with « le / la » before the story brings it, the same
# word is not read twice with the same voices
from content_scenes import SCENES
_ART_DEF = re.compile(r"\b(?:le|la|les|l['’]|du|au|aux)\s*([a-zàâçéèêëîïôûùœ]+)", re.I)
_ART_INDEF = re.compile(r"\b(?:un|une|des)\s+(?:(?:petit|petite|grand|grande|gros|grosse|vieux|vieil|vieille|énorme|tout|toute)\s+)?([a-zàâçéèêëîïôûùœ]+)", re.I)
ORD_M = {3: 'troisième', 4: 'quatrième', 5: 'cinquième', 6: 'sixième', 7: 'septième', 8: 'huitième'}
ORD_F = {1: 'première', 2: 'deuxième', 3: 'troisième', 4: 'quatrième', 5: 'cinquième', 6: 'sixième', 7: 'septième'}
# words of 1-30 read without a picture that a story or an opening gives them (« sol » M15, « pou » M30), names apart
_said = {}
model_glides = {}
for m in MISSIONS[:30]:
    d = m['day']
    for spec in re.findall(r'\{([^{}]+)\}', m['model'] or ''):
        model_glides.setdefault(spec, []).append(d)
for m in MISSIONS[:30]:
    d = m['day']
    # 1. a glide says its word: the phonemes of the assembled sounds are the word's (« l~a » is not « lait »)
    for spec, word, foils in BLENDS.get(d, []):
        want = OCP(word)
        if '~' in spec:
            got = [_BS.GLIDE_PH.get(g, '?') for c in spec.split('-') for g in c.split('~')]
            if want and got != want:
                errors.append(f'D{d:03d} glide « {spec} » says « {" ".join(got)} », « {word} » is « {" ".join(want)} »')
        else:
            got = OCP(spec.replace('-', ''))
            if want and got and got != want:
                errors.append(f'D{d:03d} syllables « {spec} » say « {" ".join(got)} », « {word} » is « {" ".join(want)} »')
        # 2. a model's glide is not replayed as a blend within seven missions (it would be yesterday's audio)
        for md in model_glides.get(spec, []):
            if 0 < abs(d - md) < 7:
                errors.append(f'D{d:03d} blending « {spec} » ({word}) replays the model of mission {md} (seven missions apart at least)')
        # 3. on a new letter's day, no blending foil starts with that letter's sound (the first sound would decide)
        if m['kind'] == 'NEW' and m['new'] in _TARGET_PH:
            for f in foils:
                if (OCP(f) or ['?'])[0] == _TARGET_PH[m['new']]:
                    errors.append(f"D{d:03d} blending foil « {f} » starts with the day's sound « {m['new']} »")
    texts = [m['hook'], m.get('frame') or '', m.get('bridge') or '', m['narr'], m['q'], m['a'], *m['foils']]
    # 5. nothing read without a picture or a story: a real word of three letters or more is pictured, a name, or said
    #    in a story or an opening of this mission or an earlier one
    for t in texts[:4] + m['story']:   # a book's pages and the day's sentences are the story too
        for tok in tokens(t):
            _said.setdefault(_deacc(tok), d)
    for w in m['words']:
        wl = strip(w.rstrip('+')).lower()
        # syllables and two-sound words (cha, ni, mou, lu) are the building blocks: they need no picture
        if len(OCP(wl) or []) >= 3 and wl not in NAMES and wl not in FUNCTION_WORDS and wl not in _emoji and _said.get(_deacc(wl), 99) > d:
            errors.append(f'D{d:03d} « {w} » is read without a picture, and no story or opening has said it')
_world_of = {m['day']: i + 1 for i, w in enumerate(WORLDS) for m in w}
for wi in (1, 2):
    news = [m for m in MISSIONS[:30] if m['kind'] == 'NEW' and _world_of[m['day']] == wi]
    for n, m in enumerate(news, 1):
        if wi == 1 and n >= 3 and ORD_M[n] not in m['narr']:
            errors.append(f"D{m['day']:03d} the story does not count its Lumi (« {ORD_M[n]} »)")
        # Fables F1: in the fable layer the codas of world 2 say « son Lumi chante » (no lanterns: pages and Lumis only)
        if wi == 2 and not STORIES_V2.FABLE_MODE and f'{ORD_F[n]} lanterne' not in m['narr']:
            errors.append(f"D{m['day']:03d} the story does not count its lantern (« {ORD_F[n]} lanterne »)")
# 6. introduced before it is named: a thing first brought by a story with « un / une » is never named with « le / la »,
#    heard in a listening game or shown as a choice picture in an earlier mission (« le cheval » in M25, « un grand
#    cheval » in M26)
_first_def, _intro = {}, {}
_ENTITY_PIC = {'cheval': '🐴', 'vélo': '🚲', 'loup': '🐺', 'castor': '🦫'}
for m in MISSIONS[:30]:
    d = m['day']
    spoken_ = ' '.join([m['hook'], m.get('frame') or '', m.get('bridge') or '', m['narr'], m['q'], m['a'], *m['foils'],
                        *(x if isinstance(x, str) else '' for g in (m.get('oral'), m.get('oral2')) if g for x in g[2])])
    read_ = ' '.join(m['words'] + m['story'])
    for mt in _ART_INDEF.finditer(m['hook'] + ' ' + m['narr']):
        _intro.setdefault(mt.group(1).lower(), d)
    for mt in _ART_DEF.finditer(spoken_ + ' ' + read_):
        _first_def.setdefault(mt.group(1).lower(), d)
    pics = set()
    for s_ in m['story']:
        if s_.replace('+', '') in SCENES:
            sc = SCENES[s_.replace('+', '')]
            pics |= set(sc[0]) | {c for f in sc[1] for c in f}
    for noun, pic in _ENTITY_PIC.items():
        if pic in ''.join(pics) and _intro.get(noun, 99) > d and _first_def.get(noun, 99) > d:
            errors.append(f'D{d:03d} the picture {pic} ({noun}) is shown before a story brings it')
for noun, d in _intro.items():
    if _first_def.get(noun, 99) < d and noun in _ENTITY_PIC:
        errors.append(f"D{_first_def[noun]:03d} « {noun} » is named (« le / la », or heard) before mission {d}, whose story brings it")
# 7. the same word read in two missions of 1-30 never has the same two voices (F5): memory, not reading
# ---- review p5 (missions 1-30): the sentences read are true in the day's story, and what they name is met first
# A sentence read with voices or by scene (not a book page) says what today's story tells: each of its words (little
# words apart) is in today's opening or narration (« Nina a lu. » when Lulu reads, « Nono a lu. » when he eats, M20).
# The sentences are read BEFORE the story is told: a thing or a character in them is in today's title or opening, or
# in an earlier story (« Le cheval a lavé le vélo. » before « un grand cheval » arrives, M26).
VERB_FORMS = {'ri': ('rit', 'ri', 'rire', 'rient'), 'lu': ('lit', 'lu', 'lire', 'lisent'), 'relu': ('relu', 'relit'),
              'dit': ('dit', 'dire')}
_told_before = set()
for m in MISSIONS[:30]:
    d = m['day']
    opening = ' '.join([m['title'], m['hook'], STORIES_V2.FRAMES.get(d, '')])
    said = {_deacc(w) for t in tokens(opening + ' ' + m['narr']) for w in re.split(r"['’]", t) if w}
    seen = _told_before | {_deacc(w) for t in tokens(opening) for w in re.split(r"['’]", t) if w}
    # review p7: a book page is a sentence read earlier in the same world (a reread), or it says today's story like the
    # sentences of other missions (« Rémi a ramé ! » in M14: the story must have Rémi row)
    _nb = lambda t: re.sub(r'\s+', ' ', re.sub(r"[^\w\s']", ' ', t.replace('+', '').lower())).strip()
    _earlier = {_nb(x) for e in MISSIONS[:d - 1] if e['kind'] != 'BOOK' and _world_of[e['day']] == _world_of[d] for x in e['story']}
    if True:
        for sent in (m['story'] if m['kind'] != 'BOOK' else [x for x in m['story'] if _nb(x) not in _earlier]):
            # round 2 (editor r2 § 5, teacher r2 P1-3): in the Fables layer a picture sentence of the Paillette layer (a
            # scene, F8P) needs no telling: the picture gives it its meaning; a fable's own line still says its episode
            if STORIES_V2.FABLE_MODE and sent in SCENES and sent not in (getattr(STORIES_V2, 'FABLE_READ', {}).get(d) or []):
                continue
            for tok in tokens(sent):
                w = _deacc(strip(tok.rstrip('+')))
                if w in FUNCTION_WORDS or w in ('a', 'il', 'sur', 'le', 'la', 'et', 'est'):
                    continue
                forms = VERB_FORMS.get(w) or ((w,) if len(w) < 4 else ())
                ok = any(f in said for f in forms) if forms else any(x.startswith(w[:-1] if w[-1] in 'eiu' else w) for x in said)
                if not ok:
                    errors.append(f"D{d:03d} « {sent} »: « {tok} » is not in today's story or opening (a sentence read says the story)")
                noun = tok[0].isupper() or w in _ENTITY_PIC
                if noun and w not in seen:
                    errors.append(f"D{d:03d} « {sent} » is read before « {tok} » is met (title, opening or an earlier story)")
    _told_before |= said
# pieces of words (content_known.SYLLABLES) are child-read items of 1-30: blended and built, never read « as a word »
_early = {strip(w.rstrip('+')).lower() for m in MISSIONS[:30] for w in m['words']}
for x in sorted(SYLLABLES - _early):
    errors.append(f'content_known.SYLLABLES: « {x} » is not read in missions 1-30')

_vf = {}
for m in MISSIONS[:30]:
    for w, fs in m['voice_foils'].items():
        fs = [f for f in fs if not weak_foil(w, f)]   # review p5: the two voices the game really plays (weak ones are replaced)
        if fs[:2]:
            key = (w.lower(), tuple(sorted(f.lower() for f in fs[:2])))
            if key in _vf and _vf[key] != m['day']:
                errors.append(f"D{m['day']:03d} « {w} » is read with the same voices ({', '.join(fs[:2])}) as in mission {_vf[key]}")
            _vf.setdefault(key, m['day'])

# ---- review p6 (missions 1-30): what the opening promises, the story pays; « a ri » not every day; nothing read or
# counted again too soon (the sessions are checked by session_check.mjs, run by build_runtime.py)
_norm = lambda t: re.sub(r'\s+', ' ', re.sub(r"[^\w\s']", ' ', t.replace('+', '').lower())).strip()
_ari = {}
_said_sent = {}
_read_any = {}
for m in MISSIONS[:30]:
    d = m['day']
    # 1. a character named in the opening (hook, second line) acts in the story (« Lara a peur » and then Lili, M6)
    opening = m['hook'] + ' ' + (m.get('frame') or '')
    for tok in tokens(opening):
        if tok.lower() in NAMES and tok not in tokens(m['narr']):
            errors.append(f"D{d:03d} « {tok} » is in the opening but not in the story (what the opening promises, the story pays)")
    # 2. « ___ a ri » read in two missions of a world at most (seven of twenty-three sentences said it); review p7: the
    #    same for « a lu » and « a mal » (the tic moved to them), books apart (a book reads earlier sentences again)
    for verb in ('ri', 'lu', 'mal'):
        if m['kind'] != 'BOOK' and any(re.search(r"\ba " + verb + r"\b", x) for x in m['story']):
            _ari.setdefault((_world_of[d], verb), []).append(d)
    # review p7: a sentence is read once in 1-30 (sentences read and gap sentences); a book page is a sentence read
    # before in the same world, or it says what today's story tells (checked with the narration below: « Rémi a ramé ! »
    # is true only if Rémi rows)
    if m['kind'] != 'BOOK':
        for x in m['story'] + [f['t'].replace(f['answer'], f['answer']) for f in m.get('fw') or []]:
            e = _read_any.get(_norm(x))
            if e and e != d:
                errors.append(f"D{d:03d} the sentence « {x} » was read in mission {e} (a sentence is read once in 1-30, books apart)")
            _read_any.setdefault(_norm(x), d)
    # 3. a sentence read (not a book page), counted aloud or shown with a gap is not met again within three missions,
    #    and a sentence counted aloud is never the one read after it in the mission (memory, not reading)
    counted = [x for g in (m.get('oral'), m.get('oral2')) if g and g[0] == 'phrase' for x in g[2]]
    here = {_norm(x) for x in counted + [f['t'] for f in m.get('fw') or []] + (m['story'] if m['kind'] != 'BOOK' else [])}
    for x in counted:
        if _norm(x) in {_norm(y) for y in m['story']}:
            errors.append(f"D{d:03d} « {x} » is counted aloud, then read: the answer would come from memory")
    for x in sorted(here):
        e = _said_sent.get(x)
        if e and d - e < 3:
            errors.append(f"D{d:03d} the sentence « {x} » comes back from mission {e} (three missions apart at least)")
        _said_sent[x] = d
    if any(c.isalpha() for c in ''.join(counted)) and any(x[:1].islower() for x in counted):
        errors.append(f"D{d:03d} a counted sentence starts with a small letter (« {counted} »)")
for (wi, verb), days in _ari.items():
    if len(days) > 2:
        errors.append(f"« ___ a {verb} » read in missions {days} of world {wi} (two missions a world at most: vary the verbs)")

# ---- review p9 (reviews/p9/PLAN.md, checked by validate.py; sessions by session_check.mjs)
# B3. A word the model (or its bridge line, or a spoken example `demo`) names is never an item of the day's listening
#     games or blending (1-100): « On l'entend dans lune et dans tutu » then « tutu finit par u ? » is answered from
#     memory (M12; M22 loup / chou). A word of the opening (hook, second line) is never an item of a yes / no or
#     clapping game either (M22 « chou »). `MODEL_SAYS` keeps the token lists the tests reuse.
_LISTEN_KINDS = ('premier son', 'dernier son', 'rime', 'syllabes', 'fusion')
def _said_words(t):
    t = re.sub(r'\{([^{}]+)\}', lambda x: ' ' + x.group(1).replace('~', '').replace('-', '') + ' ', t or '')
    return {w.lower() for tok in tokens(t) for w in re.split(r"['’]", tok) if w}
MODEL_SAYS = {}
for m in MISSIONS:
    d = m['day']
    said = _said_words(' '.join([m.get('model') or '', m.get('bridge') or '', (m.get('demo') or ('',))[0]]))
    opening = _said_words(' '.join([m['hook'], m.get('frame') or STORIES_V2.FRAMES.get(d, '')]))
    MODEL_SAYS[d] = sorted(said)
    games = [(g[0], [x.replace('-', '').replace('=', ' ').lower() for x in g[2]]) for g in (m.get('oral'), m.get('oral2')) if g and g[0] in _LISTEN_KINDS]
    games += [('fusion', [w for _, w, _ in (m.get('blend') or [])])]
    for kind, items in games:
        for w in items:
            for x in w.split():
                if x in said:
                    errors.append(f"D{d:03d} « {x} » is said by the model, then asked in the {kind} game (answered from memory)")
                elif x in opening and kind != 'fusion':
                    errors.append(f"D{d:03d} « {x} » is said in the opening, then asked in the {kind} game")
# C4-C5. Repetition caps in 1-30. « X a ri » read in two missions at most (books apart: a book reads earlier sentences
#     again), never two days running (M15 « Sami a ri. », M16 « Fifi a ri. »); « roulé » in three missions at most,
#     books included (read alone, built or in a sentence: it came back six times in nine missions)
_ari_days = [m['day'] for m in MISSIONS[:30] if m['kind'] != 'BOOK' and any(re.search(r"\ba ri\b", x) for x in m['story'])]
if len(_ari_days) > 2 or any(b - a < 2 for a, b in zip(_ari_days, _ari_days[1:])):
    errors.append(f"« ___ a ri » read in missions {_ari_days} (two missions at most in 1-30, never two days running)")
CAPS = {'roulé': 3}
for w, cap in CAPS.items():
    days = [m['day'] for m in MISSIONS[:30] if any(w in [strip(t.rstrip('+')).lower() for t in tokens(x)] for x in m['words'] + m['story'] + (m.get('build_words') or []))]
    if len(days) > cap:
        errors.append(f"« {w} » read or built in missions {days} ({cap} at most in 1-30)")
# C7. The sentences of two missions in a row are never tested by the same change (« Sami a ri. » / « Sami a lu. »,
#     then « Fifi a ri. » / « Fifi a lu. »): each wrong voice changes another word, or the word into another one
def _swaps(sent):
    a = tokens(sent)
    out = set()
    for v in VARIANTS.get(sent.replace('+', ''), []):
        b = tokens(v)
        if len(a) == len(b):
            out |= {(x.lower(), y.lower()) for x, y in zip(a, b) if x != y and not x[:1].isupper()}
    return out
for m, n in zip(MISSIONS[:29], MISSIONS[1:30]):
    if 'BOOK' in (m['kind'], n['kind']):
        continue
    same = set().union(*[_swaps(x) for x in m['story']] or [set()]) & set().union(*[_swaps(x) for x in n['story']] or [set()])
    for x, y in sorted(same):
        errors.append(f"D{n['day']:03d} a wrong voice changes « {x} » into « {y} » again (as in mission {m['day']}): vary the test")
# ---- review p10 (reviews/p10/PLAN.md item 3; sessions by session_check.mjs)
# 3a. The same first word does not open the scored sentences of three missions running (M16-M18 « Fifi a … »: she
#     could guess the subject without reading it); books apart (they read earlier sentences again).
# 3b. Two missions in a row never use the same wrong sentence (« Fifi a ri. » M17, « Fifi a ri ! » M18), nor the same
#     foil pattern: the same word place changed into the same word (subject -> « Sami », participle -> « ri »).
def _openers(m):
    return set() if m['kind'] == 'BOOK' else {tokens(x.replace('+', ''))[0].lower() for x in m['story'] if tokens(x)}
for a, b, c in zip(MISSIONS[:28], MISSIONS[1:29], MISSIONS[2:30]):
    for w in sorted(_openers(a) & _openers(b) & _openers(c)):
        errors.append(f"D{c['day']:03d} « {w} » opens the sentence read in missions {a['day']}, {b['day']} and {c['day']} (never three days running)")
def _plain(t):
    return ' '.join(x.lower() for x in tokens(t))
def _foils(m):
    if m['kind'] == 'BOOK':
        return set(), set()
    sents, pats = set(), set()
    for x in m['story']:
        a = tokens(x.replace('+', ''))
        for v in VARIANTS.get(x.replace('+', ''), []):
            sents.add(_plain(v))
            b = tokens(v)
            if len(a) == len(b):
                pats |= {(i, y.lower()) for i, (p, y) in enumerate(zip(a, b)) if p != y}
    return sents, pats
for m, n in zip(MISSIONS[:29], MISSIONS[1:30]):
    (s1, p1), (s2, p2) = _foils(m), _foils(n)
    for v in sorted(s1 & s2):
        errors.append(f"D{n['day']:03d} the wrong sentence « {v} » was a wrong sentence in mission {m['day']} too")
    for i, y in sorted(p1 & p2):
        errors.append(f"D{n['day']:03d} a wrong sentence changes word {i + 1} into « {y} » again (as in mission {m['day']}): vary the test")
# 4. Authored « vrai mot ? » items (`f9`): the day's invented words, or real words taught before the day
for m in MISSIONS:
    for x in m.get('f9') or []:
        if x not in m['pseudo'] and x.lower() not in KNOWN:
            errors.append(f"D{m['day']:03d} « vrai mot ? » item « {x} » is neither an invented word of the day nor a known word")
# D16-D17. Dictations that ask something: from mission 20 three stones at least (or a two-letter stone, « fou »), and
#     never just every letter taught so far, once each (M5 « li » with a, i, l: the last stone came by elimination)
for m in MISSIONS[:30]:
    d = m['day']
    known = {g for g in ('a', 'i', 'o', 'l', 'r', 'm', 'é', 'u', 's', 'f', 'n', 'ch', 'ou', 'v', 'e', 'p')
             if available_day(g + 'a' if g not in ('a', 'i', 'o', 'u', 'ou', 'é', 'e') else 'l' + g) <= d}
    for b in (m['build'] if d >= 5 else []):   # dictation from mission 5 (session.js FORMAT_FROM)
        stones = list(b['tiles']) + list(b['distractors'])
        if d >= 20 and len(b['tiles']) < 3 and not any(len(t) > 1 for t in b['tiles']):
            errors.append(f"D{d:03d} dictation « {b['word']} »: two stones only (three at least from mission 20)")
        if sorted(stones) == sorted(known):
            errors.append(f"D{d:03d} dictation « {b['word']} »: its stones are just every letter taught, once each")
# D14. The opening's second line stays short (M20 had three sentences, 27 words)
for m in MISSIONS[:30]:
    f = m.get('frame') or ''
    if len(_words(f)) > 21:
        errors.append(f"D{m['day']:03d} the opening's second line has {len(_words(f))} words (21 at most)")

# ---- « Avec un grand » (owner, 6 Dec): five words of each mission, written by a grown-up and read aloud by the child
# (content_grand.py). Five different items, the new grapheme first, each decodable on its day and read by then (the
# missions' reading words and sentences), no held-out word, no name before it is read (two at most), not the previous list again.
from content_grand import GRAND, LETTERS as GRAND_LETTERS, REPEAT_OK as GRAND_REPEAT_OK
_GRP = {'è': {'è', 'ê'}, 'ai': {'ai', 'ei'}, 'ain': {'ain', 'ein'}, 'oin': {'oin', 'ien'}, 's_z': {'s_z', 'ss'}, 'c_soft': {'c_soft', 'ç'}, 'er_final': {'er_final', 'ez_final'}}
def grand_has_new(item, m):
    """The item shows the mission's new grapheme (or its little word, its cluster word, its silent verb ending)."""
    new = m['new']
    if not new:
        return True
    toks = tokens(item)
    if new.startswith('FW:'):
        return any(strip(t).lower() in new[3:].split('/') for t in toks)
    if new == 'ent_verb':
        return any(t.endswith('+') for t in toks)
    if new.startswith('CL'):
        return item in m['words']
    return any(sk in _GRP.get(new, {new}) for t in toks for _, sk in segment(t))
def grand_errors(missions=None):
    missions = missions or MISSIONS
    out, read, prev = [], set(), []
    letters_so_far = []
    for m in missions:
        d = m['day']
        read |= {strip(w.rstrip('+')).lower() for w in m['words']}
        read |= {strip(t.rstrip('+')).lower() for s in m['story'] for t in tokens(s)}
        names = {strip(w.rstrip('+')) for x in missions if x['day'] <= d for w in x['words'] if w[:1].isupper()}
        items = GRAND.get(d)
        if m['kind'] == 'NEW' and m['new'] and len(m['new']) == 1:
            letters_so_far.append(m['new'])
        if not items:
            out.append(f'D{d:03d} « Avec un grand »: no list of words (content_grand.py)')
            continue
        low = [strip(x.replace('+', '')).lower() for x in items]
        if len(set(low)) != len(low):
            out.append(f'D{d:03d} « Avec un grand »: an item twice {items}')
        if d in GRAND_LETTERS:
            if sorted(low) != sorted(letters_so_far):
                out.append(f'D{d:03d} « Avec un grand »: a letters card lists the letters taught ({letters_so_far}), not {items}')
        elif len(items) != 5:
            out.append(f'D{d:03d} « Avec un grand »: {len(items)} words, five expected')
        for x in items:
            for t in tokens(x):
                tl = strip(t.rstrip('+')).lower()
                if available_day(t) > d:
                    out.append(f"D{d:03d} « Avec un grand »: « {t} » needs day {available_day(t)} {segment(t)}")
                if tl not in read:
                    out.append(f'D{d:03d} « Avec un grand »: « {t} » is not read in missions 1-{d}')
                if tl in _held_words:
                    out.append(f'D{d:03d} « Avec un grand »: « {t} » is a held-out test word')
                if t[:1].isupper() and strip(t.rstrip('+')) not in names:
                    out.append(f'D{d:03d} « Avec un grand »: the name « {t} » is not read as a word by mission {d}')
        if sum(1 for x in items if x[:1].isupper()) > 2:
            out.append(f'D{d:03d} « Avec un grand »: more than two names {items} (words first)')
        if m['kind'] == 'NEW' and m['new'] and not grand_has_new(items[0], m):
            out.append(f"D{d:03d} « Avec un grand »: the first word « {items[0]} » does not show the new {m['new']}")
        again = sorted(set(low) & {strip(x.replace('+', '')).lower() for x in prev})
        if again and d not in GRAND_REPEAT_OK:
            out.append(f'D{d:03d} « Avec un grand »: {again} already in the list of mission {d - 1}')
        prev = items
    for d in GRAND:
        if not any(m['day'] == d for m in missions):
            out.append(f'« Avec un grand »: a list for an unknown mission {d}')
    return out
errors += grand_errors()

# ---- Fables (tools/parcours/fables/, one module per fable): the generic fable rules (schema, ≈ 300 characters, the
# Lumi's coda on new sounds, no death, the moral never told, read lines decodable on their day and names told before,
# questions answerable from what was told, albums of 6-8 pages whose captions she read); then the fable layer of the
# missions passes every rule above: validate.py runs itself again with PARCOURS_STORIES=fables (errors « fables: … »)
import fables as _FABLES
_fe, _fw = _FABLES.checks(MISSIONS, available_day, with_warnings=True)
errors += _fe
warnings += _fw
if not STORIES_V2.FABLE_MODE and not os.environ.get('PARCOURS_NO_FABLES'):
    import subprocess as _sp
    _fr = _sp.run([sys.executable, os.path.abspath(__file__)], env={**os.environ, 'PARCOURS_STORIES': 'fables'}, capture_output=True, text=True)
    _fe = [l.strip()[2:] for l in _fr.stdout.splitlines() if l.startswith('  E ')]
    errors += ['fables: ' + e for e in _fe]
    if _fr.returncode and not _fe:
        errors.append('fables: the fable layer could not be validated: ' + (_fr.stderr.strip().splitlines() or ['?'])[-1])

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
