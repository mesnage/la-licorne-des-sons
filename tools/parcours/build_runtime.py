"""Build the runtime content of the parcours (tiles, sounds, pictures, audio keys) and the voice plan.

    python3 tools/parcours/build_runtime.py            # writes content/parcours/parcours-v3.json + tools/parcours/voice-plan.json

Inputs: validated sources (validate.py), audio/manifest.json (clips reused when they exist), emoji.json.
Every spoken line gets a key. A key that already exists in audio/manifest.json is reused; the others are listed
in voice-plan.json for tools/parcours/voice_build.py (ElevenLabs, Robin) and stay silent in the game until generated.
"""
import json, os, re, sys, hashlib, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('PARCOURS_ROOT') or os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import validate as V  # runs the validation; exits on errors below
from segment import segment, available_day, strip, FUNCTION_WORDS, SKILL_DAY

if V.errors:
    print('Validation errors: fix them first'); sys.exit(1)

MANIFEST = json.load(open(os.path.join(ROOT, 'audio', 'manifest.json'), encoding='utf-8'))
EMOJI = json.load(open(os.path.join(HERE, 'emoji.json'), encoding='utf-8'))

# grapheme skill -> phoneme clip recorded for the old game (P:robin:*); None = new clip needed
PHON = {'a': 'a', 'i': 'i', 'l': 'l', 'r': 'r', 'o': 'o', 'm': 'm', 'u': 'u', 'é': 'e', 's': 's', 'f': 'f', 'n': 'n',
        'e_schwa': 'schwa', 'ch': 'ch', 'ou': 'ou', 'v': 'v', 'p': 'p', 't': 't', 'on': 'on', 'j': 'j', 'd': 'd',
        'an': 'an', 'c': 'k', 'in': 'in', 'b': 'b', 'g': 'g', 'qu': 'k', 'è': 'e-open', 'ê': 'e-open',
        'e_closed': 'e-open', 'au': 'o', 'eau': 'o', 'ai': 'e-open', 'ei': 'e-open', 's_z': 'z', 'ss': 's',
        'c_soft': 's', 'ç': 's', 'g_soft': 'j', 'eu': 'eu', 'er_final': 'e', 'ez_final': 'e', 'un': 'un',
        'gn': 'gn', 'ill': 'yod', 'ph': 'f', 'en': 'an', 'ain': 'in', 'ein': 'in', 'm_nasal': None, 'double': None,
        'oi': None, 'oin': None, 'ien': None}
PHON_TEXT = {'oi': 'oua', 'oin': 'ouin', 'ien': 'iin'}  # new phoneme clips (spoken as in the model scripts)
SILENT = {'e_silent', 'silent_final', 'ent_verb'}
TARGET_SOUND = {'a': 'a', 'i': 'i', 'r': 'r', 'o': 'o', 'm': 'm', 'u': 'u', 'é': 'e', 's': 's', 'f': 'f', 'n': 'n',
                'ch': 'ch', 'ou': 'ou', 'v': 'v', 'p': 'p', 't': 't', 'on': 'on', 'j': 'j', 'd': 'd', 'an': 'an',
                'k': 'k', 'b': 'b', 'g': 'g', 'in': 'in', 'gn': 'gn', 'l': 'l'}

plan = {}  # key -> {text, kind, day}: day = first mission that needs the clip (0 = shared prompts)
CUR_DAY = 0

def need(key, text, kind):
    if key in MANIFEST:
        return key
    plan.setdefault(key, {'key': key, 'text': text, 'kind': kind, 'day': CUR_DAY})
    return key

def h(text):
    return hashlib.sha1(text.encode()).hexdigest()[:10]

def word_key(w):
    """Existing clip of the word ALONE if any, else a new parcours word clip.
    Never `W:` keys: those are the old word game's whole prompts (« Trouve le mot, orange ! »)."""
    for k in ('w:' + w, 'w:' + w.lower(), 'SY:' + w.lower()):
        if k in MANIFEST:
            return k
    return need('PW:' + w.lower(), w, 'word')

