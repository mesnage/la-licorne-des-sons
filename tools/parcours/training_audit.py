#!/usr/bin/env python3
"""« La roue des trésors », round 3 (owner, 6 Dec: « some entire words when we are looking only for sounds; some sounds
are not well pronounced, like the nasal vowel an pronounced "ane" … go in depth »): the full correctness report.

For every item of every list:
  - the card that is right and the doors met beside it (200 simulated rounds, tools/parcours/training_sim.mjs);
  - the clip chain heard today (and the preferred chain once its new clips are recorded), each clip's text, what the
    Mac's speech check heard (tools/parcours/voice-check.json, audio/parcours-mots-guillaume/plan.json), its duration;
  - the ACOUSTIC verdict of the isolated sound (tools/parcours/sound_check.py): the sound is cut out of its sentence
    and compared with the owner's approved phonemes and with the word-final vowels of Guillaume's own words; an extra
    [n] after a vowel (« ane ») is measured; the owner's approved phoneme files themselves are « approved »;
  - the example word: does it contain the target sound (segment.py phonemes, the grapheme making that sound), was it
    heard right (speech check + acoustic share of the target vowel);
  - the mission from which she can read it.

Flags (one line each in the report):
  WORD-DOOR  a whole word on a door of a sound list (Voyelles, Consonnes, Syllabes, Voyelles nasales);
  TEXT       a line does not say the card (« le son, an » for an « en » card without spelling it…);
  SOUND      the isolated sound heard is not the target (BAD: speech check and acoustics agree; DOUBT: one of them);
  EXTRA-N    a vowel followed by a nasal murmur ≥ 60 ms (« ane » for « an »);
  EXAMPLE    the example word does not contain the target sound with that spelling, or was heard as another word;
  NAME       a consonant said by its name where its example begins with another sound, or a vowel said by a name;
  DOOR       a distractor that sounds like the target (an/en, in/ain/ein/un, o/au/eau, é/er/ez, c/k/qu, s/ç, g/j…), or
             a distractor whose letter / sound is inside the example word;
  WAITS      the item's clips are not all recorded: it is left out of the rounds until they are.

    python3 tools/parcours/training_audit.py [--md OUT.md] [--json OUT.json] [--rounds 200] [--no-acoustic]

The acoustic verdicts are kept in tools/parcours/training-sounds.json (read by training.test.mjs, which runs without
the MP3s); they are recomputed whenever the recordings are in the clone.
"""
import argparse, json, os, re, subprocess, sys, unicodedata
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import training_lists as T
from segment import segment, tile_ph
import oral_check

J = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8')) if os.path.exists(os.path.join(ROOT, p)) else {}
SOUNDS_JSON = 'tools/parcours/training-sounds.json'
VERSION = 3   # bump when sound_check.py's verdict changes (the cached verdicts are recomputed)

ap = argparse.ArgumentParser()
ap.add_argument('--md', default=None)
ap.add_argument('--json', default=None)
ap.add_argument('--rounds', type=int, default=200)
ap.add_argument('--no-acoustic', action='store_true')
args = ap.parse_args()

data = J('content/parcours/training.json')
check = J('tools/parcours/voice-check.json')
wplan = J('audio/parcours-mots-guillaume/plan.json')
main = J('audio/manifest.json')
recorded = J('audio/parcours/manifest.json')
texts = J('audio/parcours/texts.json')
plan = {c['key']: c['text'] for c in J('tools/parcours/voice-plan.json').get('clips', [])}
captions = J('content/parcours/parcours-v3.json').get('captions', {})
cache = J(SOUNDS_JSON)
sim = json.loads(subprocess.run(['node', os.path.join(HERE, 'training_sim.mjs'), str(args.rounds)], capture_output=True, text=True, check=True).stdout)
APPROVED = {k for k, f in main.items() if str(f).startswith('phonemes-guillaume/')}
SOUND_LISTS = ('voyelles', 'consonnes', 'syllabes', 'nasales')
_dur = {}


def file_of(k):
    text = captions.get(k) or plan.get(k)
    return main.get(k) or (recorded.get(k) if (k not in texts or texts.get(k) == text) else None)


