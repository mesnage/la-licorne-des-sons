#!/usr/bin/env python3
"""Generate the parcours voice clips with Robin (ElevenLabs), on the owner's Mac.

    python3 tools/parcours/voice_build.py              # dry run: counts, characters, nothing sent
    python3 tools/parcours/voice_build.py --generate   # paid requests for missing clips only (no retries)
    python3 tools/parcours/voice_build.py --generate --only PW:,PI:   # a subset of key prefixes
    python3 tools/parcours/voice_build.py --generate --missions 1-10  # starter pack: shared prompts + missions 1-10

Reads tools/parcours/voice-plan.json (written by build_runtime.py) and the voice settings of the approved
Robin plan (tools/voice/previews/robin-full-game-plan.json). Writes audio/parcours/<hash>.mp3 and merges
audio/parcours/manifest.json after every saved clip, so an interrupted run keeps what was generated.
Every clip is "pending human listening": run the listening page (audio/parcours/review.html) before the pilot.
"""
import hashlib, html, json, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / 'tools' / 'voice'))
PLAN = HERE / 'voice-plan.json'
ROBIN = ROOT / 'tools' / 'voice' / 'previews' / 'robin-full-game-plan.json'
OUT = ROOT / 'audio' / 'parcours'


def main():
    plan = json.loads(PLAN.read_text(encoding='utf-8'))
    OUT.mkdir(parents=True, exist_ok=True)
    manifest_path = OUT / 'manifest.json'
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    only = None
    if '--only' in sys.argv:
        only = tuple(sys.argv[sys.argv.index('--only') + 1].split(','))
    lo, hi = 0, 100
    if '--missions' in sys.argv:
        a, _, b = sys.argv[sys.argv.index('--missions') + 1].partition('-')
        lo, hi = int(a), int(b or a)
    in_range = lambda c: c.get('day', 0) == 0 or lo <= c.get('day', 0) <= hi
    todo = [c for c in plan['clips'] if c['key'] not in manifest and (not only or c['key'].startswith(only)) and in_range(c)]
    todo.sort(key=lambda c: (c.get('day', 0), c['key']))  # mission order: an interrupted run is playable up to where it stopped
    chars = sum(len(c['text']) for c in todo)
    print(f'{len(todo)} clips to generate, {chars} characters ({len(manifest)} already in audio/parcours/manifest.json)')
    if '--generate' not in sys.argv:
        left = [c for c in plan['clips'] if c['key'] not in manifest]
        for a, b in [(0, 0), (1, 10), (11, 28), (29, 56), (57, 100)]:
            part = [c for c in left if a <= c.get('day', 0) <= b]
            label = 'shared prompts' if b == 0 else f'missions {a}-{b}'
            print(f'  {label:16} {len(part):5} clips {sum(len(c["text"]) for c in part):7} characters')
        print('Dry run. Add --generate to send the requests.')
        return
    from elevenlabs_s import request  # reads ELEVENLABS_API_KEY from .env.local, never prints it
    voice = json.loads(ROBIN.read_text())
    body_base = {k: voice[k] for k in ['model_id', 'language_code', 'voice_settings', 'seed']}
    for i, clip in enumerate(todo, 1):
        name = hashlib.sha256(clip['key'].encode()).hexdigest()[:20] + '.mp3'
        body = dict(body_base, text=clip['text'])
        raw, headers = request('/v1/text-to-speech/' + voice['voice_id'] + '?output_format=' + voice['output_format'], body)
        if not raw or 'audio/' not in headers.get('Content-Type', ''):
            raise SystemExit('Unexpected response for ' + clip['key'] + ': stopped, nothing retried.')
        (OUT / name).write_bytes(raw)
        manifest[clip['key']] = 'parcours/' + name
        manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=1))
        if i % 20 == 0 or i == len(todo):
            print(f'{i}/{len(todo)}', flush=True)
        time.sleep(0.15)
    # listening page, grouped by kind
    rows = []
    for c in plan['clips']:
        f = manifest.get(c['key'])
        if f:
            rows.append(f'<tr><td>{html.escape(c["kind"])}</td><td>{html.escape(c["text"])}</td><td><audio controls preload="none" src="../{html.escape(f)}"></audio></td></tr>')
    (OUT / 'review.html').write_text('<!doctype html><meta charset="utf-8"><title>Voix du parcours à écouter</title>'
                                     '<style>body{font:16px system-ui;margin:20px}td{padding:4px 8px;border-bottom:1px solid #ddd}</style>'
                                     '<h1>Voix du parcours — à écouter avant le pilote</h1><table>' + ''.join(rows) + '</table>', encoding='utf-8')
    print('Done. Listen: audio/parcours/review.html')


if __name__ == '__main__':
    main()
