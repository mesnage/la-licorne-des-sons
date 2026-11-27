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
    """Existing whole-word clip if any, else a new parcours word clip."""
    for k in ('W:' + w, 'w:' + w, 'W:' + w.lower(), 'w:' + w.lower(), 'SY:' + w.lower()):
        if k in MANIFEST:
            return k
    return need('PW:' + w.lower(), w, 'word')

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

def variants(sentence, day, bank):
    """Two spoken variants that differ by one word, built only from words decodable at this mission."""
    toks = V.tokens(sentence)
    out = []
    for i, t in enumerate(toks):
        tl = strip(t.rstrip('+')).lower()
        if tl in PRONOUNS or len(tl) < 2:
            continue
        cap = t[:1].isupper()
        same = [b for b in bank if b != tl and b[-1:] == tl[-1:] and (b[:1].isupper() if False else True)
                and abs(len(b) - len(tl)) <= 3 and b not in PRONOUNS]
        if cap:
            same = [b for b in NAMES if b.lower() != tl] or same
        for b in same[:6]:
            rep = b if cap else b
            v = re.sub(r'(?<![\w\'])' + re.escape(t.rstrip('+')) + r'(?![\w])', rep, sentence.replace('+', ''), count=1)
            if v != sentence.replace('+', '') and v not in out:
                out.append(v)
            if len(out) >= 2:
                return out
    return out

NAMES = ['Momo', 'Lulu', 'Lili', 'Fifi', 'Nono', 'Julie', 'Sami', 'Nina']

prompts = {
 'f1': "Écoute. Touche le bon son.", 'f2_son': "Écoute le mot. Est-ce qu'on entend ce son :",
 'f2_syll': "Écoute le mot. Combien de syllabes ? Tape dans tes mains.", 'f2_rime': "Est-ce que ces deux mots riment ?",
 'f2_paire': "Écoute bien. C'est pareil, ou pas pareil ?", 'f2_phrase': "Écoute la phrase. Combien de mots ?",
 'f2_fusion': "Écoute les sons, et trouve l'image.", 'f2_plus': "Un, ou plusieurs ? Touche la bonne image.",
 'f3': "Touche les sons un par un, puis écoute le mot.", 'f4': "Lis le mot dans ta tête, puis touche la bonne image.",
 'f5': "Lis le mot. Puis choisis la voix qui le dit.", 'f6': "Écoute le mot, et construis-le avec les pierres.",
 'f7': "Un mot de licorne ! Lis-le, puis choisis la voix qui le dit.", 'f8': "Lis la phrase. Puis choisis la voix qui dit la même chose.",
 'f9': "Vrai mot, ou mot de licorne ?", 'story': "Écoute l'histoire.", 'vocab': "Le mot du jour.",
 'testout': "Tu connais peut-être déjà ce son. Montre-moi !", 'warm': "On se réveille ! Écoute bien.",
 'oui': "Oui", 'non': "Non", 'pareil': "Pareil", 'different': "Pas pareil", 'vrai': "Un vrai mot", 'licorne': "Un mot de licorne",
 'un': "Un", 'plusieurs': "Plusieurs", 'again': "Écoute encore.", 'show': "Regarde, c'est celui-là.", 'good': "Oui !",
 'end': "Belle aventure ! Paillette a retrouvé un nouveau son.", 'sleep': "Paillette est fatiguée. On continue demain !",
 'chest': "Un coffre ! Qu'y a-t-il dedans ?", 'tiles_check': "Écoute ton mot.", 'listen_first': "Écoute d'abord.",
 'grown': "Avec un grand : lis ces mots à voix haute.", 'welcome': "Bonjour ! Je suis Paillette. Les mondes ont perdu leurs sons. Tu m'aides à les retrouver ?",
 'placement': "Paillette découvre ce que tu sais déjà.",
 'f8p': "Lis la phrase, puis touche la bonne image.", 'demo': "Regarde ! Je te montre. On touche la bonne porte.",
 'tomorrow': "Demain, Paillette cherche un nouveau son. Écoute :", 'review': "Demain, on révise tous les sons. Tu es prête ?",
 'stop_warm': "On se réveille !", 'stop_new': "Un nouveau son !", 'stop_read': "On lit !", 'stop_build': "On construit !",
 'stop_mystery': "Des mots de licorne !", 'stop_story': "L'histoire !",
 'help_hint': "Si c'est difficile, touche l'ampoule.", 'num1': "Un", 'num2': "Deux", 'num3': "Trois", 'num4': "Quatre", 'num5': "Cinq", 'num6': "Six",
}
PROMPTS = {k: need('PI:' + k, t, 'prompt') for k, t in prompts.items()}
POSITIVE = [k for k in ('n:Bravo !', 'n:Super !', 'n:Génial !', 'n:Oui, bravo !', 'n:Excellent !') if k in MANIFEST]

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
                a, b = x.split('-')
                entry = {'t': x, 'pair': [word_key(a), word_key(b)], 'same': False}
            its.append(entry)
        oral = {'kind': kind, 'target': target, 'sound': ('P:robin:' + TARGET_SOUND[target]) if target in TARGET_SOUND else None, 'items': its}
    narr = {'t': m['narr'].replace('[Paillette]', 'Paillette'), 'a': need('PN:%03d' % d, m['narr'].replace('[Paillette]', 'Paillette'), 'narration')}
    q = {'t': m['q'], 'a': need('PQ:%03d' % d, m['q'], 'question')}
    options = [{'t': x, 'a': need('PO:' + h(x), x, 'option'), 'pic': None, 'ok': i == 0} for i, x in enumerate([m['a']] + m['foils'])]
    vocab = None
    if m['vocab']:
        vt = f"Le mot du jour : {m['vocab'][0]}. {m['vocab'][0][0].upper() + m['vocab'][0][1:]}, c'est {m['vocab'][1]}."
        vocab = {'w': m['vocab'][0], 'def': m['vocab'][1], 'a': need('PV:%03d' % d, vt, 'vocab')}
    model = {'t': m['model'], 'a': need('PM:%03d' % d, m['model'], 'model')} if m['model'] else None
    build = []
    for b in m['build']:
        it = item(b['word'])
        build.append({'t': it['t'], 'a': it['a'], 'tiles': it['tiles'], 'distractors': b['distractors'],
                      'dsounds': {g: tile_sound(g, {'e': 'e_schwa', 'er': 'er_final', 'ez': 'ez_final'}.get(g, g)) for g in b['distractors']}})
    missions_out.append({
        'day': d, 'world': next(i + 1 for i, w in enumerate(V.WORLDS) if m in w), 'kind': m['kind'], 'title': m['title'],
        'titleAudio': need('PT:%03d' % d, m['title'], 'title'), 'new': m['new'], 'model': model, 'oral': oral,
        'words': words, 'pseudo': pseudo, 'build': build, 'story': story, 'narr': narr, 'q': q, 'options': options,
        'vocab': vocab, 'home': m['home']})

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
kinds = {}
for p in plan.values():
    kinds[p['kind']] = kinds.get(p['kind'], 0) + 1
print('runtime missions', len(missions_out), '| new clips', len(plan), kinds, '| characters', sum(len(p['text']) for p in plan.values()))
pics = [w for m in missions_out for w in m['words'] if w['pic']]
print('words with pictures', len(pics), 'of', sum(len(m['words']) for m in missions_out))
print('sentences with a picture key word', sum(1 for m in missions_out for x in m['story'] if x['pic']), 'of', sum(len(m['story']) for m in missions_out),
      '| missions from 15 with one', sum(1 for m in missions_out if m['day'] >= 15 and any(x['pic'] for x in m['story'])))
