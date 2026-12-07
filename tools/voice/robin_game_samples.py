#!/usr/bin/env python3
"""Generate the approved 20 game prompt auditions, with no retries or game edits."""
import base64
from datetime import datetime, timezone
import html
import json
from pathlib import Path
import subprocess
import sys
from elevenlabs_s import request, ROOT

plan_path = Path(__file__).with_name('previews') / 'robin-game-sample-plan.json'

def main():
    plan = json.loads(plan_path.read_text())
    if '--generate' not in sys.argv:
        print('Dry run:', len(plan['samples']), 'requests; pass --generate after approval.')
        return
    folder = plan_path.parent / ('robin-game-samples-' + datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ'))
    folder.mkdir()
    (folder / 'plan.json').write_text(json.dumps(plan, ensure_ascii=False, indent=2))
    print('Output:', folder.resolve(), flush=True)
    sections = []
    for index, sample in enumerate(plan['samples'], 1):
        body = {key: plan[key] for key in ('model_id', 'language_code', 'voice_settings', 'seed')}
        body['text'] = sample['text']
        raw, headers = request('/v1/text-to-speech/' + plan['voice_id'] + '?output_format=' + plan['output_format'], body)
        filename = f'{index:02d}.mp3'
        (folder / filename).write_bytes(raw)  # Save paid result before validation/processing.
        if not raw or 'audio/' not in headers.get('Content-Type', ''):
            raise ValueError('Unexpected audio response; stopped without retry.')
        subprocess.run(['ffmpeg', '-v', 'error', '-i', str(folder / filename), '-f', 'null', '-'], check=True, capture_output=True)
        original = (ROOT / 'audio' / sample['original_file']).read_bytes()
        def player(data):
            return '<audio controls preload="none" src="data:audio/mpeg;base64,' + base64.b64encode(data).decode() + '"></audio>'
        sections.append('<article><h2>' + html.escape(sample['text']) + '</h2><p>' + html.escape(sample['category']) + '</p><label>Voix actuelle</label>' + player(original) + '<label>Robin — nouvel essai</label>' + player(raw) + '</article>')
        page = '''<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Robin — essais des consignes du jeu</title><style>body{font:18px system-ui;background:#fff7ee;color:#403249;max-width:900px;margin:auto;padding:24px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px}article{background:white;padding:20px;border-radius:18px;border:1px solid #e3d7e8}h2{font-size:21px}label{display:block;margin:16px 0 8px}audio{width:100%}p{line-height:1.5}</style><h1>Les consignes du jeu avec Robin</h1><p>Compare les voix : clarté, prononciation et rythme pour un enfant. Pour les consonnes, on attend le nom de la lettre. Aucun enregistrement du jeu n’a été remplacé.</p><main>''' + ''.join(sections) + '</main><script>document.addEventListener("play",e=>{if(e.target.tagName==="AUDIO")document.querySelectorAll("audio").forEach(a=>{if(a!==e.target)a.pause()})},true)</script></html>'
        (folder / 'ecoute.html').write_text(page)
        print(f'{index}/20 saved and decoded: {sample["key"]}', flush=True)
    print('COMPLETE:', folder.resolve() / 'ecoute.html', flush=True)

if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        # API helper already sanitizes diagnostics; never dump request internals.
        print('Stopped:', str(error) if isinstance(error, ValueError) else type(error).__name__, flush=True)
        sys.exit(1)
