"""Build the runtime content of the parcours (tiles, sounds, pictures, audio keys) and the voice plan.

    python3 tools/parcours/build_runtime.py            # writes content/parcours/parcours-v3.json + tools/parcours/voice-plan.json
    python3 tools/parcours/build_runtime.py --dry-run [DIR]
        # everything (validate.py, session_check.mjs on the result) but the files go to DIR
        # (/tmp/parcours-dry by default): the fable writers' build, which never touches the shared generated files;
        # it lists the fables' clips to record (key, text) and how to look at the result (dossier.mjs)

Inputs: validated sources (validate.py), audio/manifest.json (clips reused when they exist), emoji.json.
Every spoken line gets a key. A key that already exists in audio/manifest.json is reused; the others are listed
in voice-plan.json for tools/parcours/voice_build.py (ElevenLabs, Robin) and stay silent in the game until generated.
"""
import json, os, re, sys, hashlib, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('PARCOURS_ROOT') or os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import validate as V  # runs the validation; exits on errors below
from segment import segment, available_day, strip, FUNCTION_WORDS, SKILL_DAY, tile_ph, phonemes, sound_key, SILENT_SKILLS

if V.errors:
    print('Validation errors: fix them first'); sys.exit(1)

MANIFEST = json.load(open(os.path.join(ROOT, 'audio', 'manifest.json'), encoding='utf-8'))
EMOJI = json.load(open(os.path.join(HERE, 'emoji.json'), encoding='utf-8'))
# review p9: words an emoji shows wrongly get the small drawing of stories_v2.DRAWN (🪆 is a Russian doll)
DRAWN_WORDS = {'poupée': 'poupee',
               # round 2: no emoji of Unicode 14 or later (stories_v2.DRAWN; validate.py checks the built content)
               'roue': 'roue', 'bulle': 'bulle', 'nid': 'nid', 'nénuphar': 'nenuphar', 'peigne': 'peigne', 'flûte': 'flute',
               'mule': 'mule', 'pelle': 'pelle'}
EMOJI.update({w: V.STORIES_V2.DRAWN[k] for w, k in DRAWN_WORDS.items()})
_rec = os.path.join(ROOT, 'audio', 'parcours', 'manifest.json')
RECORDED = set(json.load(open(_rec, encoding='utf-8'))) if os.path.exists(_rec) else set()

# phoneme token (segment.PH) -> recorded phoneme clip (P:robin:*). A tile says the clips of its phonemes in order, so
# « eil » = /è/ + /j/, « oin » = /w/ + /in/: the tile sounds always add up to the word (validate.py checks it).
PH_CLIP = {'a': 'a', 'i': 'i', 'o': 'o', 'y': 'u', 'u': 'ou', 'e': 'e', 'E': 'e-open', '@': 'schwa', '2': 'eu', 'O~': 'on',
           'A~': 'an', 'E~': 'in', 'j': 'yod', 'w': 'w', 'b': 'b', 'd': 'd', 'f': 'f', 'g': 'g', 'k': 'k', 'l': 'l', 'm': 'm',
           'n': 'n', 'p': 'p', 'R': 'r', 's': 's', 'S': 'ch', 't': 't', 'v': 'v', 'z': 'z', 'Z': 'j', 'J': 'gn'}
WHOLE_CLIP = {'oi': 'RP:oi', 'un': 'P:robin:un'}
# review p2: isolated continuous sounds are played from their long copies (≥ 0.6 s, tools/parcours/stretch_sounds.py)
# once audio/manifest.json has them; stops are never stretched (p, t, k, b, d, g keep their clip)
STOP_CLIPS = {'p', 't', 'k', 'b', 'd', 'g'}
def iso(cid):
    long = 'P:robin:long:' + cid
    return long if cid not in STOP_CLIPS and long in MANIFEST else 'P:robin:' + cid   # one recorded clip for the whole tile (« oua », the /un/ vowel)
SILENT = SILENT_SKILLS
TARGET_SOUND = {'a': 'a', 'i': 'i', 'r': 'r', 'o': 'o', 'm': 'm', 'u': 'u', 'é': 'e', 's': 's', 'f': 'f', 'n': 'n',
                'ch': 'ch', 'ou': 'ou', 'v': 'v', 'p': 'p', 't': 't', 'on': 'on', 'j': 'j', 'd': 'd', 'an': 'an',
                'k': 'k', 'b': 'b', 'g': 'g', 'in': 'in', 'gn': 'gn', 'l': 'l'}

plan = {}  # key -> {text, kind, day}: day = first mission that needs the clip (0 = shared prompts)
CUR_DAY = 0

# Two voices, each with one job: Robin reads what the child reads or decodes (words, invented words, sentences and their
# variants, oral items, sounds); Guillaume says everything else (instructions, stories, questions, options, titles).
# Robin's clips have R keys (RW:, RX:, RS3:, RP:) so the build and voice_build.py know which voice records them.
ROBIN_KINDS = {'word', 'invented', 'foil', 'sentence', 'variant', 'oral', 'phoneme', 'blend'}

# Review p3: missions moved (the 5-mission blocks of 1-30 were reordered) keep their recordings. A clip is found by
# its TEXT: when the key's own recording was made from another text, a recording of the same text under another key
# of the same voice (R keys = Robin) is used instead, so an unchanged narration that moved from mission 11 to 5 is
# not recorded again. A key already planned with another text gets a fresh key (« PN:011#2 »), never two texts.
_PREC = os.path.join(ROOT, 'audio', 'parcours')
PTEXTS = json.load(open(os.path.join(_PREC, 'texts.json'), encoding='utf-8')) if os.path.exists(os.path.join(_PREC, 'texts.json')) else {}
BY_TEXT = {}
for _k in sorted(RECORDED):
    if _k in PTEXTS:
        BY_TEXT.setdefault((_k.startswith('R'), PTEXTS[_k]), _k)

def need(key, text, kind, optional=False):
    if kind in ROBIN_KINDS and key.startswith('P'):
        key = 'R' + key[1:]
    if key in MANIFEST:
        return key
    if key in plan and plan[key]['text'] == text:
        return key
    if PTEXTS.get(key) != text or key in plan:
        alt = BY_TEXT.get((key.startswith('R'), text))
        if alt and (alt not in plan or plan[alt]['text'] == text):
            key = alt
        elif key in plan:
            n = 2
            while f'{key}#{n}' in plan and plan[f'{key}#{n}']['text'] != text:
                n += 1
            key = f'{key}#{n}'
    plan.setdefault(key, {'key': key, 'text': text, 'kind': kind, 'day': CUR_DAY, **({'optional': True} if optional else {})})
    return key

def h(text):
    return hashlib.sha1(text.encode()).hexdigest()[:10]

OWN_TAKE = {'seau', 'fée', 'lu'}

def word_key(w):
    """Existing clip of the word ALONE if any, else a new parcours word clip.
    Never `W:` keys: those are the old word game's whole prompts (« Trouve le mot, orange ! »)."""
    # words are read by Robin: reuse the main game's Robin clips of the word alone, else a new Robin clip (RW:)
    # review p2: a few main-game clips were heard wrongly and an answer depends on them (seau heard « sou », fée « fi »,
    # lu « oui »): the parcours records its own take (RW:) instead
    if w.lower() in OWN_TAKE:
        return need('PW:' + w.lower(), w, 'word')
    for k in ('w:' + w, 'w:' + w.lower(), 'SY:' + w.lower()):
        if k in MANIFEST:
            return k
    return need('PW:' + w.lower(), w, 'word')

# sound notation in spoken texts -> recorded phoneme clip. TTS reads « /a/ » as « slash a slash » and « llll » as
# letter names, so models, titles and narrations are cut around every sound and the real phoneme clip is inserted.
SOUND_CLIP = {'a': 'a', 'i': 'i', 'o': 'o', 'u': 'u', 'ou': 'ou', 'é': 'e', 'è': 'e-open', 'e': 'schwa', 'eu': 'eu', 'on': 'on',
              'an': 'an', 'en': 'an', 'in': 'in', 'un': 'un', 'oi': None, 'l': 'l', 'r': 'r', 'm': 'm', 'n': 'n', 's': 's', 'z': 'z',
              'f': 'f', 'v': 'v', 'ch': 'ch', 'j': 'j', 'p': 'p', 't': 't', 'k': 'k', 'b': 'b', 'd': 'd', 'g': 'g', 'gn': 'gn'}
SOUND_CLIP.update({'oi': 'RP:oi', 'ill': 'yod'})
SOUND_RE = re.compile(r"/(ill|ou|on|an|en|in|un|eu|oi|ch|gn|[a-zéè])/|\b(ch)h{2,}\b|\b(o)u{2,}\b|\b([a-zéè])\4{2,}\b")
# « {la} »: Robin says the syllable or word (its own recording); « {l~a} »: Robin glides through the sounds without a
# break (« llllaaaa », one continuous clip), the blend the child hears before the syllable said normally
CLIP_RE = re.compile(r"\{([^{}~]+(?:~[^{}~]+)*)\}")
from content_blend import BLEND_TEXT, GLIDE_SOUND, glide_sounds
STOPS = {'p', 't', 'b', 'd', 'c', 'k', 'g', 'qu'}
from oral_check import STOP_ANCHOR