def duration(f):
    if not f:
        return None
    p = os.path.join(ROOT, 'audio', f)
    if p not in _dur:
        try:
            out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True, timeout=10).stdout.strip()
            _dur[p] = round(float(out), 2) if out else None
        except Exception:
            _dur[p] = None
    return _dur[p]


def clip(k):
    if k in APPROVED:
        return {'key': k, 'text': '/' + k.split(':')[-1] + '/ (approved phoneme)', 'file': main[k], 'heard': None, 'sim': None, 'approved': True}
    c = check.get(k) or wplan.get(k) or {}
    text = captions.get(k) or plan.get(k) or c.get('text')
    return {'key': k, 'text': text, 'file': file_of(k), 'heard': c.get('heard'), 'sim': c.get('similarity'), 'stale': k in recorded and k in texts and texts.get(k) != text}


def norm(s):
    s = unicodedata.normalize('NFD', str(s or '').lower())
    return re.sub(r'[^a-z0-9 ]', '', ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn')).strip()


# ---------- acoustic verdicts ----------
S = None
if not args.no_acoustic:
    try:
        import sound_check as S
    except Exception as e:      # numpy / scipy / ffmpeg missing: keep the cached verdicts
        print('acoustic check unavailable:', e)
VOWEL_EXPECT = {'a': 'a', 'e': 'e', 'i': 'i', 'o': 'o', 'u': 'u', 'é': 'é', 'è': 'è'}
NAME_VOWEL = {'b': ('é', 'end'), 'd': ('é', 'end'), 'p': ('é', 'end'), 't': ('é', 'end'), 'v': ('é', 'end'),
              'f': ('è', 'start'), 'l': ('è', 'start'), 'm': ('è', 'start'), 'n': ('è', 'start'), 'r': ('è', 'start'),
              's': ('è', 'start'), 'z': ('è', 'start'), 'j': ('i', 'end'), 'k': ('a', 'end'), 'q': ('u', 'end'), 'h': ('a', 'start')}


def level(acoustic_ok, asr_ok):
    """OK when the acoustics and the speech check agree it is the sound, BAD when both say another, else DOUBT."""
    if acoustic_ok is None:
        return 'OK' if asr_ok is not False else 'DOUBT'
    if acoustic_ok and asr_ok is not False:
        return 'OK'
    if not acoustic_ok and asr_ok is False:
        return 'BAD'
    return 'DOUBT'


def asr_ok_line(k, token):
    c = check.get(k) or {}
    if not c.get('heard'):
        return None
    heard = norm(c['heard'])
    parts = [p.strip() for p in re.split(r'[,!?.…]+', c.get('text', '')) if p.strip()]
    want = norm(parts[1] if len(parts) > 1 else token)
    # the target heard as its own token (« Où est le son "bu" »), letters spelled (« A-I-N »), or a homophone the
    # speech check writes instead (« beau » for bo, « 1 » for in)
    HOMO = {'bo': {'beau'}, 'do': {'deau', 'dos', 'do'}, 'fo': {'faux'}, 'cho': {'chaud'}, 'mo': {'mot'}, 'po': {'pot'},
            'lo': {'laud', 'lot'}, 'ba': {'bas'}, 'pa': {'pas'}, 'la': {'la'}, 'sa': {'ca', 'sa'}, 'ca': {'ca'}, 'cha': {'chat'},
            'bi': {'b'}, 'li': {'lit'}, 'di': {'dit'}, 'fi': {'fille'}, 'vi': {'vie'}, 'mi': {'mi'}, 'si': {'aussi', 'si'},
            'cu': {'q'}, 'in': {'1', 'in', 'hein'}, 'un': {'1', 'un'}, 'e': {'e'}, 'chu': {'chui'}}
    toks = set(heard.split())
    if want in toks or toks & HOMO.get(want, set()):
        return True
    return (c.get('similarity') or 0) >= 0.97 and want in heard


def acoustic(k, text, index, expect, part):
    """The cached or recomputed verdict of the sound at part `index` of clip k."""
    f = file_of(k)
    ent = cache.get(k)
    if S and f and os.path.exists(os.path.join(ROOT, 'audio', f)) and not (ent and ent.get('file') == f and ent.get('expect') == expect and ent.get('v') == VERSION):
        r = S.verdict(os.path.join(ROOT, 'audio', f), text, index, expect, part)
        ent = {'file': f, 'text': text, 'expect': expect, 'v': VERSION}
        if 'error' in r:
            ent.update({'error': r['error'], 'ok': None})
        else:
            ent.update({'ok': bool(r['ok']), 'heard_as': r['heard_as'], 'bank': {str(a): b for a, b in list(r['bank'].items())[:3]},
                        'approved_votes': r['votes'], 'approved_share': r.get('share'), 'extra_n_ms': r['tail_n_ms'], 'ms': r['ms'], 'at': r['at']})
        cache[k] = ent
    return ent


def judge_line(k, expect, part='all', index=1, token=None, extra_n=True):
    """Verdict of the isolated sound inside a recorded line."""
    c = clip(k)
    if c.get('approved'):
        return {'level': 'APPROVED'}
    if not c['file']:
        return {'level': 'NOT RECORDED'}
    a = acoustic(k, c['text'], index, expect, part) or {}
    asr = asr_ok_line(k, token or expect)
    ok = a.get('ok')
    if ok is not None:
        # the vowel by either acoustic evidence; the murmur counts only where an [n] cannot belong (not « èm », « ni »)
        ok = (a.get('heard_as') == {'e': 'eu'}.get(expect, expect) or (a.get('approved_share') or 0) >= 0.5) and (not extra_n or (a.get('extra_n_ms') or 0) < 60)
    lv = level(ok, asr)
    extra = extra_n and (a.get('extra_n_ms') or 0) >= 60
    if extra:
        lv = 'BAD'
    return {'level': lv, 'acoustic': a, 'asr': asr, 'extra_n': extra}


# example words: heard right? contains the sound?
WORD_ASR_OK = 0.8
HOMOPHONE = {'dé': {'d', 'des'}, 'dent': {'dans', 'dan'}, 'hibou': {'ybou', 'ibou'}}


def grapheme_sounds(w):
    try:
        return [(g, tile_ph(g, s)) for g, s in segment(w)]
    except Exception:
        return []


def example_word(k, w, g, fam):
    """Problems of an example word for card g (sound fam)."""
    out = []
    want = {'on': 'O~', 'an': 'A~', 'in': 'E~'}.get(fam, fam)
    gs = grapheme_sounds(w)
    if g == 'h':
        if not w.startswith('h'):
            out.append(f'« {w} » does not start with h')
        return out, None
    if g in ('c', 'g', 'q', 'k') or (len(g) == 1 and g not in 'aeiouéè'):
        heard = oral_check.phonemes(w) or []
        if not heard or heard[0] != want:
            out.append(f'« {w} » does not start with the sound /{want}/ (starts with {heard[:1]})')
        if g == 'q' and not w.startswith('qu'):
            out.append(f'« {w} »: q without u')
    else:
        hit = [(gg, ph) for gg, ph in gs if norm(gg) == norm(g) or (g in ('a',) and gg == 'â')]
        if not hit:
            out.append(f'« {w} » has no « {g} » spelling')
        elif not any(ph and want in ph for gg, ph in hit):
            out.append(f'in « {w} » the « {g} » says {[ph for _, ph in hit]}, not /{want}/')
    c = clip(k)
    asr = c['sim'] if c['sim'] is not None else None
    # the speech check wrote a homophone (« D » for dé, « Dans » for dent, « Ybou » for the silent h of hibou)
    if asr is not None and norm(c['heard']) in HOMOPHONE.get(w, ()):
        asr = 1.0
    ent = None
    if S and c['file'] and os.path.exists(os.path.join(ROOT, 'audio', c['file'])) and g not in ('e',) and (g in S.CLASS_OF):
        ent = cache.get('word:' + k)
        if not (ent and ent.get('file') == c['file'] and ent.get('want') == S.CLASS_OF.get(g, g) and ent.get('v') == VERSION):
            x = S.decode(os.path.join(ROOT, 'audio', c['file']))
            mf, e, _ = S.features(x, 20)
            runs = S.voiced_runs(e)
            a, b = runs[0][0], runs[-1][1]
            loud = [t for t in range(a, b) if e[t] > e[a:b].max() - 15]
            v = S.bank_vote(mf[loud], exclude=[w])
            r = S.analyse(x, a, b)
            want_c = S.CLASS_OF.get(g, g)
            ends_nasal_vowel = (grapheme_sounds(w) or [('', None)])[-1][1] in (['A~'], ['O~'], ['E~']) or (len(gs) > 1 and gs[-1][1] == [] and gs[-2][1] in (['A~'], ['O~'], ['E~']))
            ent = {'file': c['file'], 'v': VERSION, 'want': want_c, 'share': v.get(want_c, 0.0), 'top': {str(a2): b2 for a2, b2 in list(v.items())[:3]},
                   'extra_n_ms': r['tail_n_ms'] if ends_nasal_vowel else 0}
            cache['word:' + k] = ent
    elif cache.get('word:' + k):
        ent = cache['word:' + k]
    if ent is not None or asr is not None:
        ac_ok = None if ent is None else (ent['share'] >= 0.2 and ent.get('extra_n_ms', 0) < 60)
        lv = level(ac_ok, None if asr is None else asr >= WORD_ASR_OK)
        if lv != 'OK':
            why = []
            if asr is not None and asr < WORD_ASR_OK:
                why.append(f'speech check « {c["heard"]} » ({asr})')
            if ent and ent['share'] < 0.2:
                why.append(f'acoustics: /{ent["want"]}/ in {int(ent["share"] * 100)} % of its frames, nearer {list(ent["top"])[:2]}')
            if ent and ent.get('extra_n_ms', 0) >= 60:
                why.append(f'a nasal murmur of {ent["extra_n_ms"]} ms after its last vowel')
            out.append(f'{lv}: « {w} » heard: ' + '; '.join(why))
    return out, ent


# confusable sounds (the doors): phoneme families that must never meet the target's
CONFUSE = [{'A~'}, {'E~'}, {'o'}, {'e'}, {'k'}, {'s'}, {'g'}, {'Z'}]


def sound_of(l, item):
    if l['kind'] == 'syllable':
        return item['fam']
    return {'on': 'O~', 'an': 'A~', 'in': 'E~'}.get(item['fam'], item['fam'])


# ---------- the report ----------
rows, counts = [], Counter()
problems = Counter()
for l in data['lists']:
    lsim = sim['lists'][l['id']]
    by_label = {it['label']: it for it in l['items'] if 'label' in it}
    entries = []
    for it in l['items']:
        iid = it.get('id') or it['t']
        s = lsim['items'][iid]
        flags = []
        chain_now = s['chain']
        pref = s['preferred']
        if chain_now is None:
            flags.append('WAITS: new clips to record: ' + ', '.join(k for k in pref if isinstance(k, str) and not clip(k)['file']))
        keys_now = [k for k in (chain_now or pref) if isinstance(k, str)]
        chain = [clip(k) for k in keys_now]
        verdict = None
        if l['kind'] == 'word':
            card = it['t']
            if not (clip(it['a'])['text'] or '').lower().strip() == it['t'].lower():
                flags.append(f"TEXT: {it['a']} says « {clip(it['a'])['text']} »")
        else:
            card = it['label']
            g = it['g']
            # the sound line(s) of the chain played today and of the preferred chain
            for which, ks in (('today', keys_now), ('preferred', [k for k in pref if isinstance(k, str)])):
                if which == 'preferred' and ks == keys_now:
                    continue
                head = [k for k in ks if k not in ('PE:i:comme',) and not k.startswith(('w:', 'RW:', 'SY:', 'PW:'))]
                for k in head:
                    c = clip(k)
                    if k in APPROVED:
                        continue
                    text = c['text'] or ''
                    if k.startswith('PE:L:'):
                        if l['id'] == 'voyelles':
                            want = f'Trouve la lettre, {g} !'
                            v = judge_line(k, VOWEL_EXPECT[g], 'all', token=g)
                        else:
                            want = f'Trouve la lettre, {g.upper()} !' + (' Elle ne chante pas.' if k.endswith('h-muet') else '')
                            ve, part = NAME_VOWEL.get(g, (None, 'all'))
                            # èm, èn end in their own nasal: no « extra [n] » check on a letter name
                            v = judge_line(k, ve, part, token=g, extra_n=False) if ve else {'level': 'OK'}
                        if text != want:
                            flags.append(f'TEXT: {k} says « {text} », the card needs « {want} »')
                    elif k.startswith(('PE:S:', 'PE:S2:')):
                        want = T.SYL_SAY.get(g) if k.startswith('PE:S2:') else f'Où est le son, {g} ?'
                        if text != want:
                            flags.append(f'TEXT: {k} says « {text} », the card needs « {want} »')
                        # ma, ni…: the onset is a nasal itself, the murmur check would only measure it
                        v = judge_line(k, g[-1] if g[-1] in 'aiou' else g, 'end', token=g, extra_n=it['c'] not in ('m', 'n'))
                        # the acoustic bank knows the vowel; the consonant is the speech check's
                        if k.startswith('PE:S:') and g in T.SYL_SAY and v['level'] == 'OK':
                            v['level'] = 'DOUBT'
                    elif k.startswith('PE:N:ecrit-'):
                        want = 'écrit, ' + ', '.join(g) + ' !'
                        if text != want:
                            flags.append(f'TEXT: {k} says « {text} », the card needs « {want} »')
                        continue
                    elif k.startswith('PE:N:'):
                        s_ = {'on': 'on', 'an': 'an', 'in': 'in'}[it['fam']]
                        want = 'Cherche bien le son, un !' if g == 'un' else f'Cherche bien le son, {s_} !' if g == s_ else f"Cherche bien le son, {s_}, écrit, {', '.join(g)} !"
                        if text != want:
                            flags.append(f'TEXT: {k} says « {text} », the card needs « {want} »')
                        v = judge_line(k, g if g in ('on', 'an', 'in', 'un') else s_, 'all', token=s_ if g != 'un' else 'un')
                    elif k in ('PI:f1', 'PE:i:cherche', 'PE:i:lettre') or k.startswith('PE:L:h'):
                        continue
                    else:
                        continue
                    if which == 'today':
                        verdict = v
                    if v['level'] in ('BAD', 'DOUBT'):
                        a = v.get('acoustic') or {}
                        flags.append(f"SOUND {v['level']} ({which}): {k} « {text} »: acoustics heard /{a.get('heard_as')}/ "
                                     f"(bank {a.get('bank')}, approved votes {a.get('approved_votes')}), speech check « {(check.get(k) or {}).get('heard')} »")
                    if v.get('extra_n'):
                        flags.append(f"EXTRA-N ({which}): {k}: {v['acoustic'].get('extra_n_ms')} ms of nasal murmur after the vowel (« {g}ne »)")
            # consonants said by their name, vowels by their sound
            if l['id'] == 'consonnes' and g not in T.SOUND_SAID and g != 'h' and not any(k.startswith('PE:L:' + g) for k in keys_now):
                flags.append('NAME: the consonant is not said by its name')
            if l['id'] == 'voyelles' and not (any(k == 'PE:L:' + g for k in keys_now) or any(k in APPROVED for k in keys_now)):
                flags.append('NAME: the vowel is not said as its sound')
            # example word
            if it.get('word'):
                probs, _ = example_word(it['sound'][-1], it['word'], g, it['fam'])
                if l['kind'] == 'nasal':
                    probs = [p for p in probs if 'has no' not in p and 'says' not in p]
                    sk = {s2 for _, s2 in segment(it['word'])}
                    if g not in sk:
                        probs.append(f"« {it['word']} » has no « {g} » spelling")
                flags += ['EXAMPLE: ' + p for p in probs]
            # the doors met beside it
            mine = sound_of(l, it)
            for lab, n in s['doors'].items():
                other = by_label.get(lab)
                if not other:
                    flags.append(f'WORD-DOOR: « {lab} » is not a sound of the list')
                    continue
                if sound_of(l, other) == mine:
                    flags.append(f'DOOR: « {lab} » sounds like the target')
                nfc = lambda x: unicodedata.normalize('NFC', x).lower()
                if it.get('word') and (nfc(other['g']) in nfc(it['word']) or sound_of(l, other) in it.get('wph', '').split()):
                    flags.append(f"DOOR: « {lab} » is inside the example « {it['word']} »")
        if l['id'] in SOUND_LISTS and l['kind'] == 'word':
            flags.append('WORD-DOOR: a word list among the sound lists')
        for f in flags:
            problems[f.split(':')[0].split(' (')[0]] += 1
        entries.append({'item': iid, 'card': card, 'doors': dict(sorted(s['doors'].items(), key=lambda kv: -kv[1])), 'target_times': s['target'],
                        'day': it.get('day'), 'chain': chain, 'preferred': [k for k in pref if isinstance(k, str)] if pref != chain_now else None,
                        'verdict': verdict, 'flags': flags})
        counts['items'] += 1
    rows.append((l, entries))
# the takes that are no longer played (round 3): their verdicts stay on record, with the reason they were replaced
RETIRED = {'PE:N:an': ('an', 'all', 'an'), 'PE:N:on': ('on', 'all', 'on'), 'PE:N:en': ('an', 'all', 'an'), 'PE:N:ein': ('in', 'all', 'in'),
           'PE:N:ou-an': ('an', 'all', 'an'), 'PE:N:ou-on': ('on', 'all', 'on'), 'PE:N:ou-in': ('in', 'all', 'in'),
           'PE:S:to': ('o', 'end', 'to'), 'PE:S:no': ('o', 'end', 'no'), 'PE:S:gu': ('u', 'end', 'gu'), 'PE:S:chi': ('i', 'end', 'chi'),
           'PE:L:e': ('e', 'all', 'e')}
WHY = {'PE:N:an': '« ane »: the vowel is nearer [a]/[ɛ̃] and ends in 160 ms of [n] (the owner\'s report)',
       'PE:N:on': 'half its frames [o], not [ɔ̃]', 'PE:N:en': 'its « an » nearer [ɛ̃] (heard « un »)', 'PE:N:ein': 'its « in » nearer [i]',
       'PE:N:ou-an': '« ane » again (60 ms of [n], vowel nearer [ɛ̃]); and the picture question is gone',
       'PE:N:ou-on': 'heard right, but « Où entends-tu » (pictures with words) is gone from the sound lists',
       'PE:N:ou-in': 'heard right, but « Où entends-tu » (pictures with words) is gone from the sound lists',
       'PE:S:to': 'heard « deux », vowel nearer [ø]', 'PE:S:no': 'heard « non », vowel nearer [ɔ̃]',
       'PE:S:gu': 'heard « songue » (no pause), vowel nearer [ø]', 'PE:S:chi': 'heard « ti » (the consonant)',
       'PE:L:e': 'its vowel nearer [o]/[u] than [ə]: the approved schwa is played instead'}
retired = {}
for k, (expect, part, token) in RETIRED.items():
    c = clip(k)
    text = texts.get(k) or c['text']
    if not text:
        continue
    f = recorded.get(k)
    ent = cache.get(k)
    if S and f and os.path.exists(os.path.join(ROOT, 'audio', f)) and not (ent and ent.get('v') == VERSION and ent.get('file') == f):
        r = S.verdict(os.path.join(ROOT, 'audio', f), text, 1, expect, part)
        ent = {'file': f, 'text': text, 'expect': expect, 'v': VERSION, 'retired': True, 'ok': bool(r.get('ok')), 'heard_as': r.get('heard_as'),
               'bank': {str(a): b for a, b in list(r.get('bank', {}).items())[:3]}, 'approved_votes': r.get('votes'), 'approved_share': r.get('share'),
               'extra_n_ms': r.get('tail_n_ms'), 'ms': r.get('ms'), 'at': r.get('at')}
        cache[k] = ent
    if ent:
        retired[k] = ent
if S:
    json.dump(dict(sorted(cache.items())), open(os.path.join(ROOT, SOUNDS_JSON), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# ---------- print / write ----------
lines = []
P = lines.append
P('# « La roue des trésors » — correctness audit, round 3\n')
P(f"Generated by `python3 tools/parcours/training_audit.py` ({sim['rounds']} simulated rounds per list and level). "
  'Acoustic verdicts: `tools/parcours/sound_check.py` (numpy/scipy; the sound cut out of its sentence, compared with the owner\'s '
  'approved phonemes and with the word-final vowels of Guillaume\'s own words). Speech check: the Mac\'s faster-whisper results '
  '(`voice-check.json`, `parcours-mots-guillaume/plan.json`).\n')
P(f"**{counts['items']} items checked.** Flags still open: " + (', '.join(f'{k} {v}' for k, v in sorted(problems.items())) or 'none') + '\n')
P('## Takes no longer played (round 3)\n')
P('| clip | text | sound expected | acoustics heard | context bank | approved-phoneme votes | extra [n] | speech check | why it is no longer played |')
P('|---|---|---|---|---|---|---|---|---|')
for k, e in retired.items():
    P(f"| `{k}` | {e['text']} | /{e['expect']}/ | /{e.get('heard_as')}/ | {e.get('bank')} | {e.get('approved_votes')} | {e.get('extra_n_ms')} ms | « {(check.get(k) or {}).get('heard')} » | {WHY.get(k, '')} |")
P('')
P('## Variety (simulated rounds)\n')
P('| list | level | rounds | back-to-back | most times one target | most times one item (example) | different targets a round | word doors | families % |')
P('|---|---|---|---|---|---|---|---|---|')
for l, _ in rows:
    for lv, v in sim['lists'][l['id']]['variety'].items():
        P(f"| {l['id']} | {lv} | {v['rounds']} | {v['backToBack']} | {v['mostTimesOneTarget']} | {v['mostTimesOneItem']} | {v['distinctPerRound']} | {v['wordDoors']} | {v.get('families', '')} |")
for l, entries in rows:
    P(f"\n## {l['title']} (`{l['id']}`, {len(entries)} items)\n")
    for e in entries:
        said = ' + '.join(f"«{c['text']}»" + (f" ({duration(c['file'])} s)" if c['file'] else ' (not recorded)')
                          + (f" [heard « {c['heard']} » {c['sim']}]" if c.get('heard') and c['key'] not in ('PE:i:comme', 'PE:i:mot') else '') for c in e['chain'])
        v = e['verdict'] or {}
        a = v.get('acoustic') or {}
        verdict = (f" — sound: **{v['level']}**" + (f" (acoustics /{a.get('heard_as')}/, approved-phoneme share {a.get('approved_share')}, extra [n] {a.get('extra_n_ms')} ms, {a.get('ms')} ms)" if a else '')) if v else ''
        doors = ', '.join(f'{k}×{n}' for k, n in list(e['doors'].items())[:8])
        P(f"- **{e['item']}** — card « {e['card']} » — from mission {e['day']} — target {e['target_times']}× — doors: {doors or '–'}")
        P(f"  - hears: {said}{verdict}")
        if e['preferred']:
            P(f"  - once recorded: {' + '.join(e['preferred'])}")
        for f in e['flags']:
            P(f'  - ⚠ {f}')
report = '\n'.join(lines) + '\n'
if args.md:
    open(args.md, 'w', encoding='utf-8').write(report)
if args.json:
    json.dump({l['id']: entries for l, entries in rows}, open(args.json, 'w'), ensure_ascii=False, indent=1, default=str)
print(f"items {counts['items']}; flags: {dict(problems)}")
for l, entries in rows:
    for e in entries:
        for f in e['flags']:
            print(f"  {l['id']:9} {e['item']:16} {f}")