# sound notation in spoken texts -> recorded phoneme clip. TTS reads « /a/ » as « slash a slash » and « llll » as
# letter names, so models, titles and narrations are cut around every sound and the real phoneme clip is inserted.
SOUND_CLIP = {'a': 'a', 'i': 'i', 'o': 'o', 'u': 'u', 'ou': 'ou', 'é': 'e', 'è': 'e-open', 'e': 'schwa', 'eu': 'eu', 'on': 'on',
              'an': 'an', 'en': 'an', 'in': 'in', 'un': 'un', 'oi': None, 'l': 'l', 'r': 'r', 'm': 'm', 'n': 'n', 's': 's', 'z': 'z',
              'f': 'f', 'v': 'v', 'ch': 'ch', 'j': 'j', 'p': 'p', 't': 't', 'k': 'k', 'b': 'b', 'd': 'd', 'g': 'g', 'gn': 'gn'}
SOUND_RE = re.compile(r"/(ou|on|an|en|in|un|eu|oi|ch|gn|[a-zéè])/|\b(ch)h{2,}\b|\b(o)u{2,}\b|\b([a-zéè])\4{2,}\b")

def spoken(text, key, kind):
    """Clip keys for a spoken text: plain parts become new clips (key, key-b, key-c…), sounds become phoneme clips."""
    parts, last, n = [], 0, 0
    for mt in SOUND_RE.finditer(text):
        snd = mt.group(1) or (mt.group(2) and 'ch') or (mt.group(3) and 'ou') or mt.group(4)
        clip = SOUND_CLIP.get(snd)
        if not clip or 'P:robin:' + clip not in MANIFEST:
            continue
        chunk = text[last:mt.start()].strip(' ,')
        if last:  # a part that starts right after a sound must not start with « . » (read « point »)
            chunk = chunk.lstrip('.;:!?… ')
        if re.search(r'\w', chunk):
            parts.append(need(key + ('' if n == 0 else chr(97 + n)), chunk, kind)); n += 1
        parts.append('P:robin:' + clip)
        last = mt.end()
    tail = text[last:].strip(' ,')
    if last:
        tail = tail.lstrip('.;:!?… ')
    if re.search(r'\w', tail):
        parts.append(need(key + ('' if n == 0 else chr(97 + n)), tail, kind))
    return parts if len(parts) != 1 else parts[0]

def tile_sound(g, sk):
    if sk in SILENT:
        return None
    if sk == 'm_nasal':
        sk = {'am': 'an', 'em': 'an', 'om': 'on', 'im': 'in'}[g]
    if sk == 'double':
        sk = {'ll': 'l', 'mm': 'm', 'nn': 'n', 'tt': 't', 'pp': 'p', 'rr': 'r', 'ff': 'f'}[g]
    if sk in PHON_TEXT:
        return need('PP:' + sk, PHON_TEXT[sk], 'phoneme')
    p = PHON.get(sk)
    if p is None:
        return None
    return 'P:robin:' + p

def item(w, pseudo=False):
    raw = w.rstrip('+')
    seg = [(g, sk) for g, sk in segment(w) if g]
    tiles = [{'g': g, 'k': sk, 's': tile_sound(g, sk)} for g, sk in seg]
    e = EMOJI.get(raw.lower())
    return {'t': raw, 'tiles': tiles, 'a': need('PX:' + raw.lower(), raw, 'invented') if pseudo else word_key(raw),
            'pic': e, 'skills': sorted({sk for _, sk in seg} | ({'FW:' + raw.lower()} if raw.lower() in FUNCTION_WORDS else set())),
            'pseudo': pseudo}

def say_sentence(text, kind='sentence'):
    return need('PS3:' + h(text), text, kind)

PRONOUNS = {'il', 'elle', 'je', 'me', 'ne', 'se', 'le', 'la', 'les', 'un', 'une', 'des', 'et', 'est', 'a', 'à', 'sur', 'pour',
            'dans', 'avec', "c'est", 'de', 'du', 'au', 'mon', 'son', 'ton', 'sont', 'ont', 'va', 'par', 'sous', 'très', 'qui', 'que'}