# Review p4 (plan item 1b): a held glide (« {l~a} » in a model, « l~a-m~a » in a blending item) is assembled from the
# approved isolated sounds by tools/parcours/glides.py, never read by the TTS: its key is « P:robin:glide:<spec> »,
# listed in tools/parcours/glides-plan.json (with the words and missions that use it) for that tool. Until the tool has
# made it (the key is then in audio/manifest.json) the missions that need it stay locked for the child, like any clip
# not yet recorded; nothing is planned for voice_build.py.
GLIDE_KEY = 'P:robin:glide:'
GLIDES = {}   # spec -> {'spec', 'sounds', 'words', 'days'}
GLIDE_CAPTION = {'l': 'llll', 'r': 'rrrr', 'm': 'mmmm', 'n': 'nnnn', 's': 'ssss', 'f': 'ffff', 'v': 'vvvv', 'ch': 'chhhh',
                 'j': 'jjjj', 'z': 'zzzz', 'a': 'aaaa', 'i': 'iiii', 'o': 'oooo', 'u': 'uuuu', 'ou': 'ouuuu', 'é': 'éééé', 'è': 'èèèè'}

# Review p5 (A/B choice): each glide plays either the assembled file (« assembled », P:robin:glide:<spec>) or the older
# Robin TTS take (« tts », RB:<spec>, already recorded). The owner chooses by ear: the `source` of each glide in
# tools/parcours/glides-plan.json is kept from one build to the next (edit it there, then rebuild). A glide without a
# choice yet uses its TTS take when one exists and the speech check heard it right (content_blend.TTS_HEARD_WRONG),
# else the assembled file. Neither version is ever deleted (glides.py assembles every glide of the plan).
from content_blend import TTS_HEARD_WRONG
_GPLAN = os.path.join(HERE, 'glides-plan.json')
CHOSEN = {g['spec']: g['source'] for g in (json.load(open(_GPLAN, encoding='utf-8')).get('glides', []) if os.path.exists(_GPLAN) else [])
          if g.get('source') in ('tts', 'assembled')}

def glide_source(spec):
    if CHOSEN.get(spec) == 'tts' and 'RB:' + spec in RECORDED:
        return 'tts'
    if spec in CHOSEN:
        return 'assembled'
    return 'tts' if 'RB:' + spec in RECORDED and 'RB:' + spec in PTEXTS and spec not in TTS_HEARD_WRONG else 'assembled'

def glide_key(spec, word=None):
    bad = [g for chunk in spec.split('-') for g in chunk.split('~') if g not in GLIDE_SOUND]
    if bad:
        print(f'held glide « {spec} »: {bad} cannot be held (continuous sounds only)'); sys.exit(1)
    src = glide_source(spec)
    g = GLIDES.setdefault(spec, {'spec': spec, 'sounds': glide_sounds(spec), 'words': [], 'days': [], 'source': src,
                                 'tts': 'RB:' + spec if 'RB:' + spec in RECORDED else None,
                                 'caption': '… '.join(''.join(GLIDE_CAPTION[x] for x in c.split('~')) for c in spec.split('-'))})
    if word and word not in g['words']:
        g['words'].append(word)
    if CUR_DAY not in g['days']:
        g['days'].append(CUR_DAY)
    if src == 'tts':   # the recorded take, under its own text (so it is never « out of date »)
        return need('RB:' + spec, PTEXTS['RB:' + spec], 'blend')
    return GLIDE_KEY + spec

def clip_key(spec, word=None):
    if '~' in spec:          # « l~a », « l~a-m~a », « l~u~n »: assembled from the approved sounds (glides.py)
        return glide_key(spec, word)
    if spec in BLEND_TEXT:   # review p3: a text written for the voice (« la… pain »)
        return need('PB:' + spec, BLEND_TEXT[spec], 'blend')
    if '-' in spec:          # syllables said one after the other: « la-pin » -> « la… pin »
        return need('PB:' + spec, '… '.join(spec.split('-')), 'blend')
    return word_key(spec)
QUOTED = re.compile(r"^(?:«\s*([\wâàéèêëîïôûùç'’-]+)\s*»[\s,.!?;:…]*)+$")

def spoken(text, key, kind):
    """Clip keys for a spoken text: plain parts become new clips (key, key-b, key-c…), sounds become phoneme clips."""
    parts, last, n = [], 0, 0
    def say(chunk):
        nonlocal n
        # « la » !, « loup », « chou ». between sounds: the words' own recordings (no new clip, never mangled)
        if last and QUOTED.match(chunk):
            parts.extend(word_key(w) for w in re.findall(r"«\s*([^»]+?)\s*»", chunk))
        elif re.search(r'\w', chunk):
            parts.append(need(key + ('' if n == 0 else chr(97 + n)), chunk, kind)); n += 1
    marks = sorted([*SOUND_RE.finditer(text), *CLIP_RE.finditer(text)], key=lambda x: x.start())
    for mt in marks:
        if mt.re is CLIP_RE:
            full = clip_key(mt.group(1))
        else:
            snd = mt.group(1) or (mt.group(2) and 'ch') or (mt.group(3) and 'ou') or mt.group(4)
            clip = SOUND_CLIP.get(snd)
            full = clip if clip and clip.startswith('RP:') else iso(clip) if clip else None
            if full and full.startswith('RP:'):
                need(full, 'oua', 'phoneme')   # Robin's « oua », planned for recording like any other clip
            elif not full or (full not in MANIFEST and full not in RECORDED):
                continue
        chunk = text[last:mt.start()].strip(' ,')
        if last:  # a part that starts right after a sound must not start with « . » (read « point »)
            chunk = chunk.lstrip('.;:!?… ')
        say(chunk)
        parts.append(full)
        last = mt.end()
    tail = text[last:].strip(' ,')
    if last:
        tail = tail.lstrip('.;:!?… ')
    say(tail)
    return parts if len(parts) != 1 else parts[0]

def tile_sound(g, sk):
    """Clip key(s) a tile says: one key, a list of keys (said in a row), or None when the tile is silent."""
    ph = tile_ph(g, sk)
    if not ph:
        return None
    if sk in WHOLE_CLIP:
        k = WHOLE_CLIP[sk]
        return need(k, 'oua', 'phoneme') if k.startswith('RP:') else k
    clips = [iso(PH_CLIP[p]) for p in ph]
    return clips[0] if len(clips) == 1 else clips

def clip_ph(clips):
    """Phonemes heard when the clips are played (inverse of tile_sound), to check tiles against pronunciations."""
    inv = {'P:robin:' + c: p for p, c in PH_CLIP.items()}
    inv.update({'P:robin:long:' + c: p for p, c in PH_CLIP.items()})
    inv.update({'RP:oi': 'w a', 'P:robin:un': 'E~'})
    out = []
    for c in ([clips] if isinstance(clips, str) else clips or []):
        out += inv[c].split()
    return out

STOP_SKILLS = {'p', 't', 'b', 'd', 'c', 'k', 'g', 'qu'}
VOWEL_PH = {'a', 'i', 'o', 'y', 'u', 'e', 'E', '@', '2', 'O~', 'A~', 'E~'}

def syllable_tiles(tiles):
    """Tiles read by pieces when the word has a stop (review p2): the stop and the vowel after it make one tile that
    says its syllable (« pa », « pi »), never the stop alone. Missions 1-30 may plan a new Robin clip for a syllable;
    later missions only use syllables already recorded (nothing new locks them). None when nothing changes."""
    if not any(t['k'] in STOP_SKILLS for t in tiles):
        return None
    out, i = [], 0
    while i < len(tiles):
        t, nx = tiles[i], tiles[i + 1] if i + 1 < len(tiles) else None
        if t['k'] in STOP_SKILLS and nx and nx['p'] in VOWEL_PH:
            txt = (t['g'] + nx['g']).lower()
            have = next((k for k in ('SY:' + txt, 'w:' + txt) if k in MANIFEST), None)
            key = have or (need('PW:' + txt, txt, 'word') if CUR_DAY <= 30 else None)
            if not key:
                return None
            out.append({'g': t['g'] + nx['g'], 'k': t['k'], 's': key, 'p': t['p'] + ' ' + nx['p']})
            i += 2
        else:
            out.append(t)
            i += 1
    return out

def item(w, pseudo=False):
    raw = w.rstrip('+')
    seg = [(g, sk) for g, sk in segment(w) if g]
    tiles = [{'g': g, 'k': sk, 's': tile_sound(g, sk), 'p': ' '.join(tile_ph(g, sk) or [])} for g, sk in seg]
    e = EMOJI.get(raw.lower())
    ph = phonemes(w)
    return {'t': raw, 'tiles': tiles, 'ph': ' '.join(ph), 'hk': sound_key(ph),
            'a': need('PX:' + raw.lower(), raw, 'invented') if pseudo else word_key(raw),
            'pic': e, 'skills': sorted({sk for _, sk in seg} | ({'FW:' + raw.lower()} if raw.lower() in FUNCTION_WORDS else set())),
            'pseudo': pseudo, 'known': not pseudo and raw.lower() in V.KNOWN, **({'syl': True} if not pseudo and raw.lower() in V.SYLLABLES else {}), **({'sylTiles': st} if (st := syllable_tiles(tiles)) else {})}

PSEUDO_TEXTS = {p for mm in V.MISSIONS for p in mm['pseudo']}
import oral_check as OC
ORAL_POOL = OC.recorded_pictured()
ORAL_PIC = {'ami': '🧒'}   # pictures for oral words that are not pictured elsewhere
from foils import blind_pattern, matches, first_last, skill_tiles
from collections import Counter
_pic_count = Counter(EMOJI.values())
# pictures that name one thing only (🐮 is « vache » and « veau »: never a foil)
# never a foil picture: words a five-year-old does not name that way (🫏 is « un âne », 👾 an alien) or rare (review p1)
NOT_FOILS = {'mule', 'monstre', 'tablier', 'peigne', 'araignée', 'radis', 'opération', 'mouchoir', 'marin',
             # review E1 (B14): pictures a five-year-old cannot name (a verb, an adjective, a colour, a rail, a table cloth)
             'briller', 'pareil', 'rail', 'nappe', 'brun'}
