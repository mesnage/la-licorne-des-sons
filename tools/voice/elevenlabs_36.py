#!/usr/bin/env python3
"""36 experimental French phoneme auditions. Offline unless --generate is passed."""
import argparse
from datetime import datetime, timezone
import hashlib
import html
import json
import re
from pathlib import Path
import sys
import urllib.parse
import zipfile

from elevenlabs_s import CONFIG, PREVIEWS, request

INVENTORY = Path(__file__).with_name('elevenlabs_36.json')


def review_page(folder, manifest):
    cards = []
    for item in manifest['samples']:
        title = html.escape(f"/{item['ipa']}/ — {item['label']} · {item['example']}")
        input_text = html.escape(item['text'])
        player = (f'<audio controls preload="none" src="{item["file"]}"></audio>'
                  if item.get('file') else '<p>Échec de génération — aucun nouvel essai automatique.</p>')
        cards.append(f'<article><h2>{title}</h2><p>{item["group"]} · Texte envoyé : <code>{input_text}</code></p>{player}<p>À écouter et valider.</p></article>')
    page = '''<!doctype html><html lang="fr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>36 sons français — essais à écouter</title>
<style>body{font:18px system-ui;max-width:1100px;margin:auto;padding:24px;background:#f8f5ff;color:#292039}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}article{background:white;padding:20px;border:1px solid #ddd;border-radius:16px}h2{font-size:22px}audio{width:100%}p{line-height:1.5}</style>
<h1>36 sons français — essais à écouter</h1>
<p>VOICE_SETTINGS</p>
<p>Enregistrements expérimentaux, non validés. Vérifiez le son isolé, les voyelles ajoutées et les noms de lettres.
Les occlusives p/b/t/d/k/g sont brèves. Les semi-voyelles et les oppositions a/â, in/un, o/ô et eu ouvert/fermé peuvent être mal rendues.</p>
<p>Les mots ci-dessous sont des repères visuels : ils ne sont pas inclus dans la requête audio. Aucun son du jeu n'a été remplacé.</p>
<main>'''+''.join(cards)+'</main></html>'
    settings = (f'{manifest["voice_name"]} · {manifest["model_id"]} · '
                f'{manifest["language_code"]} · Stabilité {manifest["voice_settings"]["stability"]} · '
                f'Similarité {manifest["voice_settings"]["similarity_boost"]} · Graine {manifest["seed"]}')
    page = page.replace('VOICE_SETTINGS', html.escape(settings))
    (folder / 'index.html').write_text(page, encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--generate', action='store_true', help='Up to 36 explicitly approved requests, no retry')
    parser.add_argument('--voice-id', help='Override the saved voice for this batch only')
    parser.add_argument('--voice-name', help='Display name for the overridden voice')
    args = parser.parse_args()
    items = json.loads(INVENTORY.read_text(encoding='utf-8'))
    config = json.loads(CONFIG.read_text(encoding='utf-8'))
    if bool(args.voice_id) != bool(args.voice_name):
        raise ValueError('Provide both --voice-id and --voice-name')
    if args.voice_id:
        if not re.fullmatch(r'[A-Za-z0-9_-]+', args.voice_id):
            raise ValueError('Invalid voice ID')
        config.update(voice_id=args.voice_id, voice_name=args.voice_name)
    if len(items) != 36 or len({item['ipa'] for item in items}) != 36:
        raise ValueError('Expected exactly 36 distinct phonemes')
    if not args.generate:
        print(json.dumps({'dry_run': True, 'settings': config, 'samples': items}, ensure_ascii=False, indent=2))
        return
    stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    folder = PREVIEWS / ('french-36-' + stamp)
    folder.mkdir(parents=True, exist_ok=False)
    manifest = {'voice_id': config['voice_id'], 'voice_name': config['voice_name'],
                'model_id': config['model_id'], 'language_code': config['language_code'],
                'voice_settings': config['voice_settings'], 'seed': config['seed'],
                'output_format': config['output_format'], 'samples': []}
    path = '/v1/text-to-speech/' + urllib.parse.quote(config['voice_id'], safe='') + '?' + urllib.parse.urlencode({'output_format': config['output_format']})
    for number, item in enumerate(items, 1):
        record = {**item, 'review': 'pending', 'status': 'failed'}
        body = {key: config[key] for key in ('model_id', 'language_code', 'voice_settings', 'seed')}
        body['text'] = item['text']
        try:
            raw, headers = request(path, body)
            if not raw or 'audio/' not in headers.get('Content-Type', ''):
                raise ValueError('No audio in response')
            filename = f'{number:02}-{item["id"]}.mp3'
            with (folder / filename).open('xb') as output:
                output.write(raw)
            record.update(status='generated', file=filename, sha256=hashlib.sha256(raw).hexdigest())
        except (ValueError, OSError) as error:
            record['error'] = str(error)
        manifest['samples'].append(record)
        (folder / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
        review_page(folder, manifest)
        print(f'{number}/36 /{item["ipa"]}/: {record["status"]}', flush=True)
    archive = folder.with_suffix('.zip')
    with zipfile.ZipFile(archive, 'x', zipfile.ZIP_DEFLATED) as bundle:
        for file in sorted(folder.iterdir()):
            bundle.write(file, arcname=folder.name + '/' + file.name)
    print(folder / 'index.html', flush=True)
    print(archive, flush=True)


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, KeyError) as error:
        print(f'Error: {error}', file=sys.stderr)
        sys.exit(1)