try:
    from wordfreq import zipf_frequency as _zipf
except ImportError:                       # without wordfreq, invented variants are only checked against the bank
    _zipf = lambda w, lang: 0.0
CONSONANT_G = ['l', 'r', 'm', 's', 'f', 'n', 'ch', 'v', 'p', 't', 'j', 'd', 'b']
RUDE = {'cul', 'con', 'caca', 'pipi', 'pute', 'merde', 'bite', 'zizi', 'nul', 'pet', 'pue'}

def gseq(w):
    return [g for g, sk in segment(w) if g]

def gdist(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        prev, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            prev, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prev + (x != y))
    return d[-1]

def variants(sentence, day, bank):
    """Two spoken variants of a child-read sentence that differ from it by ONE grapheme in ONE word: the child must
    read the whole word to choose (« Le chou est mou » / « Le chou est fou » / « Le chou est rou »). Grammar is kept
    (articles never change), names are only swapped when nothing else can change, never two identical names."""
    clean = sentence.replace('+', '')
    toks = [t.rstrip('+') for t in V.tokens(sentence)]
    content = [t for t in toks if t[:1].islower() and strip(t).lower() not in PRONOUNS | set(FUNCTION_WORDS) and len(gseq(strip(t).lower())) >= 2]
    learned = [c for c in CONSONANT_G if SKILL_DAY.get(c, 99) <= day]
    out = []
    for t in reversed(content):           # the last content word first: usually the noun or the adjective
        tl = strip(t).lower(); g = gseq(tl); here = {strip(x).lower() for x in toks}
        real = sorted(b for b in bank if b not in here and b not in PRONOUNS and len(b) >= 3 and len(gseq(b)) == len(g) and gdist(gseq(b), g) == 1)
        cands = [b for b in real if b not in RUDE][:2]
        vowel = lambda x: x is not None and x not in CONSONANT_G and x not in ('c', 'g', 'qu', 'gn', 'ph', 'k', 'z', 'x', 'h', 'w')
        for i, x in enumerate(g):
            if len(cands) >= 2:
                break
            # only a consonant that starts a syllable (vowel after it, no consonant before it): « ranl », « gmand » are unreadable
            if x not in CONSONANT_G or not vowel(g[i + 1] if i + 1 < len(g) else None) or (i > 0 and not vowel(g[i - 1])):
                continue
            rot = sum(map(ord, tl + str(i))) % max(1, len(learned))
            for c in learned[rot:] + learned[:rot]:
                w2 = ''.join(g[:i] + [c] + g[i + 1:])
                if c == x or w2 in here or w2 in RUDE or w2 in cands or (w2 not in bank and _zipf(w2, 'fr') > 1.5 and False):
                    continue
                cands.append(w2)
                break
        for c in cands:
            v = re.sub(r'(?<![\w\'])' + re.escape(t) + r'(?![\w])', c, clean, count=1)
            if v != clean and v not in out:
                out.append(v)
            if len(out) >= 2:
                return out
    names = [t for t in toks if t in NAMES]
    for n in names:
        for b in NAMES:
            v = re.sub(r'(?<![\w])' + n + r'(?![\w])', b, clean, count=1)
            if b != n and b not in toks and v not in out:
                out.append(v)
            if len(out) >= 2:
                return out
    return out

NAMES = ['Momo', 'Lulu', 'Lili', 'Fifi', 'Nono', 'Julie', 'Sami', 'Nina']