PIC_POOL = sorted(w for w in EMOJI if _pic_count[EMOJI[w]] == 1 and phonemes(w) and ' ' not in w and '-' not in w and w not in NOT_FOILS)

def pic_foils(w, skill):
    """Two pictures for « read the word, touch its picture » that make the child read the whole word: one whose name
    differs only at the mission's new sound when possible, one that starts and ends like the word, never a name that
    sounds like it. Returns (foils, starts-and-ends-alike, differs-only-at-the-new-sound)."""
    P = phonemes(w); hk = sound_key(P); raw = w.rstrip('+').lower()
    pool = [c for c in PIC_POOL if c != raw and EMOJI[c] != EMOJI.get(raw) and sound_key(phonemes(c)) != hk
            and not c.startswith(raw) and not raw.startswith(c)]
    pool.sort(key=lambda c: (V._gdist(phonemes(c), P), c))
    chosen = []
    pat = blind_pattern(w, skill) if skill and skill_tiles(w, skill) else None
    if pat:
        chosen += [c for c in pool if matches(pat, phonemes(c))][:1]
    if len(P) >= 3 and not any(first_last(P, phonemes(c)) for c in chosen):
        chosen += [c for c in pool if first_last(P, phonemes(c)) and c not in chosen][:1]
    chosen += [c for c in pool if c not in chosen and phonemes(c)[:1] == P[:1]][:2 - len(chosen)]
    chosen += [c for c in pool if c not in chosen][:2 - len(chosen)]
    fl = len(P) < 3 or any(first_last(P, phonemes(c)) for c in chosen)
    blind = bool(pat) and any(matches(pat, phonemes(c)) for c in chosen)
    return [{'t': c, 'pic': EMOJI[c], 'ph': ' '.join(phonemes(c))} for c in chosen], fl, blind

# a name offered as a voice (« nina » for « Nono ») is said by the name's own recording, never a second take
NAME_CASE = {w.lower(): w for mm in V.MISSIONS for w in mm['words'] if w[:1].isupper()}

def foil_item(t):
    """A foil voice: a real word (its own recording), an invented word, or an invented foil (frozen, to record)."""
    if t in NAME_CASE and t not in V.GENERATED and t not in PSEUDO_TEXTS:
        ph = V.PRON[t].split() if t in V.PRON else V.PRON[NAME_CASE[t]].split()
        return {'t': t, 'a': word_key(NAME_CASE[t]), 'ph': ' '.join(ph), 'hk': sound_key(ph)}
    if t in V.GENERATED:     # a real word that already has its own recording keeps it
        key = word_key(t) if any(k in MANIFEST for k in ('w:' + t, 'SY:' + t)) else need('PX:' + t, t, 'foil')
    elif t in PSEUDO_TEXTS:
        key = need('PX:' + t, t, 'invented')
    else:
        key = word_key(t)
    ph = V.PRON[t] .split()         # confirmed pronunciation (« chantent » = ch-an-t)
    return {'t': t, 'a': key, 'ph': ' '.join(ph), 'hk': sound_key(ph)}

def say_sentence(text, kind='sentence'):
    return need('PS3:' + h(text), text, kind)

from content_variants import VARIANTS
from content_w1_w2 import FW_REV
from content_w5_w7 import NOTES
from content_scenes import SCENES, PIC_FOILS

def sentence_key(text):
    """What a sentence sounds like, word by word (two options with the same key would sound the same).
    Review E1 (A4): a verb in -ent is heard without its ending (« chantent » = « chante »: S A~ t, not S A~ t A~), so
    « Il chante. » and « Ils chantent. » have the same key; a written « + » or any -ent word that is not in
    validate.ENT_NOUNS (dent, vent, lentement…) is such a verb (validate.py makes every story sentence say which)."""
    def verb(t):
        b = strip(t.rstrip('+')).lower()
        return t.endswith('+') or (b.endswith('ent') and len(b) > 4 and b not in V.ENT_NOUNS)
    return ' | '.join(V._sound(t.rstrip('+') + '+' if verb(t) else t) for t in V.tokens(text))



