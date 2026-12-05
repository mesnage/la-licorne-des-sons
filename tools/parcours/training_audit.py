#!/usr/bin/env python3
"""« La roue des trésors », round 2 (owner, 5 Dec: « the sounds are sometimes inaccurate, for example in the nasal
vowels »): what the child hears for every item of every list, next to the card that is right.

For each item: the clip chain (keys), the text of each clip, what the speech check heard in the recording
(tools/parcours/voice-check.json for the parcours' clips, audio/parcours-mots-guillaume/plan.json for Guillaume's
words), its similarity and its duration (ffprobe, when the MP3 is in this clone). Flags:

  TEXT    the clip's text does not say the card (a word clip that is another word, a letter line for another letter,
          « le son, an » for an « en » card…): a real mismatch, fixed in the lists;
  HEARD   the speech check heard something else (similarity < 0.8). Whisper on one isolated word is often wrong
          (« plume » → « Trun »): these need a human listen, not a change by themselves;
  MISSING no recording yet (the item waits: the voice guard leaves it out of the rounds).

    python3 tools/parcours/training_audit.py [--list nasales] [--flagged] [--json OUT]
"""
import argparse, json, os, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
J = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8')) if os.path.exists(os.path.join(ROOT, p)) else {}
ap = argparse.ArgumentParser()
ap.add_argument('--list', default=None)
ap.add_argument('--flagged', action='store_true', help='only the items with a flag')
ap.add_argument('--json', default=None)
args = ap.parse_args()

data = J('content/parcours/training.json')
check = J('tools/parcours/voice-check.json')
words = J('audio/parcours-mots-guillaume/plan.json')
main = J('audio/manifest.json')
recorded = J('audio/parcours/manifest.json')
texts = J('audio/parcours/texts.json')
plan = {c['key']: c['text'] for c in J('tools/parcours/voice-plan.json').get('clips', [])}
captions = J('content/parcours/parcours-v3.json').get('captions', {})
_dur = {}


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
    """What we know of one clip."""
    if k.startswith('P:robin:'):
        return {'key': k, 'text': '/' + k.split(':')[-1] + '/', 'file': main.get(k), 'heard': None, 'sim': None, 'owner_ok': True}
    c = check.get(k) or words.get(k) or {}
    text = captions.get(k) or plan.get(k) or c.get('text')
    f = main.get(k) or (recorded.get(k) if texts.get(k) == text else None)
    return {'key': k, 'text': text, 'file': f, 'heard': c.get('heard'), 'sim': c.get('similarity'), 'stale': k in recorded and texts.get(k) != text}


def flags_of(chain, expect):
    out = []
    for c in chain:
        if not c['file']:
            out.append(f"MISSING {c['key']}" + (' (text changed)' if c.get('stale') else ''))
        if c['sim'] is not None and c['sim'] < 0.8:
            out.append(f"HEARD {c['key']} « {c['heard']} »")
    for k, want in expect:
        got = next((c['text'] for c in chain if c['key'] == k), None)
        if (got or '').lower().strip() != want.lower():
            out.append(f'TEXT {k} says « {got} », the card needs « {want} »')
    return out


SAY = {'on': 'on', 'an': 'an', 'in': 'in'}
rows = []
for l in data['lists']:
    if args.list and l['id'] != args.list:
        continue
    entries = []
    for it in l['items']:
        if l['kind'] == 'word':
            keys = [data['mot'], it['a']]
            expect = [(it['a'], it['t'])]
            card = it['t']
        else:
            keys = [k for k in it['sound'] if isinstance(k, str)]
            card = it['label']
            expect = []
            if l['kind'] == 'syllable':
                expect = [(keys[0], f"Où est le son, {it['g']} ?")]
            else:
                expect = [(keys[-1], it['word'])]
                if l['kind'] == 'nasal':
                    s = SAY[it['fam']]
                    line = 'Cherche bien le son, un !' if it['g'] == 'un' else f'Cherche bien le son, {s} !' if it['g'] == s else f"Cherche bien le son, {s}, écrit, {', '.join(it['g'])} !"
                    expect.insert(0, (keys[0], line))
                elif it['g'] not in ('c', 'g', 'h'):
                    expect.insert(0, (keys[0], f"Trouve la lettre, {it['g'].upper() if l['id'] == 'consonnes' else it['g']} !"))
        chain = [clip(k) for k in keys]
        entries.append({'item': it.get('id') or it['t'], 'card': card, 'chain': chain, 'flags': flags_of(chain, expect)})
    if l.get('words'):
        for w in l['words']:
            chain = [clip(data['mot']), clip(w['a'])]
            entries.append({'item': 'mot:' + w['t'], 'card': w['t'], 'chain': chain, 'flags': flags_of(chain, [(w['a'], w['t'])])})
        for f, k in l.get('hear', {}).items():
            chain = [clip(k)]
            entries.append({'item': 'entends:' + f, 'card': f'(pictures, one with the sound {f})', 'chain': chain, 'flags': flags_of(chain, [(k, f'Où entends-tu le son, {f} ?')])})
    rows.append((l['id'], entries))

total = {'items': 0, 'TEXT': 0, 'HEARD': 0, 'MISSING': 0}
for lid, entries in rows:
    print(f'\n== {lid} ({len(entries)} items)')
    for e in entries:
        total['items'] += 1
        for f in e['flags']:
            total[f.split()[0]] += 1
        if args.flagged and not e['flags']:
            continue
        said = ' + '.join(f"«{c['text']}»" + (f" ({duration(c['file'])} s)" if c['file'] else '') for c in e['chain'])
        print(f"  {e['item']:22} card « {e['card']} »  hears {said}")
        for f in e['flags']:
            print(f'      ! {f}')
print('\nTOTAL', json.dumps(total))
if args.json:
    json.dump({lid: entries for lid, entries in rows}, open(args.json, 'w'), ensure_ascii=False, indent=1)