prompts = {
 # one clear sentence per exercise, said in full the first time it appears in a mission (the ear button repeats it)
 'f1': "Écoute bien ce son. Où est-il écrit ? Touche-le !",
 'f2_debut': "Est-ce que ce mot commence par le son…", 'f2_fin': "Est-ce que ce mot finit par le son…",
 'yn_help': "Pouce levé, c'est oui. Pouce baissé, c'est non.",
 'f2_syll': "Écoute le mot, et tape chaque morceau dans tes mains. Combien de fois as-tu tapé ?",
 'f2_rime': "Est-ce que ces deux mots finissent pareil, comme dans une chanson ?",
 'f2_paire': "Écoute bien ces deux mots. Ils sont pareils, ou pas pareils ?",
 'f2_phrase': "Écoute la phrase. Combien de mots entends-tu ?",
 'f2_fusion': "Écoute ces sons, colle-les ensemble, et trouve l'image.",
 'f2_plus': "Écoute bien. Il y en a un seul, ou plusieurs ?",
 'f3': "Touche chaque son, un par un. Puis écoute le mot.",
 'f4': "Lis le mot. Puis touche l'image qui va avec.",
 'f5': "Lis le mot. Puis écoute les trois boutons, et touche celui qui dit ce mot.",
 'f6': "Écoute le mot. Construis-le avec les pierres, dans l'ordre.",
 'f7': "Un mot de licorne ! Il n'existe pas, mais on peut le lire. Lis-le, puis touche le bouton qui le dit.",
 'f8': "Lis la phrase. Puis écoute les trois boutons, et touche celui qui lit cette phrase.",
 'f8p': "Lis la phrase. Puis touche l'image qui va avec.",
 'f9': "Ce mot existe-t-il vraiment ? Si c'est un vrai mot, touche le livre. Si c'est un mot inventé, touche la licorne.",
 'story': "Écoute bien l'histoire.", 'vocab': "Le mot du jour.",
 'testout': "Tu connais peut-être déjà ce son. Montre-moi !", 'warm': "On se réveille ! Écoute bien.",
 'oui': "Oui", 'non': "Non", 'pareil': "Pareil", 'different': "Pas pareil", 'vrai': "Un vrai mot", 'licorne': "Un mot de licorne",
 'un': "Un seul", 'plusieurs': "Plusieurs", 'again': "Essaie encore. Écoute bien.", 'show': "Regarde, c'est celui-là.", 'good': "Oui !",
 'end': "Bravo ! La mission est finie. Paillette est très fière de toi.", 'sleep': "Paillette est fatiguée. On continue demain !",
 'chest': "Un coffre ! Qu'y a-t-il dedans ?", 'tiles_check': "Écoute ton mot.", 'listen_first': "Écoute d'abord.",
 'grown': "Avec un grand : lis ces mots à voix haute.", 'welcome': "Bonjour ! Je suis Paillette. Les mondes ont perdu leurs sons. Tu m'aides à les retrouver ?",
 'f8p_legacy': None,
 'demo': "Regarde ! Je te montre. On touche la bonne porte.",
 'tomorrow': "Demain, Paillette cherche un nouveau son. Écoute :", 'review': "Demain, on révise tous les sons. Tu es prête ?",
 'stop_warm': "On se réveille !", 'stop_new': "Un nouveau son !", 'stop_read': "On lit !", 'stop_build': "On construit !",
 'stop_mystery': "Des mots de licorne !", 'stop_story': "L'histoire !",
 'help_hint': "Si c'est difficile, touche l'ampoule.", 'num1': "Un", 'num2': "Deux", 'num3': "Trois", 'num4': "Quatre", 'num5': "Cinq", 'num6': "Six",
 'workshop': "Un atelier pour réviser. Dix petits jeux, et c'est fini !",
 'vocab_recall': "Tu te souviens du mot du jour ? Touche l'image du mot…",
 # praise in the same voice as the instructions
 'praise1': "Bravo !", 'praise2': "Super !", 'praise3': "Oui, c'est ça !", 'praise4': "Bien lu !", 'praise5': "Génial !", 'praise6': "Très bien !",
}
prompts = {k: v for k, v in prompts.items() if v}
PROMPTS = {k: need('PI:' + k, t, 'prompt') for k, t in prompts.items()}
POSITIVE = [PROMPTS['praise%d' % i] for i in range(1, 7)]  # same voice as the instructions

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
    story = []
    for s in m['story']:
        clean = s.replace('+', '')
        toks = [t.rstrip('+') for t in V.tokens(s)]
        # key word for "read the sentence, touch the picture": the last decodable token that has a picture
        key = next((t for t in reversed(toks) if strip(t).lower() in bank and EMOJI.get(strip(t).lower())), None)
        story.append({'t': clean, 'a': say_sentence(clean), 'tokens': toks,
                      'pic': EMOJI.get(strip(key).lower()) if key else None, 'picWord': strip(key).lower() if key else None,
                      'variants': [{'t': v, 'a': say_sentence(v, 'variant')} for v in variants(s, d, sorted(bank))]})
    o = m['oral']
    oral = None
    if o and o[0] != 'raconter':
        kind, target, items = o
        its = []
        for x in items:
            plain = x.replace('-', '')
            entry = {'t': x, 'a': word_key(plain) if ' ' not in plain and '.' not in plain else say_sentence(plain, 'oral'), 'pic': EMOJI.get(plain.lower())}
            if kind == 'syllabes':
                entry['n'] = x.count('-') + 1
            if kind == 'fusion':
                entry['parts'] = [tile_sound(g, sk) for g, sk in segment(plain) if g and tile_sound(g, sk)]
            if kind == 'phrase':
                entry['n'] = len(V.tokens(x))
            if kind == 'paires':
                same = '=' in x
                a, b = x.split('=' if same else '-')
                entry = {'t': x, 'pair': [word_key(a), word_key(b)], 'same': same}
            its.append(entry)
        # the card shown for the sound: the mission's own spelling when it makes that sound (« c » for /k/ in mission 45, « qu » in 58)
        display = {'k': 'qu' if m['new'] == 'qu' else 'c'}.get(target, target)
        oral = {'kind': kind, 'target': target, 'display': display, 'sound': ('P:robin:' + TARGET_SOUND[target]) if target in TARGET_SOUND else None, 'items': its}
    narr_t = re.sub(r'\[([^\]]+)\]', r'\1', m['narr'])
    narr = {'t': narr_t, 'a': spoken(narr_t, 'PN:%03d' % d, 'narration')}
    q = {'t': m['q'], 'a': need('PQ:%03d' % d, m['q'], 'question')}
    options = [{'t': x, 'a': need('PO:' + h(x), x, 'option'), 'pic': None, 'ok': i == 0} for i, x in enumerate([m['a']] + m['foils'])]
    # story answers get a picture (« un lama » 🦙) only when every option has one: a picture on the answer alone would give it away
    pics = [EMOJI.get(re.sub(r"^(un |une |le |la |les |des |l’|l')", '', o['t'].lower()).strip(' .!?')) for o in options]
    if all(pics) and len(set(pics)) == len(pics):
        for o, pc in zip(options, pics):
            o['pic'] = pc
    vocab = None
    if m['vocab']:
        vt = f"Le mot du jour : {m['vocab'][0]}. {m['vocab'][0][0].upper() + m['vocab'][0][1:]}, c'est {m['vocab'][1]}."
        vocab = {'w': m['vocab'][0], 'def': m['vocab'][1], 'pic': m['vocab'][2] if len(m['vocab']) > 2 else None, 'a': need('PV:%03d' % d, vt, 'vocab'),
                 'wa': need('PVW:%03d' % d, m['vocab'][0], 'vocab')}  # the word alone, for tomorrow's recall
    model = {'t': m['model'], 'a': spoken(m['model'], 'PM:%03d' % d, 'model')} if m['model'] else None
    build = []
    for b in m['build']:
        it = item(b['word'])
        build.append({'t': it['t'], 'a': it['a'], 'tiles': it['tiles'], 'distractors': b['distractors'],
                      'dsounds': {g: tile_sound(g, {'e': 'e_schwa', 'er': 'er_final', 'ez': 'ez_final'}.get(g, g)) for g in b['distractors']}})
    missions_out.append({
        'day': d, 'world': next(i + 1 for i, w in enumerate(V.WORLDS) if m in w), 'kind': m['kind'], 'title': re.sub(r'/([^/\s]{1,5})/', r'« \1 »', m['title']),
        'titleAudio': spoken(m['title'], 'PT:%03d' % d, 'title'), 'new': m['new'], 'model': model, 'oral': oral,
        'words': words, 'pseudo': pseudo, 'build': build, 'story': story, 'narr': narr, 'q': q, 'options': options,
        'vocab': vocab, 'home': re.sub(r'/([^/\s]{1,5})/', r'« \1 »', m['home'])})