prompts = {
 # one clear sentence per exercise, said in full the first time it appears in a mission (the ear button repeats it)
 'f1': "Écoute bien ce son. Où est-il écrit ? Touche-le !",
 # a stop is heard in its syllable (« pa »): the question is about a piece of word, not « ce son » (review p2)
 'f1_syl': "Écoute bien. Où est-ce écrit ? Touche-le !",
 # review p3: et / est told apart in writing (mission 24): the phrase is heard, the little word is chosen by its meaning
 # review p4: the phrase is shown with a gap (« Momo ___ Lulu »): « dedans » pointed at nothing on the screen
 'f1_fw': "Lis la phrase. Quel petit mot manque ? Écoute, puis touche-le !",
 'f2_debut': "Est-ce que ce mot commence par le son…", 'f2_fin': "Est-ce que ce mot finit par le son…",
 'f2_comme': "Est-ce que ce mot commence comme…",
 'yn_help': "Pouce levé, c'est oui. Pouce baissé, c'est non.",
 'f2_syll': "Écoute le mot, et tape chaque morceau dans tes mains. Combien de fois as-tu tapé ?",
 'f2_rime': "Est-ce que ces deux mots finissent pareil, comme dans une chanson ?",
 'f2_paire': "Écoute bien. Est-ce que ça sonne pareil, ou pas pareil ?",
 'f2_phrase': "Écoute la phrase. Combien de mots entends-tu ?",
 # review p3: one instruction for the same skill, syllables or held glide (there were two)
 'f2_fusion': "Écoute ce mot. Colle les sons ensemble, et touche son image.",
 'f2_plus': "Écoute bien. Il y en a un seul, ou plusieurs ?",
 'f3': "Touche chaque son et dis-le. Puis dis le mot entier, et écoute pour vérifier.",
 # a word with a stop is read by pieces (« pa | pi »): a stop is never said alone (review p2)
 'f3_syl': "Ce mot a un son qui ne chante pas tout seul : touche chaque morceau et dis-le. Puis dis le mot entier, et écoute pour vérifier.",
 # review p9 (coherence #1): a piece of word (« li », « ra », « pa ») is never called « mot » (session.js PIECE_PROMPT)
 'f3_morceau': "Touche chaque son et dis-le. Puis dis le petit morceau entier, et écoute pour vérifier.",
 'f3_syl_morceau': "Lis ce petit morceau de mot. Un de ses sons ne chante pas tout seul : on le lit d'un coup. Touche-le, dis-le, puis écoute pour vérifier.",
 'f6_morceau': "Écoute ce petit morceau de mot. Construis-le avec les pierres, dans l'ordre.",
 # review E1 (B12): a sentence heard, its written words put in order (sentence-level encoding, M13, 25, 32, 48, 68)
 'f6_order': "Écoute la phrase. Range les mots dans l'ordre, avec les pierres.",
 # review E1 (B10): « Je relis » (never timed): listen, read together, then alone; a book first rereads the last one
 'reread_listen': "Écoute bien l'histoire, et suis les mots des yeux.",
 'reread_together': "Maintenant, on lit ensemble : répète chaque phrase.",
 'reread_alone': "À toi de la relire toute seule, sans te presser. Puis touche la flèche.",
 'reread_book': "Tu te souviens du livre d'avant ? Relis-le toute seule, sans te presser. Puis touche la flèche.",
 # review E1 (C15): the revisions are a moment of the story (never « atelier » nor « réviser » to the child): the Lumis
 # of her world want to play again; how many turns are left; the ending; a neutral recall of a word of the day
 'rev_w1': "Les Lumis de la prairie veulent rejouer avec toi !", 'rev_w2': "Les Lumis de la forêt veulent rejouer avec toi !",
 'rev_w3': "Les Lumis de la rivière veulent rejouer avec toi !", 'rev_w4': "Les Lumis des montagnes veulent rejouer avec toi !",
 'rev_w5': "Les Lumis du village veulent rejouer avec toi !", 'rev_w6': "Les Lumis de la bibliothèque veulent rejouer avec toi !",
 'rev_w7': "Les Lumis du château veulent rejouer avec toi !",
 'rev_two': "Deux petits tours avec eux, et ta pierre devient verte.", 'rev_one': "Encore un petit tour, et ta pierre devient verte.",
 'rev_end1': "Bravo ! Encore un tour avec les Lumis, et ta pierre sera verte.", 'rev_end2': "Ta pierre est verte ! Les Lumis te disent merci.",
 'rev_vocab': "Tu te souviens de ce mot ? Écoute-le, puis touche son image.",
 'f4': "Lis le mot. Puis touche l'image qui va avec.",
 'f5': "Lis le mot. Puis écoute les trois boutons, et touche celui qui dit ce mot.",
 'f6': "Écoute le mot. Construis-le avec les pierres, dans l'ordre.",
 'f7': "Un mot de licorne ! Il n'existe pas, mais on peut le lire. Lis-le, puis touche le bouton qui le dit.",
 # review p8: week 1 has four words only (la, il, Lili, Ali): a new syllable and Momo's clown word are read with voices
 'f5_syl': "Lis ce petit morceau de mot. Puis écoute les trois boutons, et touche celui qui le dit.",
 'f7_clown': "Voici le mot de clown de Momo ! Il n'existe pas, mais on peut le lire. Lis-le, puis touche le bouton qui le dit.",
 'f8': "Lis la phrase. Puis écoute les trois boutons, et touche celui qui dit cette phrase.",
 'f8p': "Lis la phrase. Puis touche l'image qui va avec.",
 'f9': "Ce mot existe-t-il vraiment ? Si c'est un vrai mot, touche le livre. Si c'est un mot inventé, touche la licorne.",
 'story': "Écoute bien l'histoire.", 'vocab': "Le mot du jour.",
 'testout': "Tu connais peut-être déjà ce son. Montre-moi !", 'warm': "On se réveille ! Écoute bien.",
 'oui': "Oui", 'non': "Non", 'pareil': "Pareil", 'different': "Pas pareil", 'vrai': "Un vrai mot", 'licorne': "Un mot de licorne",
 'un': "Un seul", 'plusieurs': "Plusieurs", 'again': "Essaie encore. Écoute bien.", 'show': "Regarde, c'est celui-là.", 'good': "Oui !",
 'end': "Bravo ! La mission est finie. Paillette est très fière de toi.", 'sleep': "Paillette est fatiguée. On continue demain !",
 'chest': "Un coffre ! Qu'y a-t-il dedans ?", 'tiles_check': "Écoute ton mot.", 'listen_first': "Écoute d'abord.",
 # the narrator presents Paillette, who never speaks in words (stories_v2.py LINES['welcome'])
 'grown': "Avec un grand : lis ces mots à voix haute.",
 # « Avec un grand » (owner, 6 Dec): the last step of every mission, five words a grown-up writes and she reads aloud
 'grand_call': "Maintenant, va chercher un grand ! Il va t'écrire des mots, et tu vas les lire à voix haute.",
 'grand_done': "Bravo ! Tu as lu tes mots à voix haute, avec un grand.", 'welcome': "Voici Paillette ! Les Lumis des mondes se sont endormis. Tu l'aides à les réveiller ?",
 'f8p_legacy': None,
 'demo': "Regarde ! Je te montre. On touche la bonne réponse.",
 'tomorrow': "Demain, Paillette cherche un nouveau son. Écoute :", 'review': "Demain, on révise tous les sons. Tu es prête ?",
 'stop_warm': "On se réveille !", 'stop_new': "Un nouveau son !", 'stop_read': "On lit !", 'stop_build': "On construit !",
 'stop_mystery': "Des mots de licorne !", 'stop_story': "L'histoire !",
 'help_hint': "Si c'est difficile, touche l'ampoule.", 'num1': "Un", 'num2': "Deux", 'num3': "Trois", 'num4': "Quatre", 'num5': "Cinq", 'num6': "Six",
 'workshop': "Un atelier pour réviser. Quelques petits jeux, et c'est fini !",
 # Fables F1 (teacher r1 P1-4): before the next episode when she comes back after two days or more (fables.js recapFor)
 'fable_recap': "Tu te souviens de l'histoire ? Écoute ce qui s'est passé la dernière fois.",
 # the opening of every mission: title, the story's hook (PK:), then what today's games are for (stories frame the drills)
 'frame_new': "Pour réveiller le Lumi, il faut trouver son chant. Tu aides Paillette ?",
 'frame': "Tu aides Paillette ? Chaque bonne réponse la fait avancer.",
 # played only when the sound fails (« pas de son » screen); a mission never waits for it (OPTIONAL below)
 'nosound': "Oh oh, le son ne marche plus. Va chercher un grand, s'il te plaît.",
 # praise in the same voice as the instructions
 'praise1': "Bravo !", 'praise2': "Super !", 'praise3': "Oui, c'est ça !", 'praise4': "Bien joué !", 'praise5': "Génial !", 'praise6': "Très bien !",
}
prompts = {k: v for k, v in prompts.items() if v}
# lines of the child interface (workstream A): the voice says what the screen shows (speaker / door, read then check,
# fetch a grown-up, the notices she cannot read). Optional until recorded: every screen works without them.
UI_PROMPTS = {
 'ui_listen': "Pour écouter, touche le haut-parleur. Pour choisir, touche la porte.",
 'ui_read': "À toi de lire ! Ensuite, écoute pour vérifier, et touche la flèche.",
 'ui_grown_call': "Va chercher un grand. Vous allez lire ensemble !",
 'ui_remedial': "Paillette te propose un petit entraînement.",
 'ui_resume': "On reprend là où on en était !",
 'ui_othertab': "Paillette joue aussi dans une autre fenêtre.",
}
# OPTIONAL lines never lock a mission: the game (js/parcours/voicecheck.js, voice.js) and tools/parcours/voice_gate.py
# read them from content.voiceOptional. Until such a line is recorded the game says its fallback instead (a required
# prompt, always recorded when the mission is open) or, with None, nothing. Variety lines (extra praise, extra retry
# strategies, openings) belong here with a fallback to an existing line.
OPTIONAL = {
 'nosound': None,      # played only when the sound fails (« pas de son » screen)
 # review E1: new instructions never lock a mission before the Mac records them (the dictation's line until then)
 'f6_order': 'f6', 'reread_listen': 'story', 'reread_together': None, 'reread_alone': None, 'reread_book': None,
 'fable_recap': None,   # Fables F1: the recap is skipped until it is recorded
 # « Avec un grand »: until recorded, the existing « Avec un grand : lis ces mots à voix haute. » and « Bravo ! »
 'grand_call': 'grown', 'grand_done': 'praise1',
 **{f'rev_w{i}': None for i in range(1, 8)}, 'rev_two': None, 'rev_one': None, 'rev_end1': 'praise1', 'rev_end2': 'praise5', 'rev_vocab': None,
 **{k: None for k in UI_PROMPTS},
}
_dup = set(prompts) & set(UI_PROMPTS)
if _dup:
    print('prompt names used twice:', sorted(_dup)); sys.exit(1)
ALL_PROMPTS = {**prompts, **UI_PROMPTS}
for _k, _f in OPTIONAL.items():
    if _k not in ALL_PROMPTS or (_f is not None and (_f not in prompts or _f in OPTIONAL)):
        print(f'OPTIONAL[{_k!r}]: the line must exist and its fallback must be a required prompt ({_f!r})'); sys.exit(1)
# the narrator speaks OF Paillette: no line where she would say « je » (design decision 6)
_as_paillette = [k for k, t in ALL_PROMPTS.items() if 'Paillette' in t and re.search(r"\b(je|me|moi)\b|\b[jm]['’]", t, re.I)]
if _as_paillette:
    print('PROMPTS WHERE PAILLETTE SPEAKS IN THE FIRST PERSON:', _as_paillette); sys.exit(1)
if prompts['welcome'] != V.STORIES_V2.LINES['welcome'][1]:
    print("the welcome prompt and stories_v2.py LINES['welcome'] must say the same thing (one recording)"); sys.exit(1)
PROMPTS = {k: need('PI:' + k, t, 'prompt', optional=k in OPTIONAL) for k, t in ALL_PROMPTS.items()}
# optional clip key -> the clip said instead until it is recorded (None: nothing)
VOICE_OPTIONAL = {PROMPTS[k]: (PROMPTS[f] if f else None) for k, f in sorted(OPTIONAL.items())}
POSITIVE = [PROMPTS['praise%d' % i] for i in range(1, 7)]  # same voice as the instructions
# UX r5 plan, item 6: the family wheel's prize said aloud (she cannot read « Une pièce pour la tirelire »), one line per
# prize of js/reward-store.js (ids candies, chocolate, tv, coin), in Robin's voice (R keys). Optional: until recorded
# the wheel shows the drawn prize with its own little sound and says nothing.
PRIZE_PROMPTS = {'prize_coin': "Une pièce pour ta tirelire !", 'prize_chocolate': "Un morceau de chocolat !",
                 'prize_candies': "Des bonbons !", 'prize_tv': "Dix minutes de télé !"}
PROMPTS.update({k: need('RI:' + k, t, 'prompt', optional=True) for k, t in PRIZE_PROMPTS.items()})
VOICE_OPTIONAL.update({PROMPTS[k]: None for k in PRIZE_PROMPTS})

from content_grand import GRAND, LETTERS as GRAND_LETTERS
from content_known import SYLLABLES as GRAND_SYL
def grand_card(d):
    items = [x.replace('+', '') for x in GRAND[d]]
    kind = 'lettres' if d in GRAND_LETTERS else 'phrases' if any(' ' in x for x in items) else 'mots'
    # parent test A (m4): a card with syllables or a lone letter among its words is not « 5 mots »
    if kind == 'mots' and any(len(x) == 1 or x.lower() in GRAND_SYL for x in items):
        kind = 'melange'
    return {'kind': kind, 'items': items}

