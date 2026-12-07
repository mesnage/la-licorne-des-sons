#!/usr/bin/env python3
"""Generate the parcours voice clips (ElevenLabs), on the owner's Mac.

    python3 tools/parcours/voice_build.py              # dry run: counts, characters, nothing sent
    python3 tools/parcours/voice_build.py --generate   # paid requests for missing clips only (no retries)
    python3 tools/parcours/voice_build.py --generate --only PW:,PI:   # a subset of key prefixes
    python3 tools/parcours/voice_build.py --generate --missions 1-10  # starter pack: shared prompts + missions 1-10
    python3 tools/parcours/voice_build.py --generate --redo PI:pareil,PVW:002   # new take of some clips (another seed)
    python3 tools/parcours/voice_build.py --generate --limit 150      # at most 150 clips in this run

A clip is (re)generated when it is missing, when its text in the plan changed since it was generated
(audio/parcours/texts.json keeps the text of every clip), or when it is listed in --redo.

Voice: « Guillaume – Narrator » (French, standard accent, male, made for educational voice-overs), the voice
already auditioned for the phoneme tests (tools/voice/ELEVENLABS.md): Robin's own voice is not available on
ElevenLabs. `--voice robin` uses the earlier Robin plan instead. Reads tools/parcours/voice-plan.json (written by
build_runtime.py). Writes audio/parcours/<hash>.mp3 and merges
audio/parcours/manifest.json after every saved clip, so an interrupted run keeps what was generated.
Every clip is "pending human listening": run the listening page (audio/parcours/review.html) before the pilot.
"""
import hashlib, html, json, sys, time, threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / 'tools' / 'voice'))
PLAN = HERE / 'voice-plan.json'
ROBIN = ROOT / 'tools' / 'voice' / 'previews' / 'robin-full-game-plan.json'
OUT = ROOT / 'audio' / 'parcours'
GUILLAUME = {'voice_id': 'ohItIVrXTBI80RrUECOD', 'voice_name': 'Guillaume - Narrator', 'model_id': 'eleven_v4', 'language_code': 'fr',
             'voice_settings': {'stability': 0.5, 'similarity_boost': 0.75}, 'seed': 42, 'output_format': 'mp3_44100_128'}
WORKERS = 3   # ElevenLabs Starter allows 3 requests at a time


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
    texts_path = OUT / 'texts.json'
    texts = json.loads(texts_path.read_text()) if texts_path.exists() else {}
    redo = set(sys.argv[sys.argv.index('--redo') + 1].split(',')) if '--redo' in sys.argv else set()
    stale = lambda c: c['key'] not in manifest or (c['key'] in texts and texts[c['key']] != c['text']) or c['key'] in redo
    todo = [c for c in plan['clips'] if stale(c) and (not only or c['key'].startswith(only)) and (in_range(c) or c['key'] in redo)]
    todo.sort(key=lambda c: (c.get('day', 0), c['key']))  # mission order: an interrupted run is playable up to where it stopped
    if '--limit' in sys.argv:
        todo = todo[:int(sys.argv[sys.argv.index('--limit') + 1])]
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
    # Dec 1: the owner wants one voice, Guillaume, for everything (R keys included). --robin-r restores the old split.
    robin = json.loads(ROBIN.read_text()) if '--robin-r' in sys.argv else None
    voice_of = lambda key: robin if robin and key.startswith('R') else GUILLAUME
    print('Voices: ' + ('Robin for R keys, Guillaume for the rest' if robin else 'Guillaume for every clip'), flush=True)
    lock, done, stop = threading.Lock(), [0], threading.Event()

    def one(clip):
        if stop.is_set():
            return
        name = hashlib.sha256((clip['key'] + '|' + clip['text'] + ('|redo' if clip['key'] in redo else '')).encode()).hexdigest()[:20] + '.mp3'
        try:
            voice = voice_of(clip['key'])
            body = {k: voice[k] for k in ['model_id', 'language_code', 'voice_settings', 'seed']}
            body.update(text=clip['text'], **({'seed': voice['seed'] + 7} if clip['key'] in redo else {}))
            raw, headers = request('/v1/text-to-speech/' + voice['voice_id'] + '?output_format=' + voice['output_format'], body)
        except Exception as e:  # quota reached, network down…: keep what is done, retry nothing
            stop.set(); print(f'Stopped at {clip["key"]} (mission {clip.get("day", 0)}): {str(e)[:120]}', flush=True); return
        if not raw or 'audio/' not in headers.get('Content-Type', ''):
            stop.set(); print('Unexpected response for ' + clip['key'] + ': stopped, nothing retried.', flush=True); return
        (OUT / name).write_bytes(raw)
        with lock:
            manifest[clip['key']] = 'parcours/' + name
            texts[clip['key']] = clip['text']
            manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=1))
            texts_path.write_text(json.dumps(texts, ensure_ascii=False, indent=0))
            done[0] += 1
            if done[0] % 25 == 0 or done[0] == len(todo):
                print(f'{done[0]}/{len(todo)} (mission {clip.get("day", 0)})', flush=True)

    # mission order, a few at a time: an interrupted run is playable up to the last complete mission
    with ThreadPoolExecutor(WORKERS) as pool:
        list(pool.map(one, todo))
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