# grapheme cards for F1 (sound -> grapheme): every skill with a sound, keyed by the grapheme shown
GRAPHEMES = {}
for sk, day in SKILL_DAY.items():
    shown = {'e_schwa': 'e', 'e_silent': None, 'silent_final': None, 'ent_verb': None, 'CL1': None, 'CL2': None, 'CL3': None,
             'e_closed': None, 'double': None, 's_z': None, 'c_soft': None, 'g_soft': None, 'er_final': 'er', 'ez_final': 'ez',
             'm_nasal': None, 'c': 'c', 'qu': 'qu', 'ss': 'ss'}.get(sk, sk)
    if shown:
        GRAPHEMES[shown] = {'g': shown, 'skill': sk, 'day': day, 's': tile_sound(shown, sk)}
# graphemes that sound the same are never offered together in F1
SOUND_GROUP = {}
for g, v in GRAPHEMES.items():
    SOUND_GROUP.setdefault(v['s'], []).append(g)

out = {'version': '3.1.0', 'status': 'pending_specialist_review', 'skills': SKILL_DAY, 'functionWords': FUNCTION_WORDS,
       'worlds': [{'n': i + 1, 'title': V.TITLES[i], 'missions': [x['day'] for x in w],
                   'habitat': ['meadow', 'forest', 'jungle', 'ice', 'beach', 'peluches', 'fairy'][i]} for i, w in enumerate(V.WORLDS)],
       'graphemes': GRAPHEMES, 'prompts': PROMPTS, 'positive': POSITIVE, 'missions': missions_out,
       'heldout': json.load(open(os.path.join(HERE, 'heldout.json'), encoding='utf-8')),
       'captions': {k: p['text'] for k, p in plan.items()}}