missions_out = []
bank = set()          # real words decodable so far (lowercase)
for m in V.MISSIONS:
    d = m['day']
    CUR_DAY = d
    for w in m['words']:
        if strip(w.rstrip('+')).lower() not in FUNCTION_WORDS:
            bank.add(strip(w.rstrip('+')).lower())
    words = [item(w) for w in m['words']]
    pseudo = [item(p, True) for p in m['pseudo']]
    # « read, then choose the voice »: two foils chosen by validate.py (one differs only at the new sound, one
    # starts and ends like the word; never a word that sounds the same)
    for it in words + pseudo:
        it['foils'] = [foil_item(t) for t in m['voice_foils'].get(it['t'], [])[:2]]
    for w, it in zip(m['words'], words):
        if it['pic'] and it['t'].lower() in PIC_FOILS:
            # review p4: pictures chosen by the reviewers (content_scenes.PIC_FOILS) are used as they are
            it['picFoils'] = [{'t': c, 'pic': EMOJI[c], 'ph': ' '.join(phonemes(c) or V.PRON[c].split())} for c in PIC_FOILS[it['t'].lower()]]
            it['picDiag'] = {'fl': True, 'new': True, 'authored': True}
        elif it['pic']:
            # diag: 'fl' = a first-and-last-letter reader cannot choose; 'new' = nor can a reader who skips the new sound
            it['picFoils'], fl, blind = pic_foils(w, m['new'] if m['kind'] == 'NEW' else None)
            it['picDiag'] = {'fl': fl, 'new': blind}
        it['gpc'] = bool(m['kind'] == 'NEW' and skill_tiles(w, m['new']))   # carries the sound this mission teaches
        # review p6: a word given its two voices in the content is read with them (session.js: not blended first)
        if d <= 30 and (w.rstrip('+') in m.get('voiced', []) or len(m.get('vfoils', {}).get(w.rstrip('+'), [])) >= 2):
            it['voiced'] = True
    story = []
    fable_read = {x.replace('+', '') for x in m.get('fable_read') or []}
    for s in m['story']:
        clean = s.replace('+', '')
        toks = [t.rstrip('+') for t in V.tokens(s)]
        if clean in fable_read:
            # a fable's own new decoded line (stories_v2.apply): read on its day, marked `fable` (session.js), no picture
            # key word (it is read, then heard among voices); the fable's scene pictures are put in below
            story.append({'t': clean, 'a': say_sentence(clean), 'tokens': toks, 'hk': sentence_key(s), 'pic': None, 'picWord': None,
                          'scene': None, 'variants': [{'t': v, 'a': say_sentence(v, 'variant'), 'hk': sentence_key(v)} for v in VARIANTS[clean]],
                          'fable': True})
            continue
        # key word for "read the sentence, touch the picture": the last decodable token that has a picture
        key = next((t for t in reversed(toks) if strip(t).lower() in bank and EMOJI.get(strip(t).lower())), None)
        # book pages are read with an adult: no wrong versions; the others have two (content_variants.py)
        vs = [] if m['kind'] == 'BOOK' else VARIANTS[clean]
        story.append({'t': clean, 'a': say_sentence(clean), 'tokens': toks, 'hk': sentence_key(s),
                      'pic': EMOJI.get(strip(key).lower()) if key else None, 'picWord': strip(key).lower() if key else None,
                      # « read the sentence, touch the scene »: authored pictures where the foils change one word
                      'scene': ({'ok': SCENES[clean][0], 'foils': list(SCENES[clean][1])} if clean in SCENES else None),
                      'variants': [{'t': v, 'a': say_sentence(v, 'variant'), 'hk': sentence_key(v)} for v in vs]})
    def oral_game(o):
        kind, target, items = o[:3]
        nyes = o[3] if len(o) > 3 else 2      # « premier son »: how many words have the sound (listed first)
        its = []
        for i, xx in enumerate(items):
            x = xx.split('|')[0]            # « word|foil,foil » for a generated blending game
            plain = x.replace('-', '')
            entry = {'t': x, 'a': word_key(plain) if ' ' not in plain and '.' not in plain else say_sentence(plain, 'oral'), 'pic': EMOJI.get(plain.lower())}
            if kind in ('premier son', 'dernier son'):
                entry['yes'] = i < nyes       # authored: the words with the sound first, then words without it
            if kind == 'rime' and i:
                # review p9: the answer follows the sounds (M8: lit… pomme, banane, nid: one « oui », two « non »)
                entry['yes'] = OC.rime(plain) == OC.rime(items[0].split('|')[0].replace('-', ''))
            if kind == 'syllabes':
                entry['n'] = x.count('-') + 1
            if kind == 'un ou plusieurs':  # one picture of the thing, never a stand-in (no 🐱 for « un ami »)
                noun = plain.split()[-1].lower()
                entry['pic'] = EMOJI.get(noun) or EMOJI.get(noun.rstrip('s')) or ORAL_PIC.get(noun.rstrip('s'))
            if kind == 'fusion':
                entry['parts'] = [tile_sound(g, sk) for g, sk in segment(plain) if g and tile_sound(g, sk)]
                # pictures that start with the same sound, so blending all the sounds is needed
                fl = xx.split('|')[1].split(',') if '|' in xx else OC.fusion_foils(plain, ORAL_POOL)
                entry['foils'] = [{'t': f, 'a': word_key(f), 'pic': EMOJI[f]} for f in fl]
            if kind == 'phrase':
                entry['n'] = len(V.tokens(x))
            if kind == 'paires':
                same = '=' in x
                a, b = x.split('=' if same else '-')
                entry = {'t': x, 'pair': [word_key(a), word_key(b)], 'same': same}
            its.append(entry)
        # the card shown for the sound: the mission's own spelling when it makes that sound (« qu » in 58, « ph » in 94)
        display = OC.display_grapheme(m)
        snd = iso(TARGET_SOUND[target]) if target in TARGET_SOUND else None
        if target in STOP_ANCHOR and kind == 'premier son':
            # a stop is never heard alone: « Est-ce que ce mot commence comme papa ? ». Review p2: a child compares
            # syllables (« po » is not « pa »), so missions 1-30 ask « commence par pa, comme papa ? » in one sentence
            # and their « oui » words start with that syllable (oral_check.py)
            anchor = STOP_ANCHOR[target]
            ask = need('PA:%03d' % d, f"Est-ce que ce mot commence par {OC.first_syllable(anchor)}, comme {anchor} ?", 'prompt') if d <= 30 else None
            return {'kind': kind, 'target': target, 'display': display, 'sound': word_key(anchor), 'like': True, 'ask': ask, 'items': its}
        game = {'kind': kind, 'target': target, 'display': display, 'sound': snd, 'items': its}
        # review p5: the first rhyme game is one block after a spoken example (« chat… rat : pareil ! chat… lune : pas
        # pareil »), said by the narrator with Robin's words and shown with their pictures
        # review p7: the first « finit par… » game (M12) has its spoken example too
        if kind in ('rime', 'dernier son') and m.get('demo'):
            text, words = m['demo']
            game['demo'] = {'a': spoken(text, 'PRD:%03d' % d, 'model'), 'pics': [EMOJI[w] for w in words]}
        return game
    o = m['oral']
    oral = oral_game(o) if o and o[0] != 'raconter' else None
    # a second listening game on the same day (review p2: syllables from mission 2, e/é and f/v pairs)
    oral2 = oral_game(m['oral2']) if m.get('oral2') else None
    # the blending game (content_blend.py): a curated item per mission, syllables first, then one continuous glide
    # of taught continuous sounds (« llllaaammmaaa »), never isolated stops, never a word drawn from the whole stock
    # review p2: two or three items a mission (content_blend.py), short ones first
    blend = None
    if m.get('blend'):
        blend = {'kind': 'fusion', 'target': None, 'display': None, 'sound': None,
                 'items': [{'t': word, 'a': word_key(word), 'pic': EMOJI[word], 'syll': '~' not in spec, 'spec': spec,
                            'parts': [clip_key(spec, word)], 'foils': [{'t': f, 'a': word_key(f), 'pic': EMOJI[f]} for f in foils]}
                           for spec, word, foils in m['blend']]}
    narr_t = re.sub(r'\[([^\]]+)\]', r'\1', m['narr'])
    narr = {'t': narr_t, 'a': spoken(narr_t, 'PN:%03d' % d, 'narration')}
    q = {'t': m['q'], 'a': need('PQ:%03d' % d, m['q'], 'question')}
    options = [{'t': x, 'a': need('PO:' + h(x), x, 'option'), 'pic': None, 'ok': i == 0} for i, x in enumerate([m['a']] + m['foils'])]
    # story answers get a picture only when every option has one: a picture on the answer alone would give it away.
    # The reviewed stories (stories_v2.py) give one to every option in worlds 1-2; elsewhere a word's own picture
    # (« un tigre » 🐯) is used when all three options have one
    pics = ([m['pics']['a'], *m['pics']['foils']] if m.get('pics') else
            [EMOJI.get(re.sub(r"^(un |une |le |la |les |des |l’|l')", '', o['t'].lower()).strip(' .!?')) for o in options])
    if all(pics) and len(set(pics)) == len(pics):
        for o, pc in zip(options, pics):
            o['pic'] = pc
    vocab = None
    # the recall of yesterday's word is a riddle on its meaning (review p2): the narrator gives the definition, the
    # pictures are silent, the word is said only after the answer. Authored riddles (stories_v2.py) for days 1-29.
    if m['vocab']:
        # a definition starting with « = » is a whole sentence (« Être timide, c'est… », « Le linge, ce sont… »)
        full = m['vocab'][1][1:] if m['vocab'][1].startswith('=') else None
        vt = f"Le mot du jour : {m['vocab'][0]}. " + (full or f"{m['vocab'][0][0].upper() + m['vocab'][0][1:]}, c'est {m['vocab'][1]}.")
        riddle = m.get('riddle') or f"Le mot de la dernière fois veut dire : {full or m['vocab'][1]}. Touche son image !"
        vocab = {'w': m['vocab'][0], 'def': full or m['vocab'][1], 'pic': m['vocab'][2] if len(m['vocab']) > 2 else None, 'a': need('PV:%03d' % d, vt, 'vocab'),
                 'ra': need('PVQ:%03d' % d, 'Tu te souviens du mot de la dernière fois ? ' + riddle if m.get('riddle') else riddle, 'vocab'),
                 'wa': need('PVW:%03d' % d, m['vocab'][0], 'vocab')}  # the word alone, for tomorrow's recall
    model = {'t': m['model'], 'a': spoken(m['model'], 'PM:%03d' % d, 'model')} if m['model'] else None
    if model and m.get('bridge'):
        # review p2: a short line from the story to the letter, said before the letter appears
        model['bridge'] = {'t': m['bridge'], 'a': spoken(m['bridge'], 'PMB:%03d' % d, 'model')}
    build = []
    for b in m['build']:
        it = item(b['word'])
        # review p9: a piece of word built (« li ») keeps its flag: its instruction says « petit morceau de mot »
        build.append({'t': it['t'], 'a': it['a'], 'tiles': it['tiles'], 'distractors': b['distractors'], **({'syl': True} if it.get('syl') else {}),
                      'dsounds': {g: tile_sound(g, {'e': 'e_schwa', 'er': 'er_final', 'ez': 'ez_final'}.get(g, g)) for g in b['distractors']}})
    missions_out.append({
        'day': d, 'world': next(i + 1 for i, w in enumerate(V.WORLDS) if m in w), 'kind': m['kind'], 'title': re.sub(r'/([^/\s]{1,5})/', r'« \1 »', m['title']),
        'titleAudio': spoken(m['title'], 'PT:%03d' % d, 'title'), 'new': m['new'], 'model': model, 'oral': oral, 'oral2': oral2, 'blend': blend,
        'words': words, 'pseudo': pseudo, 'build': build, 'story': story, **({'pprompt': m['pprompt']} if m.get('pprompt') else {}),
        # review p10: authored « vrai mot ? » items (M30), the same on every seed (session.js f9Plan)
        **({'f9': [{'t': x, 'real': x not in m['pseudo']} for x in m['f9']]} if m.get('f9') else {}),
        'fw': [{'t': x['t'], 'a': say_sentence(x['t'], 'oral'), 'gap': re.sub(r'(?<![\w])' + re.escape(x['answer']) + r'(?![\w])', '___', x['t'], count=1),
                'answer': x['answer'], 'options': x['options']} for x in m.get('fw') or []],
        # review E1 (B13): an accent or the apostrophe explained where first read (content_w5_w7.NOTES)
        **({'note': {'show': NOTES[d][0], 't': NOTES[d][1], 'a': spoken(NOTES[d][1], 'PMN:%03d' % d, 'model')}} if d in NOTES else {}),
        # review E1 (C17): gap sentences for the revisions only (content_w1_w2.FW_REV)
        **({'fwRev': [{'t': t, 'a': say_sentence(t, 'oral'), 'gap': re.sub(r'(?<![\w])' + re.escape(ans) + r'(?![\w])', '___', t, count=1),
                       'answer': ans, 'options': [ans, *others]} for t, ans, others in FW_REV[d]]} if d in FW_REV else {}),
        'narr': narr, 'q': q, 'options': options,
        # hook: today's problem in one sentence (for the opening ritual; text only, no clip yet); qtype: literal,
        # inference or vocabulary (what the story question checks)
        'hook': m['hook'], 'qtype': m['qtype'], 'hookAudio': spoken(m['hook'], 'PK:%03d' % d, 'hook'),
        # review p2: in missions 1-30 the second line of the opening is the mission's own (stories_v2.py `frame`)
        'frame': spoken(m['frame'], 'PF:%03d' % d, 'hook') if m.get('frame') else PROMPTS['frame_new' if m['kind'] == 'NEW' else 'frame'],
        'vocab': vocab, 'home': re.sub(r'/([^/\s]{1,5})/', r'« \1 »', m['home']),
        # « Avec un grand » (owner, 6 Dec): five words a grown-up writes, read aloud by the child (content_grand.py,
        # validate.py). Text only: a parent's « Écouter » plays the word's own clip from the missions (app.js)
        'grand': grand_card(d)})

