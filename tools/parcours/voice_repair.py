#!/usr/bin/env python3
"""Targeted Guillaume audio repairs for the 19 Dec listening audit.
Dry run by default. --generate stages only pending replacements; --check
reports known Robin hashes still referenced. New candidates never change the game.
"""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
PLAN = Path(__file__).with_name('voice-repair-plan.json')
STAGE = ROOT / 'docs' / 'voice-repair-candidates'


def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def live():
    return read(ROOT / 'audio/manifest.json') | read(ROOT / 'audio/parcours/manifest.json')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--check', action='store_true')
    mode.add_argument('--generate', action='store_true')
    args = parser.parse_args()
    plan = read(PLAN)
    current = live()
    bad = {x['previous_sha256'] for x in plan['entries'] if x['reason'] == 'Confirmed Robin voice'}
    remaining = [(k, path) for k, path in current.items()
                 if sha(ROOT / 'audio' / path) in bad or 'robin/' in path or path.startswith('mot-robin-')]
    print(f'{len(remaining)} known legacy Robin keys currently mapped:')
    for key, path in remaining:
        print(f'  {key}: {path}')
    if args.check:
        return bool(remaining)
    todo = [x for x in plan['entries'] if x['status'] == 'pending'
            and sha(ROOT / 'audio' / current[x['key']]) == x['previous_sha256']]
    print(f'{len(todo)} targeted candidates, {sum(len(x["input"]) for x in todo)} input characters in one pass')
    for x in todo:
        print(f'  {x["key"]}: {x["input"]!r} ({x["reason"]})')
    if not args.generate:
        return 0
    sys.path.insert(0, str(ROOT / 'tools' / 'voice'))
    from elevenlabs_s import request
    from voice_build import GUILLAUME
    assert GUILLAUME['voice_id'] == plan['voice_id']
    STAGE.mkdir(exist_ok=True, parents=True)
    for x in todo:
        name = hashlib.sha256(x['key'].encode()).hexdigest()[:16]
        receipt = STAGE / (name + '.json')
        if receipt.exists():
            old = read(receipt)
            file = STAGE / old['file']
            if (old['key'] == x['key'] and old['previous_sha256'] == x['previous_sha256']
                    and old['voice_id'] == plan['voice_id'] and sha(file) == old['sha256']):
                print(f'Skipped existing candidate for {x["key"]}')
                continue
            raise ValueError(f'Candidate receipt mismatch: {x["key"]}')
        body = {k: GUILLAUME[k] for k in ['model_id', 'language_code', 'voice_settings']}
        body.update(seed=49, text=x['input'])
        raw, headers = request('/v1/text-to-speech/' + plan['voice_id'] + '?output_format=mp3_44100_128', body)
        if not raw or 'audio/' not in headers.get('Content-Type', ''):
            raise ValueError(f'Unexpected non-audio response: {x["key"]}')
        digest = hashlib.sha256(raw).hexdigest()
        file = STAGE / (name + '-' + digest[:20] + '.mp3')
        file.write_bytes(raw)
        subprocess.run(['ffmpeg', '-v', 'error', '-i', str(file), '-f', 'null', '-'], check=True)
        receipt.write_text(json.dumps({**x, 'file': file.name, 'sha256': digest,
                                       'voice_id': plan['voice_id'], 'request': body,
                                       'review': 'pending listening'}, indent=2, ensure_ascii=False))
        print(f'Staged {x["key"]}', flush=True)
    print(f'Pending listening review: {STAGE}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