os.makedirs(os.path.join(ROOT, 'content', 'parcours'), exist_ok=True)
json.dump(out, open(os.path.join(ROOT, 'content', 'parcours', 'parcours-v3.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump({'note': 'Clips to generate with tools/parcours/voice_build.py (Robin, ElevenLabs). Pending human listening.',
           'count': len(plan), 'characters': sum(len(p['text']) for p in plan.values()), 'clips': sorted(plan.values(), key=lambda p: p['key'])},
          open(os.path.join(HERE, 'voice-plan.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# a sheet for the parents to check every picture once (emoji can be ambiguous)
import html as _html
seen_pic = {}
for mo in missions_out:
    for w in mo['words'] + [{'t': x['picWord'], 'pic': x['pic']} for x in mo['story'] if x['pic']]:
        if w['pic'] and w['t'].lower() not in seen_pic:
            seen_pic[w['t'].lower()] = (w['pic'], mo['day'])
rows = ''.join(f'<tr><td>{d}</td><td class="e">{p}</td><td>{_html.escape(t)}</td><td><input type="checkbox" aria-label="à changer"></td></tr>'
               for t, (p, d) in sorted(seen_pic.items(), key=lambda x: (x[1][1], x[0])))
open(os.path.join(HERE, 'pictures.html'), 'w', encoding='utf-8').write(
    '<!doctype html><meta charset="utf-8"><title>Images du parcours à vérifier</title><style>body{font:16px system-ui;margin:20px}'
    'td{padding:4px 10px;border-bottom:1px solid #ddd}.e{font-size:34px}</style><h1>Images du parcours</h1>'
    '<p>Cochez les images qui ne font pas penser tout de suite au mot. Mission = première mission où l’image apparaît.</p>'
    '<table><tr><th>Mission</th><th>Image</th><th>Mot</th><th>À changer</th></tr>' + rows + '</table>')
print('pictures to check', len(seen_pic), '-> tools/parcours/pictures.html')
# nothing the voice will read may contain sound notation (« slash a slash ») or stretched letters (letter names)
bad = [(p['key'], p['text']) for p in plan.values() if re.search(r'/[^/\s]{1,5}/|\b(\w)\1{2,}', p['text'])]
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