# ---- Fables (tools/parcours/fables/, one module per fable): the told layer of each fable for its ten missions, its
# album and the bedtime story; the only told layer (owner, 6 Dec 2026), put into the missions below (_bake). Keys: PFT
# title, PFK hook, PFF second line, PFN the episode's story (also the album's told text and the bedtime story), PFC the
# Lumi's coda, PFQ question, PO options, PFB bridge, PFA album lines (« PFA:intro » for fable 1, « PFA:02:intro »
# after), PFX the original (optional). A fable's new decoded line (`read`) is a sentence of its mission
# (stories_v2.apply, marked `fable`). Every fable must be written: the build stops when a mission has no episode.
import fables as FB
import fable_art as FA
_validated = {m['day']: m for m in V.MISSIONS}
_out_by_day = {mo['day']: mo for mo in missions_out}
def _fable_options(e):
    opts = [{'t': x, 'a': need('PO:' + h(x), x, 'option'), 'pic': None, 'ok': i == 0} for i, x in enumerate([e['a']] + e['foils'])]
    pics = [e['pics']['a'], *e['pics']['foils']]
    if all(pics) and len(set(pics)) == len(pics):
        for o, pc in zip(opts, pics):
            o['pic'] = pc
    return opts
def _new_sentence(s, variants):
    """A fable's new decoded line, built like a mission sentence (no picture key: it is read, then heard among voices)."""
    clean = s.replace('+', '')
    return {'t': clean, 'a': say_sentence(clean), 'tokens': [t.rstrip('+') for t in V.tokens(s)], 'hk': sentence_key(s),
            'pic': None, 'picWord': None, 'scene': None,
            'variants': [{'t': v, 'a': say_sentence(v, 'variant'), 'hk': sentence_key(v)} for v in variants]}
FABLES_OUT = []
for FM in FB.written():
    _eps = {}
    for d, e in FM.EPISODES.items():
        CUR_DAY = d
        ep = {'title': re.sub(r'/([^/\s]{1,5})/', r'« \1 »', e['title']), 'titleAudio': spoken(e['title'], 'PFT:%03d' % d, 'title'),
              'hook': e['hook'], 'hookAudio': spoken(e['hook'], 'PFK:%03d' % d, 'hook'), 'frame': spoken(e['frame'], 'PFF:%03d' % d, 'hook'),
              'tale': {'t': e['story'], 'a': need('PFN:%03d' % d, e['story'], 'narration')},
              'q': {'t': e['q'], 'a': need('PFQ:%03d' % d, e['q'], 'question')}, 'qtype': e['qtype'], 'options': _fable_options(e),
              # round 2 (design r2 P1-2): a question is all drawn or all emoji; `picStyle: 'emoji'` keeps its emoji
              **({'picStyle': 'emoji'} if e.get('pic_style') == 'emoji' else {})}
        coda = spoken(e['coda'], 'PFC:%03d' % d, 'narration') if e.get('coda') else None
        codas = coda if isinstance(coda, list) else [coda] if coda else []
        # round 2: an episode's own closing line (`ending`, M100), its own clip PFE:NNN, said after La Fontaine's moral
        ending = {'t': e['ending'], 'a': need('PFE:%03d' % d, e['ending'], 'narration')} if e.get('ending') else None
        ep['narr'] = {'t': FB.narration(FM, d), 'a': [ep['tale']['a'], *codas, *([ending['a']] if ending else [])]}
        if ending:
            ep['ending'] = ending
        # owner's request (4 Dec, F1; round 2): the fable's last mission ends on La Fontaine's own words, quoted exactly
        # (PFM:NN, one clip). `at: 'after'`: said AFTER the story question (not in `narr`: it gave answers away in M20
        # and M70); `at: 'narr'` (M100): inside the narration, between the tale and the closing line. Shape: C-NOTES.md
        if d == FM.FABLE['unlock'] and FB.moral_line(FM):
            ml, md = FB.moral_line(FM), FB.moral_data(FM)
            ep['moral'] = {'t': ml, 'a': need(FB.moral_key(FM), ml, 'album'), **md}
            if md['at'] == 'narr':
                tail = [ending['a']] if ending else []
                head = ep['narr']['a'][:len(ep['narr']['a']) - len(tail)]
                ep['narr'] = {'t': ' '.join([e['story'], *([e['coda']] if e.get('coda') else []), ml, *([e['ending']] if ending else [])]),
                              'a': [*head, ep['moral']['a'], *tail]}
        if e.get('bridge'):
            ep['bridge'] = {'t': e['bridge'], 'a': spoken(e['bridge'], 'PFB:%03d' % d, 'model')}
        if e.get('vocab'):   # Fables F1: the fable's word of the day (PFV / PFVQ / PFVW, like PV / PVQ / PVW)
            w, df, pic = e['vocab'][:3]
            full = df[1:] if df.startswith('=') else None
            vt = f"Le mot du jour : {w}. " + (full or f"{w[0].upper() + w[1:]}, c'est {df}.")
            riddle = e.get('riddle') or f"Le mot de la dernière fois veut dire : {full or df}. Touche son image !"
            ep['vocab'] = {'w': w, 'def': full or df, 'pic': pic, 'a': need('PFV:%03d' % d, vt, 'vocab'),
                           'ra': need('PFVQ:%03d' % d, 'Tu te souviens du mot de la dernière fois ? ' + riddle if e.get('riddle') else riddle, 'vocab'),
                           'wa': need('PFVW:%03d' % d, w, 'vocab')}
        if e.get('home'):
            ep['home'] = e['home']
        fresh = FB.new_read(FM, d, _validated)
        if fresh:
            from content_variants import VARIANTS as _VAR
            ep['more'] = [_new_sentence(s, (e.get('variants') or {}).get(s) or _VAR[s.replace('+', '')]) for s in fresh]
        _eps[d] = ep
    _later = {}
    for d, x in FM.LATER.items():
        CUR_DAY = d
        _later[d] = {'narr': {'t': x['narr'], 'a': spoken(x['narr'], 'PFN:%03d' % d, 'narration')}}
    CUR_DAY = FM.FABLE['unlock']
    _reads = {t.replace('+', '') for e in FM.EPISODES.values() for t in (e.get('read') or [])}
    def _caption(p):
        t = p['caption']
        if p.get('pseudo'):
            return {'t': t, 'a': need('PX:' + t.lower(), t, 'invented'), 'pseudo': True}
        if len(V.tokens(t)) > 1 or t in _reads:
            return {'t': t, 'a': say_sentence(t)}
        return {'t': t, 'a': word_key(t)}
    _al = FM.ALBUM
    FABLES_OUT.append({
        'id': FM.FABLE['id'], 'n': FM.FABLE['n'], 'title': FM.FABLE['title'], 'days': list(FM.FABLE['days']), 'unlock': FM.FABLE['unlock'],
        'habitat': FM.FABLE['habitat'], 'episodes': {str(d): ep for d, ep in _eps.items()}, 'later': {str(d): x for d, x in _later.items()},
        'album': {'intro': {'t': _al['intro'], 'a': need(FB.album_key(FM, 'intro'), _al['intro'], 'album')},
                  # Fables F1: `more` (a second line to read), `short` (the album's own telling, PFA:NN:pX), `hint` (a
                  # reading note heard before the first try: the « œu » note in album 10)
                  'pages': [{'art': p['art'], 'caption': _caption(p), 'episodes': p['episodes'], 'note': p['note'],
                             **({'more': [_caption({'caption': x}) for x in p['more']]} if p.get('more') else {}),
                             **({'short': {'t': p['short'], 'a': need(FB.album_key(FM, p['art']), p['short'], 'album')}} if p.get('short') else {}),
                             **({'hint': {'t': NOTES[p['hint']][1], 'a': spoken(NOTES[p['hint']][1], 'PMN:%03d' % p['hint'], 'model')}} if p.get('hint') else {}),
                             **({'epilogue': True} if p.get('epilogue') else {})}
                            for p in _al['pages']],
                  # owner's request (4 Dec, F1): La Fontaine's moral on the last page, before the open question
                  # round 2: with its verses, attribution and page title (C-NOTES.md); `epilogue` pages come after the question
                  **({'moral': {'t': FB.moral_line(FM), 'a': need(FB.moral_key(FM), FB.moral_line(FM), 'album'),
                                **{k: v for k, v in FB.moral_data(FM).items() if k != 'at'}}} if FB.moral_line(FM) else {}),
                  'question': {'t': _al['question'], 'a': need(FB.album_key(FM, 'question'), _al['question'], 'album')},
                  'end': {'t': _al['bedtime_end'], 'a': need(FB.album_key(FM, 'end'), _al['bedtime_end'], 'album')}},
        # Fables F1: the revisions of the fable's missions open and close on its page (fables.js fableRevision)
        'revision': {k: {'t': t, 'a': need(f"PFR:{FM.FABLE['n']:02d}:{k}", t, 'prompt')} for k, t in FB.revision_lines(FM).items()},
        # Fables F1: the fable's own pictures for sentences read anywhere in the path (Nina the cicada, not the owl)
        **({'scenes': {k: {'ok': v[0], 'foils': list(v[1])} for k, v in FM.SCENES.items()}} if getattr(FM, 'SCENES', None) else {}),
        'original': {'source': FM.ORIGINAL['source'], 'moral': FM.ORIGINAL['moral'], 't': FM.ORIGINAL['text'],
                     'a': need(FB.original_key(FM), FM.ORIGINAL['text'], 'album', optional=True)}})
