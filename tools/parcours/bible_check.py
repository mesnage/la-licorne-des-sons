#!/usr/bin/env python3
"""Gate 0 of the Fables plan: every line the child reads in the bible (/home/claude/fables/BIBLE.md) is decodable on
its mission, with the validator's own rule (segment.available_day: taught correspondences and taught little words).

    python3 tools/parcours/bible_check.py [/home/claude/fables/BIBLE.md]

A table row whose first cell names a mission (« M23 », or « p4 · M20 » for an album page read on mission 20) is checked:
every text between backticks in that row is a line read by the child. The report says, for each fable, how many lines
are sentences the path already has on that mission (the reading layer kept) and how many are new; exit code 1 when a
line is not decodable on its day.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from segment import available_day, planned_day, strip

PATH = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/fables/BIBLE.md'
CONTENT = os.path.join(HERE, '..', '..', 'content', 'parcours', 'parcours-v3.json')
missions = {m['day']: m for m in json.load(open(CONTENT, encoding='utf-8'))['missions']}
read_on = {d: {s['t'] for s in m['story']} | {w['t'] for w in m['words'] + m['pseudo']} for d, m in missions.items()}
read_before = {}
acc = set()
for d in sorted(missions):
    acc |= read_on[d]
    read_before[d] = set(acc)

TOKEN = re.compile(r"[\wÀ-ÿœ'’+-]+")
errors, fable, stats = [], None, {}
for n, line in enumerate(open(PATH, encoding='utf-8'), 1):
    h = re.match(r'^##\s+(\d+)\.\s+(.*)', line)
    if h:
        fable = f'{h.group(1)}. {h.group(2).strip()}'
        stats[fable] = {'lines': 0, 'kept': 0, 'reread': 0, 'new': 0, 'planned': []}
        continue
    if not line.startswith('|') or fable is None:
        continue
    cells = [c.strip() for c in line.strip().strip('|').split('|')]
    m = re.search(r'\bM(\d+)\b', cells[0]) if cells else None
    if not m:
        continue
    day = int(m.group(1))
    for text in re.findall(r'`([^`]+)`', line):
        stats[fable]['lines'] += 1
        toks = [t.strip("'’-") for t in TOKEN.findall(text) if re.search(r'\w', t)]
        late = [(t, available_day(t)) for t in toks if available_day(t) > day]
        if late:
            pl = [(t, planned_day(t)) for t, _ in late]
            note = ' (decodable once the notes of segment.NOTE_PROPOSAL are added)' if all(pd <= day for _, pd in pl) else ''
            errors.append(f'line {n}: M{day} « {text} »: ' + ', '.join(f'{t} needs M{d if d < 999 else "—"}' for t, d in late) + note)
        if text in read_on.get(day, ()):
            stats[fable]['kept'] += 1
        elif text in read_before.get(day, ()):
            stats[fable]['reread'] += 1
        else:
            stats[fable]['new'] += 1

for f, s in ((f, s) for f, s in stats.items() if s['lines']):
    print(f"{f}: {s['lines']} lines read by the child — {s['kept']} already read on that mission, {s['reread']} read earlier "
          f"(album rereads), {s['new']} new")
    for x in s['planned']:
        print('   planned:', x)
print(f'Gate 0: {len(errors)} line(s) not decodable on their mission')
for e in errors:
    print('  E', e)
sys.exit(1 if errors else 0)
