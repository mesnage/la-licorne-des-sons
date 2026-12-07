#!/usr/bin/env python3
"""« Entraînement »: builds the free practice lists (tools/parcours/training_lists.py) for the game.

    python3 tools/parcours/training_build.py           # checks the lists (segment.py levels, sizes) and prints them
    python3 tools/parcours/training_build.py --record  # the training clips still to record (key, characters, text)

build_runtime.py calls build() during the normal build: every clip key of the lists goes into the voice plan (so
`voice_build.py` dry run counts them; `voice_build.py --generate --only PE:,RW:` records them with Guillaume) and into
the content's captions (the game's voice guard), and write() puts content/parcours/training.json next to the content.

One voice, Guillaume: a word is said by its own Guillaume recording when one exists (audio/parcours-mots-guillaume,
audio/parcours), else a new Guillaume take is planned (RW:<word>, like the parcours words). Recordings of the earlier
game by Robin (« mot-robin-* », « syllabes-robin ») are never used here. Letters and syllables are said inside a
full sentence (PE:L:*, PE:S:*, PE:N:*).
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import training_lists as T
from segment import segment, phonemes, available_day, sound_key, SKILL_DAY
from fables.checks import too_new
import oral_check

# the skill that teaches each letter of the lists (segment.SKILL_DAY): its mission is the day the letter is « known »
LETTER_SKILL = {'e': 'e_schwa', 'q': 'qu'}
PI_F1 = 'PI:f1'   # the parcours' F1 instruction (« Écoute bien ce son. Où est-il écrit ? Touche-le ! »)
NEVER = 999   # h, k, z: never taught by a mission (science r2 6.2-2: last, never in a first session)


def heard_ph(w):
    """The phonemes of an example word as heard (segment.py; oral_check.py for k, z and the silent h it cannot read)."""
    return phonemes(w) or oral_check.phonemes(w) or []


def letter_day(g):
    return SKILL_DAY.get(LETTER_SKILL.get(g, g), NEVER)


def word_day(w):
    return T.MANUAL_DAY.get(w) or available_day(w)

GUILLAUME_DIRS = ('parcours-mots-guillaume/', 'phonemes-guillaume/')
NASAL_SKILLS = {'on', 'an', 'en', 'in', 'un', 'ain', 'ein', 'oin', 'ien', 'm_nasal'}
L1_SKILLS = {'a', 'i', 'o', 'u', 'é', 'e_schwa', 'l', 'r', 'm', 's', 'f', 'n', 'v', 'p', 't', 'j', 'd', 'c', 'b', 'g', 'ch'}
VOWEL_PH = {'a', 'i', 'o', 'y', 'u', 'e', 'E', '@', '2', 'O~', 'A~', 'E~'}
E_FAMILY = {'e', 'é', 'è', 'ê', 'eu', 'en', 'eau'}
OUT_NAME = 'training.json'


# ---------- decodability levels (segment.py) ----------
def syllables(ph):
    return sum(1 for p in ph if p in VOWEL_PH)


def level_of(w):
    """1, 2, 3 or None (not decodable with the parcours' correspondences) for a word."""
    seg = segment(w)
    ph = phonemes(w)
    if not ph or available_day(w) >= 999:
        return None
    skills = {s for _, s in seg}
    n = syllables(ph)
    cv = all(g for g, _ in seg) and ph[-1] in VOWEL_PH and all((p in VOWEL_PH) != (q in VOWEL_PH) for p, q in zip(ph, ph[1:]))
    if skills <= L1_SKILLS and cv and n >= 2:
        return 1
    if not skills & NASAL_SKILLS and n <= 2:
        return 2
    if skills & NASAL_SKILLS or n >= 3:
        return 3
    return None


def check_lists():
    """Errors in the authored lists (levels, sizes, silent letters, nasal examples)."""
    errors = []
    for n, words in ((1, T.WORDS_1), (2, T.WORDS_2), (3, T.WORDS_3)):
        if len(set(words)) < 30:
            errors.append(f'Mots niveau {n}: {len(set(words))} words (30 at least)')
        if len(set(words)) != len(words):
            errors.append(f'Mots niveau {n}: a word is listed twice')
        for w in words:
            got = level_of(w)
            if got != n:
                errors.append(f'Mots niveau {n}: « {w} » is level {got} by segment.py')
            if n == 3 and not ({s for _, s in segment(w)} & NASAL_SKILLS) and syllables(phonemes(w)) < 3:
                errors.append(f'Mots niveau 3: « {w} » has no nasal vowel and fewer than three syllables')
    if sum(1 for w in T.WORDS_3 if {s for _, s in segment(w)} & NASAL_SKILLS) < 20:
        errors.append('Mots niveau 3: fewer than 20 words with a nasal vowel')
    for w, svg in T.PICS.items():
        if not svg.startswith('<svg') or 'p-drawn' not in svg:
            errors.append(f'PICS: « {w} » must be a drawn <svg class="p-drawn">')
    for w in T.NOT_FIRST:
        if w not in T.WORDS_1 + T.WORDS_2 + T.WORDS_3 + T.SILENT:
            errors.append(f'NOT_FIRST: « {w} » is in no list')
    for w in T.SILENT:
        if w in T.MANUAL_PH:
            continue
        seg = [x for x in segment(w) if x[0]]
        if not phonemes(w) or not (seg[-1][1] in ('silent_final', 'ez_final')):
            errors.append(f'Lettres muettes: « {w} » does not end with a silent letter by segment.py')
    for g, (fam, words) in T.NASALS.items():
        for w in words:
            skills = {s for _, s in segment(w)} & NASAL_SKILLS
            if skills != {g}:
                errors.append(f'Voyelles nasales: « {w} » ({g}) has the nasal spellings {sorted(skills)}')
        # round 3: the sound is the owner's approved phoneme; owner, 6 Dec: a second spelling is never spelled out
        ph, spell = T.NASAL_SAY.get(g, (None, None))
        if not ph or not ph.startswith('P:robin:') or spell:
            errors.append(f'Voyelles nasales: « {g} » must be said with an approved phoneme only (no spelled line)')
        if spell and spell not in T.NASAL_SPELL:
            errors.append(f'Voyelles nasales: no spelled line for « {g} »')
        if not 0 < T.NASAL_WEIGHT.get(g, 0) <= 1:
            errors.append(f'Voyelles nasales: « {g} » has no weight')
    sizes = {'voyelles': sum(len(x[1]) for x in T.VOWELS.values()), 'consonnes': sum(len(x[1]) for x in T.CONSONANTS.values()),
             'syllabes': len(syllable_list()), 'muettes': len(T.SILENT), 'nasales': sum(len(x[1]) for x in T.NASALS.values())}
    for k, n in sizes.items():
        if n < 15:
            errors.append(f'{k}: {n} items (15 at least)')
    errors += check_cachee()
    if T.SESSION != 20:
        errors.append('SESSION: 20 questions (two worlds of ten crystals, like the online game)')
    return errors, sizes


# ---------- La lettre cachée (owner, 6 Dec) ----------
CACHEE_VOWELS = ['a', 'e', 'i', 'o', 'u', 'é']
CACHEE_CONSONANTS = ['b', 'c', 'd', 'f', 'j', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'z']
# letters a child may take for each other: by their sound (training.js CLOSE) or by their shape (mirror letters)
CACHEE_CLOSE = [{'m', 'n'}, {'p', 'b'}, {'t', 'd'}, {'f', 'v'}, {'s', 'z'}, {'c', 'g'}, {'l', 'r'}, {'i', 'u'}, {'o', 'u'},
                {'b', 'd'}, {'p', 'q'}, {'d', 'q'}, {'b', 'p'}, {'é', 'e'}]
_cachee_words = None


def _known_words():
    """Every word the parcours lets her meet (the lists of the wheel): a wrong letter never makes one of them."""
    global _cachee_words
    if _cachee_words is None:
        _cachee_words = set(T.WORDS_1 + T.WORDS_2 + T.WORDS_3 + T.SILENT)
    return _cachee_words


def is_word(w):
    from wordfreq import zipf_frequency
    return w in _known_words() or zipf_frequency(w, 'fr') >= 2.0


def cachee_foils(w, i):
    """Two wrong letters for the hidden letter w[i]: of the same kind (vowel / consonant), each completing a word that
    does not exist, never close to the answer or to each other (sound or mirror shape). The page's own letters first."""
    import hashlib
    ans = w[i]
    pool = CACHEE_VOWELS if ans in CACHEE_VOWELS + ['e', 'è'] else CACHEE_CONSONANTS
    close = lambda a, b: a == b or {a, b} in CACHEE_CLOSE
    ok = lambda c: not close(c, ans) and not is_word(w[:i] + c + w[i + 1:])
    order = sorted(pool, key=lambda c: hashlib.sha1(f'{w}:{c}'.encode()).hexdigest())
    out = []
    for c in [*T.CACHEE_FOILS.get((w, i), []), *order]:
        if len(out) < 2 and c not in out and ok(c) and not any(close(c, o) for o in out):
            out.append(c)
    return out


def check_cachee():
    errors, seen = [], set()
    for level, words in T.CACHEE.items():
        if len(words) < max(x['n'] for x in T.CACHEE_LEVELS if x['level'] == level) + 4:
            errors.append(f'La lettre cachée, niveau {level}: {len(words)} words (a round takes up to 7, plus variety)')
        for w, i in words:
            if (w, i) in seen:
                errors.append(f'La lettre cachée: « {w} » twice')
            seen.add((w, i))
            seg, at = segment(w), 0
            for g, _ in seg:
                if at <= i < at + len(g) and len(g) != 1:
                    errors.append(f'La lettre cachée: « {w} » letter {i} is inside the grapheme « {g} »')
                at += len(g)
            if not phonemes(w):
                errors.append(f'La lettre cachée: « {w} » cannot be read with segment.py')
            if len(cachee_foils(w, i)) < 2:
                errors.append(f'La lettre cachée: « {w} » has no two wrong letters that make no word')
    if sum(x['n'] for x in T.CACHEE_LEVELS) != T.SESSION:
        errors.append('La lettre cachée: the three parts must make a round of twenty')
    return errors


def syllable_list():
    out = []
    for c, cp in T.SYL_CONSONANTS.items():
        for v, vp in T.SYL_VOWELS.items():
            if c + v not in T.SYL_SKIP:
                out.append((c + v, cp, vp))
    return out


# ---------- the build (called by build_runtime.py) ----------
def build(need, item, emoji, manifest, plan):
    """The lists with their clip keys. `need`, `item`: build_runtime.py's (plan a clip, build a word item)."""
    errors, _ = check_lists()
    if errors:
        print('ENTRAÎNEMENT:', *errors, sep='\n  ')
        sys.exit(1)
    before = set(plan)
    guillaume = lambda k: str(manifest.get(k, '')).startswith(GUILLAUME_DIRS)

    def say(key, text):
        return need('PE:' + key, text, 'training')

    def gkey(w):
        """Guillaume's recording of a word alone (the parcours' own takes first), else a new Guillaume take."""
        for k in ('w:' + w, 'SY:' + w):
            if guillaume(k):
                return k
        return need('PW:' + w.lower(), w, 'word')   # « RW:<word> »: a parcours word, Guillaume (voice_build.py)

    def ok_keys(tiles):
        keys = []
        for t in tiles or []:
            keys += t['s'] if isinstance(t.get('s'), list) else [t.get('s')]
        return all(k is None or k.startswith(('P:robin:', 'RP:')) or guillaume(k) or k.startswith(('RW:', 'PW:')) for k in keys)

    def word(w):
        if w in T.MANUAL_PH:
            ph = T.MANUAL_PH[w].split()
            out = {'t': w, 'a': gkey(w), 'ph': ' '.join(ph), 'hk': sound_key(ph), 'pic': None if w in T.NO_PIC else emoji.get(w), 'listen': True}
        else:
            it = item(w)
            # blending help (the bulb): syllable pieces only when every piece is Guillaume's, else the sound tiles
            tiles = it.get('sylTiles') if ok_keys(it.get('sylTiles')) else None
            tiles = tiles or it['tiles']
            out = {'t': it['t'], 'a': gkey(w), 'ph': it['ph'], 'hk': it['hk'], 'pic': None if w in T.NO_PIC else it['pic'],
                   'tiles': [{'g': t['g'], 's': t['s']} for t in tiles]}
        if w in T.PICS:
            out['pic'] = T.PICS[w]
        if not out['pic']:
            del out['pic']
        elif too_new(out['pic']):
            print(f'ENTRAÎNEMENT: the picture of « {w} » ({out["pic"]}) is an emoji newer than Unicode 13.1 (draw it in PICS)')
            sys.exit(1)
        # science / teacher r2: the mission from which she can read it (training.js draws readable words first)
        out['day'] = word_day(w)
        return out

    comme, mot = say('i:comme', T.LINES['comme']), say('i:mot', T.LINES['mot'])
    carrier = {k: say('i:' + k, t) for k, t in T.CARRIER.items()}
    lists = {}
    # letters: « Trouve la lettre, a ! … Comme dans… avion »
    for lid, table, upper in (('voyelles', T.VOWELS, False), ('consonnes', T.CONSONANTS, True)):
        items = []
        for g, (fam, words) in table.items():
            fallback = None
            if upper and g in T.SOUND_SAID:
                # r2: C, G said by their sound (Guillaume's phoneme), never « sé » + canard. Parent test B (m1): in the
                # letters' own carrier « Trouve la lettre… » (recorded, as for e), so the list sounds alike; the
                # parcours' F1 instruction stays the fallback
                said = [carrier['lettre'], 250, T.SOUND_SAID[g], 500]
                fallback = [PI_F1, 300, T.SOUND_SAID[g], 500]
            elif upper and g == 'h':
                said = [say(*T.H_LINE), 400]
            elif not upper and g in T.VOWEL_APPROVED:
                # r3: the line's vowel was not heard as the sound: the approved phoneme after « Trouve la lettre… »
                # (until it is recorded, after the F1 instruction, as for C and G)
                said = [carrier['lettre'], 250, T.VOWEL_APPROVED[g], 500]
                fallback = [PI_F1, 300, T.VOWEL_APPROVED[g], 500]
            else:
                said = [say('L:' + g, f'Trouve la lettre, {g.upper() if upper else g} !'), 400]
            for w in words:
                it = {'id': f'{g}/{w}', 'g': g, 'label': (g.upper() + ' ' + g) if g.upper() != g else g, 'fam': fam,
                      'ef': g in E_FAMILY, 'word': w, 'wph': ' '.join(heard_ph(w)), 'sound': [*said, comme, gkey(w)],
                      'day': letter_day(g)}
                if fallback:
                    it['sound0'] = [*fallback, comme, gkey(w)]
                items.append(it)
        lists[lid] = items
    # simple sounds: « Où est le son, cha ? » (r3: a few syllables said again with a text that gives the plain sound)
    lists['syllabes'] = [{'id': s, 'g': s, 'label': s, 'fam': c + ' ' + v, 'c': c, 'v': v,
                          'sound': [say('S2:' + s, T.SYL_SAY[s]) if s in T.SYL_SAY else say('S:' + s, f'Où est le son, {s} ?')],
                          'day': max(letter_day(s[:-1]), letter_day(s[-1]))}
                         for s, c, v in syllable_list()]
    # nasal vowels (owner, 6 Dec, round 3): sounds only. « Cherche bien le son… » + the owner's approved phoneme (+ its
    # spelling for a second spelling of a sound) + « Comme dans… » + the example word; three spellings on the doors.
    items = []
    for g, (fam, words) in T.NASALS.items():
        ph, spell = T.NASAL_SAY[g]
        head = [carrier['cherche'], 250, ph, 450] + ([say('N:ecrit-' + spell, T.NASAL_SPELL[spell]), 400] if spell else [])
        # until the carrier is recorded: the round-2 line when the audit heard it right, else the F1 instruction + the
        # approved phoneme (never for a spelling that must be spelled)
        if g in T.NASAL_LINE_OK:
            back = [say('N:' + g, T.NASAL_LINE_OK[g]), 400]
        elif not spell:
            back = [PI_F1, 300, ph, 500]
        else:
            back = None
        for w in words:
            it = {'id': f'{g}/{w}', 'g': g, 'label': g, 'fam': fam, 'ef': g in E_FAMILY, 'word': w, 'w': T.NASAL_WEIGHT[g],
                  'wph': ' '.join(heard_ph(w)), 'sound': [*head, comme, gkey(w)], 'day': SKILL_DAY.get(g, NEVER)}
            if back:
                it['sound0'] = [*back, comme, gkey(w)]
            items.append(it)
    lists['nasales'] = items
    lists['muettes'] = [word(w) for w in T.SILENT]
    for n, words in ((1, T.WORDS_1), (2, T.WORDS_2), (3, T.WORDS_3)):
        lists[f'mots-{n}'] = [word(w) for w in words]
    # La lettre cachée (owner, 6 Dec): « Il manque une lettre ! Écoute bien le mot… » + the word's own recording (until
    # that line is recorded, the word alone: `sound0`), the word with its gap, its picture, three letters on the doors
    cachee_line = say('i:cachee', T.CACHEE_LINE)
    items = []
    for level, words in T.CACHEE.items():
        for w, i in words:
            base = word(w)
            it = {'id': f'{w}/{i}', 't': w, 'g': w[i], 'label': w[i], 'at': i, 'gap': w[:i] + '_' + w[i + 1:],
                  'foils': cachee_foils(w, i), 'level': level, 'a': base['a'], 'sound': [cachee_line, 250, base['a']],
                  'sound0': [base['a']], 'day': base['day']}
            if base.get('pic'):
                it['pic'] = base['pic']
            items.append(it)
    lists['cachee'] = items
    kind = {'voyelles': 'letter', 'consonnes': 'letter', 'syllabes': 'syllable', 'nasales': 'nasal', 'muettes': 'word', 'cachee': 'cachee'}
    out = {'version': 1, 'note': 'Written by tools/parcours/training_build.py (build_runtime.py). Do not edit by hand.',
           'session': T.SESSION, 'opening': say('i:open', T.LINES['open']), 'mot': mot,
           # « La roue des trésors »: optional lines (said once recorded); `menu` opens the list screen
           'lines': {k: say('i:' + k, t) for k, t in T.ROUE_LINES.items()},
           'menu': say('i:roue-menu', T.ROUE_LINES['roue-menu']),
           'groups': T.GROUPS, 'soonBelow': T.SOON_BELOW, 'notFirst': sorted(T.NOT_FIRST), 'cacheeParts': T.CACHEE_LEVELS,
           'lists': [{'id': lid, 'group': next(g['id'] for g in T.GROUPS if lid in g['lists']), **T.LISTS[lid],
                      'kind': kind.get(lid, 'word'), 'items': lists[lid]} for g in T.GROUPS for lid in g['lists']]}
    # the training's own clips (planned here for the first time) are marked in the voice plan: shared lines (day 0)
    for k in set(plan) - before:
        plan[k]['day'] = 0
        plan[k]['training'] = True
    out['keys'] = sorted(keys_of(out))
    return out


def keys_of(data):
    keys = set()

    def walk(x):
        if isinstance(x, str):
            if x.startswith(('PE:', 'PI:', 'RW:', 'w:', 'SY:', 'P:robin:', 'RP:')):
                keys.add(x)
        elif isinstance(x, list):
            for v in x:
                walk(v)
        elif isinstance(x, dict):
            for k, v in x.items():
                if k not in ('id', 'g', 'label', 't', 'word'):
                    walk(v)
    walk(data)
    return keys


def write(data, folder):
    path = os.path.join(folder, OUT_NAME)
    json.dump(data, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f"entraînement: {len(data['lists'])} lists, {sum(len(x['items']) for x in data['lists'])} items, "
          f"{len(data['keys'])} clips -> {os.path.relpath(path, ROOT)}")
    return path


def to_record(data=None):
    """Training clips not recorded yet: (key, text) from the voice plan."""
    plan = json.load(open(os.path.join(HERE, 'voice-plan.json'), encoding='utf-8'))
    data = data or json.load(open(os.path.join(ROOT, 'content', 'parcours', OUT_NAME), encoding='utf-8'))
    rec_path = os.path.join(ROOT, 'audio', 'parcours', 'manifest.json')
    texts_path = os.path.join(ROOT, 'audio', 'parcours', 'texts.json')
    recorded = json.load(open(rec_path, encoding='utf-8')) if os.path.exists(rec_path) else {}
    texts = json.load(open(texts_path, encoding='utf-8')) if os.path.exists(texts_path) else {}
    main = json.load(open(os.path.join(ROOT, 'audio', 'manifest.json'), encoding='utf-8'))
    by_key = {c['key']: c for c in plan['clips']}
    out = []
    for k in data['keys']:
        if k in main:
            continue
        c = by_key.get(k)
        if c and (k not in recorded or texts.get(k) != c['text']):
            out.append((k, c['text']))
    return out


if __name__ == '__main__':
    errors, sizes = check_lists()
    for e in errors:
        print('ERROR', e)
    print('items per list:', sizes, '| words:', {n: len(w) for n, w in ((1, T.WORDS_1), (2, T.WORDS_2), (3, T.WORDS_3))})
    if '--record' in sys.argv:
        todo = to_record()
        print(f'{len(todo)} training clips to record (Guillaume), {sum(len(t) for _, t in todo)} characters:')
        for k, t in todo:
            print(f'  {k:16} {t}')
        print('Record: python3 tools/parcours/voice_build.py --generate --only PE:,RW:   (then rebuild)')
        print(f'New takes after listening (r2): python3 tools/parcours/voice_build.py --generate --redo {",".join(T.REDO)}')
    sys.exit(1 if errors else 0)