# the ten chapters of the map (Fables mode): title, missions, habitat, and the album's pictures once drawn
# (fable_art: cover and pages over a painted background; `thumb` = the cover's thumbnail for the map, grey copy)
CHAPTERS_OUT = []
for ch in FB.chapters():
    art = FA.BY_N.get(ch['n'])
    have = getattr(art, 'ART', None) if art else None
    thumbs = FA.thumbs(ch['n']) if art else None
    CHAPTERS_OUT.append({**ch, 'art': have if have and ch['album'] else None,
                         'thumb': thumbs if thumbs and all(os.path.exists(os.path.join(ROOT, x)) for x in thumbs) else None})

# ---- Les Fables enchantées are the only told layer (owner, 6 Dec 2026: the Paillette stories are removed): each
# episode's told fields are put into its mission here, with the fable's own clips (PFT, PFK, PFN…), so the game reads
# them as they are (js/parcours/fables.js no longer swaps anything). The fields and their order are those of the swap
# the game made before (FIELDS); `fable` names the mission's fable; a fable's scene pictures (Nina the cicada) replace
# the scene of a sentence wherever it is read.
FIELDS = ['title', 'titleAudio', 'hook', 'hookAudio', 'frame', 'narr', 'q', 'options', 'qtype', 'home', 'story', 'vocab', 'moral', 'picStyle']
FABLE_ONLY = {'moral', 'picStyle'}
def _bake(mo, layer, fid):
    for k in FIELDS:
        if layer.get(k) is not None:
            mo[k] = layer[k]
        elif k in FABLE_ONLY:
            mo.pop(k, None)
    if layer.get('bridge') and mo.get('model') is not None:
        mo['model']['bridge'] = layer['bridge']
    mo['fable'] = fid
if len(FABLES_OUT) != len(CHAPTERS_OUT) or sorted(d for f in FABLES_OUT for d in map(int, f['episodes'])) != list(range(1, len(missions_out) + 1)):
    print('FABLES: every mission must tell its fable (ten written fables, one episode a mission)'); sys.exit(1)
for _f in FABLES_OUT:
    for _d, _ep in _f['episodes'].items():
        _bake(_out_by_day[int(_d)], _ep, _f['id'])
    for _d, _x in _f['later'].items():
        _bake(_out_by_day[int(_d)], _x, _f['id'])
_SCENES = {k: v for _f in FABLES_OUT for k, v in (_f.get('scenes') or {}).items()}
for mo in missions_out:
    for x in mo['story']:
        if x['t'] in _SCENES:
            x['scene'] = _SCENES[x['t']]

# review p4: in missions 1-30 a word read again on a later day gets two voices it never had (session.js freshPair):
# every listing of a word carries the first day it was read and all the voices it was read with in 1-30
_lists = {}
for mo in missions_out[:30]:
    for it in mo['words']:
        x = _lists.setdefault(it['t'].lower(), {'first': mo['day'], 'heard': set()})
        x['heard'] |= {f['t'].lower() for f in it.get('foils', [])}
for mo in missions_out[:30]:
    for it in mo['words']:
        x = _lists[it['t'].lower()]
        it['first'], it['heardWith'] = x['first'], sorted(x['heard'])

# the recorded clips, played tile by tile (blending, bulb help, dictation), say exactly the confirmed pronunciation
_tile_errors = []
for mo in missions_out:
    for it in mo['words'] + mo['pseudo'] + mo['build']:
        heard = ' '.join(p for t in it['tiles'] for p in clip_ph(t['s']))
        if heard != V.PRON.get(it['t']):
            _tile_errors.append(f"D{mo['day']:03d} « {it['t']} »: tiles play « {heard} », pron.json « {V.PRON.get(it['t'])} »")
if _tile_errors:
    print('TILE SOUNDS DO NOT MATCH THE PRONUNCIATION:', *_tile_errors[:20], sep='\n  ')
    sys.exit(1)

# grapheme cards for F1 (sound -> grapheme): every skill with a sound, keyed by the grapheme shown
GRAPHEMES = {}
for sk, day in SKILL_DAY.items():
    shown = {'e_schwa': 'e', 'e_silent': None, 'silent_final': None, 'ent_verb': None, 'CL1': None, 'CL2': None, 'CL3': None,
             'e_closed': None, 'double': None, 's_z': None, 'c_soft': None, 'g_soft': None, 'er_final': 'er', 'ez_final': 'ez',
             'm_nasal': None, 'c': 'c', 'qu': 'qu', 'ss': 'ss'}.get(sk, sk)
    if shown:
        # 'ph' = what the card says: graphemes that sound the same are never offered together in F1 (session.js)
        GRAPHEMES[shown] = {'g': shown, 'skill': sk, 'day': day, 's': tile_sound(shown, sk), 'ph': sound_key(tile_ph(shown, sk))}
        ph = tile_ph(shown, sk) or []
        if len(ph) == 1 and ph[0] in PH_CLIP and ph[0] not in 'aiyueE@2o' and '~' not in ph[0] and 'SY:' + shown + 'a' in MANIFEST:
            # the consonant inside a syllable (« pa »): a stop is never heard alone (F1, the model, the letter's button)
            GRAPHEMES[shown]['syl'] = 'SY:' + shown + 'a'
            GRAPHEMES[shown]['stop'] = shown in STOPS
            # review E1 (C17): from world 3 a stop is also heard with o, i, u (« bo », « di », « pu »: « ba » among da / pa
            # came back 26 times): the recorded syllables of the main game
            alt = {v: 'SY:' + shown + v for v in 'oiu' if 'SY:' + shown + v in MANIFEST}
            if alt and shown in STOPS:
                GRAPHEMES[shown]['sylAlt'] = alt

# « Entraînement » (owner, 4 Dec): the free practice lists; their clips join the voice plan and the captions
import training_build as _TB
TRAINING = _TB.build(need, item, EMOJI, MANIFEST, plan)
SWORLDS = V.STORIES_V2.WORLDS
if [SWORLDS[i + 1]['habitat'] for i in range(len(V.WORLDS))] != ['meadow', 'forest', 'jungle', 'ice', 'beach', 'peluches', 'fairy']:
    print('stories_v2.py WORLDS: the habitats must stay those of the painted worlds (js/meadow)'); sys.exit(1)
