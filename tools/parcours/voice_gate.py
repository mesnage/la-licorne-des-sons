#!/usr/bin/env python3
"""Voice gate of the 100-mission path: which missions the child can start today, what remains to record, and whether
the game's own guard is safe.

A clip is usable when its recording exists and was made from the current text (audio/parcours/texts.json = the text
each clip was generated from; content captions = the text the game says now). Reworded lines are out of date: the
game treats them as missing. A mission needs the shared prompts, its own clips and the clips a session borrows from
earlier missions (same rule as js/parcours/voicecheck.js). Missions from the first one with a missing or out-of-date
clip are locked for the child (adults can play them in test mode with captions). Optional lines (content.voiceOptional:
the « pas de son » line, interface and variety lines) never lock a mission.

    python3 tools/parcours/voice_gate.py            # report: locked missions and the recording queue (characters)
    python3 tools/parcours/voice_gate.py --json     # the same as JSON (tests)

Exit code 1 only when the guard itself is unsafe: the game's guard (voicecheck.js, run with node) disagrees with this
report, a profile starts with test mode on, or a clip the game would play has no file.
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(os.environ.get('PARCOURS_ROOT') or Path(__file__).resolve().parents[2])
KEY_RE = re.compile(r'^([PR][A-Z0-9]*|W|w|n|u|SY):')


def load(path, default=None):
    p = ROOT / path
    if not p.exists():
        return default
    return json.loads(p.read_text(encoding='utf-8'))


content = load('content/parcours/parcours-v3.json')
plan = load('tools/parcours/voice-plan.json', {'clips': []})
main = load('audio/manifest.json', {})
parcours = load('audio/parcours/manifest.json', {})
texts = load('audio/parcours/texts.json')
captions = content.get('captions', {})
# optional lines never lock a mission (the same list as the game: content.voiceOptional, built by build_runtime.py;
# clip key -> the required clip said instead until it is recorded, or None)
OPTIONAL = content.get('voiceOptional') or {}


def keys_in(value, into):
    if isinstance(value, str):
        if KEY_RE.match(value):
            into.add(value)
    elif isinstance(value, list):
        for v in value:
            keys_in(v, into)
    elif isinstance(value, dict):
        for v in value.values():
            keys_in(v, into)
    return into


def shared():
    return {k for k in content['prompts'].values() if k not in OPTIONAL}


def needs(day):
    keys = set(shared())
    keys_in(content['missions'][day - 1], keys)
    for x in content['missions'][:day - 1]:
        for w in x.get('words', []) + x.get('pseudo', []):
            keys_in(w.get('a'), keys)
            for t in w.get('tiles', []) + w.get('sylTiles', []):
                keys_in(t.get('s'), keys)
            for f in w.get('foils', []):
                keys_in(f.get('a'), keys)
        for b in x.get('build', []):   # review p5: a training dictates earlier words (mémé, built in mission 14 only)
            keys_in(b.get('a'), keys)
            for t in b.get('tiles', []):
                keys_in(t.get('s'), keys)
        keys_in(x.get('vocab'), keys)
        keys_in(x.get('oral'), keys)  # earlier listening games come back in the wake-up of worlds 1-2
        if x['day'] > 14:   # from world 3 an earlier sentence with a picture is read again
            keys_in([s for s in x.get('story', []) if s.get('pic') or s.get('scene')], keys)
    for g in content['graphemes'].values():
        if g.get('s') and g['day'] <= day:
            keys_in([g['s'], g.get('syl'), g.get('sylAlt')], keys)   # one clip, or several for a two-sound grapheme (oin = w + in); review E1: bo, di, pu
    m = content['missions'][day - 1]
    if m['kind'] == 'BOOK':   # review E1 (B10): a book first rereads the previous book (« Je relis »)
        books = [x for x in content['missions'][:day - 1] if x['kind'] == 'BOOK']
        if books:
            keys_in(books[-1].get('story', []), keys)
    return keys - set(OPTIONAL)


usable, stale = dict(main), set()
for key, f in parcours.items():
    if key in usable:
        continue
    if texts is not None and key in captions and texts.get(key) == captions[key]:
        usable[key] = f
    else:
        stale.add(key)

per_day, first_locked = {}, None
for m in content['missions']:
    d = m['day']
    need = needs(d)
    miss = sorted(k for k in need if k not in usable)
    per_day[d] = {'missing': [k for k in miss if k not in stale], 'stale': [k for k in miss if k in stale]}
    if miss and first_locked is None:
        first_locked = d

# the recording queue: every planned line without a usable recording, in mission order (what voice_build.py sends)
queue_new = [c for c in plan['clips'] if c['key'] not in parcours and c['key'] not in main]
queue_stale = [c for c in plan['clips'] if c['key'] in stale]
chars = lambda cs: sum(len(c['text']) for c in cs)
upto = lambda cs, hi: [c for c in cs if c.get('day', 0) <= hi]

queue_optional = [c for c in queue_new + queue_stale if c['key'] in OPTIONAL]

# Fables pilot (3 Dec): the fable's told layer never locks a mission. Until every clip of it is usable the game keeps
# Paillette's stories for its missions (js/parcours/fables.js applyStories); its album and bedtime story wait too.
fable_report = []
for fb in content.get('fables', []):
    layer, album = set(), set()
    for ep in fb.get('episodes', {}).values():
        # I2: the same fields as fables.js fableKeys (a fable's own read lines, its word of the day)
        keys_in([ep.get('titleAudio'), ep.get('hookAudio'), ep.get('frame'), ep.get('narr'), ep.get('q'), ep.get('options'), ep.get('bridge'),
                 ep.get('story'), ep.get('more'), ep.get('vocab')], layer)
    keys_in(fb.get('revision'), layer)
    for x in fb.get('later', {}).values():
        keys_in(x.get('narr'), layer)
    al = fb['album']
    # a page's told text is its episodes' tales (the build does not repeat it in the album)
    told = lambda pg: pg.get('told') or [fb['episodes'][str(d)]['tale'] for d in pg['episodes']]
    # I2: as fables.js albumKeys: the page's other lines, short telling and reading note, and La Fontaine's moral
    keys_in([al['intro'], [[pg['caption'], pg.get('more'), pg.get('short'), pg.get('hint'), told(pg)] for pg in al['pages']], al.get('moral'), al['question'], al['end']], album)
    miss_l, miss_a = sorted(k for k in layer if k not in usable), sorted(k for k in album - layer if k not in usable)
    orig = fb.get('original', {}).get('a')
    fable_report.append({'id': fb['id'], 'title': fb['title'], 'days': fb['days'], 'layerMissing': len(miss_l),
                         'layerChars': sum(len(captions.get(k, '')) for k in miss_l), 'albumMissing': len(miss_a),
                         'albumChars': sum(len(captions.get(k, '')) for k in miss_a),
                         'original': orig in usable, 'originalChars': 0 if orig in usable else len(captions.get(orig, ''))})

# ---- is the guard itself safe?
unsafe = []
# only shared prompts may be optional: a word, sentence, option or narration without its voice would reach the child
prompt_keys = set(content['prompts'].values())
for k, f in OPTIONAL.items():
    if k not in prompt_keys:
        unsafe.append(f'{k} is optional but is not a shared prompt (a mission would show it without its voice)')
    if f is not None and (f not in prompt_keys or f in OPTIONAL):
        unsafe.append(f'{k}: its fallback {f} is not a required shared prompt')
referenced = set()
for m in content['missions']:
    keys_in(m, referenced)
referenced |= set(content['prompts'].values())
for fb in content.get('fables', []):   # the fable's clips are played too (missions, album, bedtime)
    keys_in(fb, referenced)
for k in sorted(referenced):
    f = usable.get(k)
    if f and not (ROOT / 'audio' / f).is_file():
        unsafe.append(f'{k}: the game would play audio/{f}, which does not exist')
js = None
node = 'node'
script = f"""
import {{ readFileSync, existsSync }} from 'node:fs';
const root = {json.dumps(str(ROOT))};
const read = (p, d) => existsSync(root + '/' + p) ? JSON.parse(readFileSync(root + '/' + p, 'utf8')) : d;
const {{ usableClips, firstLocked }} = await import(root + '/js/parcours/voicecheck.js');
const {{ createStore }} = await import(root + '/js/parcours/store.js');
const content = read('content/parcours/parcours-v3.json');
const texts = read('audio/parcours/texts.json', {{}});
const {{ files }} = usableClips(content, {{ main: read('audio/manifest.json', {{}}), parcours: read('audio/parcours/manifest.json', {{}}), texts }});
const m = new Map(); const store = createStore({{ getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }});
const p = store.createProfile({{}});
console.log(JSON.stringify({{ firstLocked: firstLocked(content, files), captions: p.settings.captions, wheel: p.settings.wheel }}));
"""
try:
    out = subprocess.run([node, '--input-type=module', '-e', script], capture_output=True, text=True, timeout=120)
    if out.returncode == 0:
        js = json.loads(out.stdout.strip().splitlines()[-1])
    else:
        unsafe.append('the game guard (js/parcours/voicecheck.js) could not run: ' + out.stderr.strip()[-300:])
except FileNotFoundError:
    js = None
if js is not None:
    if js['firstLocked'] != first_locked:
        unsafe.append(f'the game guard locks from mission {js["firstLocked"]}, this report from mission {first_locked}')
    if js['captions'] is not False:
        unsafe.append('a new profile starts in test mode (captions): voiceless missions would start for the child')
    if js['wheel'] is not False:
        unsafe.append('a new profile starts with the family wheel on (food and TV prizes need a parent\'s choice)')

voiced = (first_locked - 1) if first_locked else 100
report = {
    'firstLocked': first_locked, 'voiced': voiced, 'textsFile': texts is not None,
    'stale': len(stale), 'staleReferenced': len([k for k in stale if k in referenced]),
    'queue': {'new': len(queue_new), 'newChars': chars(queue_new), 'reworded': len(queue_stale), 'rewordedChars': chars(queue_stale),
              'unlockNext10': len(upto(queue_new + queue_stale, min(100, voiced + 10))),
              'unlockNext10Chars': chars(upto(queue_new + queue_stale, min(100, voiced + 10))),
              'optional': len(queue_optional), 'optionalChars': chars(queue_optional)},
    'optional': len(OPTIONAL),
    'lockedReason': per_day.get(first_locked) if first_locked else None,
    'jsGuard': js, 'unsafe': unsafe, 'fables': fable_report,
}
if '--json' in sys.argv:
    print(json.dumps(report, ensure_ascii=False))
    sys.exit(1 if unsafe else 0)

print('voice gate')
if texts is None:
    print('  audio/parcours/texts.json is missing: no generated clip can be trusted, all of them stay locked')
if first_locked:
    r = per_day[first_locked]
    can = f'missions 1-{voiced}' if voiced else 'no mission yet'
    print(f'  the child can start {can}; missions {first_locked}-100 are locked until recorded (adults: test mode)')
    print(f'  mission {first_locked} waits for {len(r["missing"])} new and {len(r["stale"])} out-of-date clips, e.g.:')
    for k in (r['stale'] + r['missing'])[:8]:
        print(f'     {k:24} {"(reworded) " if k in stale else ""}{captions.get(k, "")[:70]}')
else:
    print('  all 100 missions can be started by the child')
print(f'  {len(stale)} recordings are out of date (text changed since recording; {report["staleReferenced"]} still used)')
print(f'  recording queue: {len(queue_new)} new lines ({chars(queue_new)} characters) + {len(queue_stale)} reworded lines '
      f'({chars(queue_stale)} characters)')
print(f'  to unlock the next ten missions: {report["queue"]["unlockNext10"]} clips, {report["queue"]["unlockNext10Chars"]} characters '
      f'(python3 tools/parcours/voice_build.py --generate --missions 1-{min(100, voiced + 10)})')
print(f'  optional lines (never lock a mission; fallback or silence until recorded): {len(OPTIONAL)}, '
      f'{len(queue_optional)} to record ({chars(queue_optional)} characters, included above)')
for a, b in [(0, 0), (1, 28), (29, 56), (57, 100)]:
    part = [c for c in queue_new + queue_stale if a <= c.get('day', 0) <= b]
    label = 'shared prompts' if b == 0 else f'missions {a}-{b}'
    print(f'     {label:16} {len(part):5} clips {chars(part):7} characters')
for fr in fable_report:
    orig = 'recorded' if fr['original'] else f"optional, {fr['originalChars']} characters"
    print(f"  fable « {fr['title']} » (missions {fr['days'][0]}-{fr['days'][1]}): told layer {fr['layerMissing']} clips to record "
          f"({fr['layerChars']} characters; until then these missions tell Paillette's stories), album and bedtime "
          f"{fr['albumMissing']} more ({fr['albumChars']} characters), the original: {orig}")
if js is None:
    print('  (node not found: the game guard was not cross-checked)')
if unsafe:
    print('FAIL: the guard is not safe:')
    for u in unsafe[:20]:
        print('   ' + u)
    sys.exit(1)
print('OK: the guard is safe (missing or out-of-date clips keep their missions locked for the child)')