# only the clips the game can say stay in the voice plan and the captions (owner, 6 Dec: the Paillette stories' lines,
# built above for the missions before their fable was put in place, are dropped; nothing would ever say them)
def _plan_keys(x, into):
    if isinstance(x, str):
        if x in plan:
            into.add(x)
    elif isinstance(x, dict):
        for v in x.values():
            _plan_keys(v, into)
    elif isinstance(x, list):
        for v in x:
            _plan_keys(v, into)
    return into
_said = _plan_keys([missions_out, FABLES_OUT, CHAPTERS_OUT, PROMPTS, list(VOICE_OPTIONAL.items()), POSITIVE, GRAPHEMES, TRAINING], set())
for _k in [k for k in plan if k not in _said]:
    del plan[_k]
from fables.short_runtime import compile_short
short_stories = compile_short(plan)
out = {'shortStories': short_stories, 'version': '3.1.0', 'status': 'pending_specialist_review', 'skills': SKILL_DAY, 'functionWords': FUNCTION_WORDS,
       # each world: its short title, its full name, the landmark the Lumis light up and the story spine (stories_v2.py)
       'worlds': [{'n': i + 1, 'title': V.TITLES[i], 'missions': [x['day'] for x in w], 'habitat': SWORLDS[i + 1]['habitat'],
                   'name': SWORLDS[i + 1]['name'], 'landmark': SWORLDS[i + 1]['landmark'], 'spine': SWORLDS[i + 1]['spine']}
                  for i, w in enumerate(V.WORLDS)],
       'graphemes': GRAPHEMES, 'prompts': PROMPTS, 'voiceOptional': VOICE_OPTIONAL, 'positive': POSITIVE, 'missions': missions_out,
       # Fables: each written fable's told layer, album and original (js/parcours/fables.js swaps it in for the parents'
       # switch); the ten chapters of the map (js/parcours/map.js chapterModel), written or not
       'fables': FABLES_OUT, 'chapters': CHAPTERS_OUT,
       'heldout': json.load(open(os.path.join(HERE, 'heldout.json'), encoding='utf-8')),
       'captions': {**{k: p['text'] for k, p in plan.items()}, **{GLIDE_KEY + g: x['caption'] for g, x in GLIDES.items()}}}
# Round 2 (alpha r2 bug 5): no emoji of Unicode 14 or later anywhere in the built content (pictures, scenes, captions):
# iPads stuck on iOS 15.3 or older show them as empty boxes. A word without an old emoji gets a drawing (DRAWN_WORDS).
from fables.checks import too_new as _too_new
def _new_emoji(x, path, out):
    if isinstance(x, str):
        if not x.startswith('<svg') and any(ord(c) >= 0x1F000 or 0x2190 <= ord(c) <= 0x2BFF for c in x) and _too_new(re.sub(r'<svg.*?</svg>', '', x)):
            out.append(f'{path}: {x[:40]}')
    elif isinstance(x, dict):
        for k, v in x.items():
            _new_emoji(v, f'{path}.{k}', out)
    elif isinstance(x, list):
        for i, v in enumerate(x):
            _new_emoji(v, f'{path}[{i}]', out)
    return out
_bad_emoji = _new_emoji(out, 'content', [])
if _bad_emoji:
    print('EMOJI NEWER THAN UNICODE 13.1 (replace them, or add a drawing to stories_v2.DRAWN / DRAWN_WORDS):', *_bad_emoji[:20], sep='\n  ')
    sys.exit(1)
# --dry-run [DIR]: the same build, written elsewhere (fable writers work in parallel and never rewrite shared files)
DRY = '--dry-run' in sys.argv
_DRY_DIR = os.path.abspath((sys.argv[sys.argv.index('--dry-run') + 1:] + ['/tmp/parcours-dry'])[0]) if DRY else None
OUT_CONTENT = os.path.join(_DRY_DIR, 'parcours-v3.json') if DRY else os.path.join(ROOT, 'content', 'parcours', 'parcours-v3.json')
OUT_TOOLS = _DRY_DIR if DRY else HERE
os.makedirs(os.path.dirname(OUT_CONTENT), exist_ok=True)
json.dump(out, open(OUT_CONTENT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
_TB.write(TRAINING, os.path.dirname(OUT_CONTENT))
json.dump({'note': 'Clips to generate with tools/parcours/voice_build.py (Robin, ElevenLabs). Pending human listening.',
           'count': len(plan), 'characters': sum(len(p['text']) for p in plan.values()), 'clips': sorted(plan.values(), key=lambda p: p['key'])},
          open(os.path.join(OUT_TOOLS, 'voice-plan.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({'note': ('Held glides (written by build_runtime.py). glides.py assembles every one of them from the approved sounds; '
                    '`source` says which version the game plays: « assembled » (P:robin:glide:<spec>) or « tts » (the Robin '
                    'take RB:<spec>). Set `source` by ear (A/B), then rebuild: the choice is kept.'),
           'count': len(GLIDES), 'missing': sorted(GLIDE_KEY + g for g, x in GLIDES.items() if x['source'] == 'assembled' and GLIDE_KEY + g not in MANIFEST),
           'sources': {k: sum(1 for x in GLIDES.values() if x['source'] == k) for k in ('tts', 'assembled')},
           'glides': sorted(GLIDES.values(), key=lambda x: (x['days'][0], x['spec']))},
          open(os.path.join(OUT_TOOLS, 'glides-plan.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# a sheet for the parents to check every picture once (emoji can be ambiguous)
import html as _html
seen_pic = {}
for mo in missions_out:
    for w in mo['words'] + [{'t': x['picWord'], 'pic': x['pic']} for x in mo['story'] if x['pic']]:
        if w['pic'] and w['t'].lower() not in seen_pic:
            seen_pic[w['t'].lower()] = (w['pic'], mo['day'])
rows = ''.join(f'<tr><td>{d}</td><td class="e">{p}</td><td>{_html.escape(t)}</td><td><input type="checkbox" aria-label="à changer"></td></tr>'
               for t, (p, d) in sorted(seen_pic.items(), key=lambda x: (x[1][1], x[0])))
open(os.path.join(OUT_TOOLS, 'pictures.html'), 'w', encoding='utf-8').write(
    '<!doctype html><meta charset="utf-8"><title>Images du parcours à vérifier</title><style>body{font:16px system-ui;margin:20px}'
    'td{padding:4px 10px;border-bottom:1px solid #ddd}.e{font-size:34px}</style><h1>Images du parcours</h1>'
    '<p>Cochez les images qui ne font pas penser tout de suite au mot. Mission = première mission où l’image apparaît.</p>'
    '<table><tr><th>Mission</th><th>Image</th><th>Mot</th><th>À changer</th></tr>' + rows + '</table>')
print('pictures to check', len(seen_pic), '-> tools/parcours/pictures.html')
# nothing the voice will read may contain sound notation (« slash a slash ») or stretched letters (letter names)
bad = [(p['key'], p['text']) for p in plan.values() if p['kind'] != 'blend' and re.search(r'/[^/\s]{1,5}/|\b(\w)\1{2,}|[{}~]', p['text'])]
if bad:
    print('SPOKEN TEXT WITH SOUND NOTATION:', *bad[:10], sep='\n  ')
    sys.exit(1)
kinds = {}
for p in plan.values():
    kinds[p['kind']] = kinds.get(p['kind'], 0) + 1
print('runtime missions', len(missions_out), '| new clips', len(plan), kinds, '| characters', sum(len(p['text']) for p in plan.values()))
pics = [w for m in missions_out for w in m['words'] if w['pic']]
print('words with pictures', len(pics), 'of', sum(len(m['words']) for m in missions_out))
print('sentences with a picture key word', sum(1 for m in missions_out for x in m['story'] if x['pic']), 'of', sum(len(m['story']) for m in missions_out),
      '| missions from 15 with one', sum(1 for m in missions_out if m['day'] >= 15 and any(x['pic'] for x in m['story'])))
# review p6: the rules of missions 1-30 that only built sessions show (three real reading items from mission 4, nothing
# read the day before, no sentence again within three missions, voices one sound away): node session_check.mjs
import subprocess as _sp
_r = _sp.run(['node', os.path.join(HERE, 'session_check.mjs')], capture_output=True, text=True, env={**os.environ, 'PARCOURS_CONTENT': OUT_CONTENT})
print(_r.stdout.strip() or _r.stderr.strip())
if _r.returncode:
    sys.exit(1)
# the fables' clips (written fables): what to record, and in the dry run where to look
def _keys_in(x, into):
    if isinstance(x, str):
        if x in plan:
            into.add(x)
    elif isinstance(x, dict):
        for v in x.values():
            _keys_in(v, into)
    elif isinstance(x, list):
        for v in x:
            _keys_in(v, into)
    return into
_fk = sorted((plan[k] for k in _keys_in(FABLES_OUT, set()) - _keys_in(missions_out, set())), key=lambda p: (p['day'], p['key']))
print(f"fables: {len(FABLES_OUT)} written of {len(CHAPTERS_OUT)} ({', '.join(str(f['n']) for f in FABLES_OUT)}); "
      f"{len(_fk)} fable clips in the voice plan (voice_build.py skips those already recorded), {sum(len(p['text']) for p in _fk)} characters")
if DRY or '--fable-lines' in sys.argv:
    for p in _fk:
        print(f"  M{p['day']:<3} {p['key']:<18} {'Robin' if p['key'].startswith('R') else 'Guillaume'} {p['text']}")
if DRY:
    print(f'DRY RUN: nothing in the repository was written. Content: {OUT_CONTENT}; voice plan: {os.path.join(OUT_TOOLS, "voice-plan.json")}')
    print(f'  look at the missions: PARCOURS_CONTENT={OUT_CONTENT} node tools/parcours/dossier.mjs <first> <last>')
