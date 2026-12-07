#!/usr/bin/env python3
"""IPA dictionary auditions for Robin. Offline by default; no automatic retries.

--generate creates one dictionary and up to 36 samples; requires approval.
Raw MP3s are preserved. Local edits trim outer silence and shorten sustained
sounds only. Stops/glides are never shortened by an arbitrary duration cap.
Technical analysis does NOT validate phonetic identity.
"""
import argparse
import array
from datetime import datetime, timezone
import hashlib
import html
import json
import math
from pathlib import Path
import subprocess
import sys
import urllib.parse
import zipfile

from elevenlabs_s import CONFIG, PREVIEWS, request
from elevenlabs_36 import INVENTORY

VOICE_ID = 'ZLsOpArVEayz7qulwa9E'
OLD = PREVIEWS / 'french-36-20261104T114527238476Z'
STOPS = {'p', 'b', 't', 'd', 'k', 'g'}
GLIDES = {'yod', 'w', 'huit'}
UNVOICED = {'f', 's', 'ch'}
SAMPLE_RATE = 16000


def pcm(path):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                   '-f', 'f32le', '-ac', '1', '-ar', str(SAMPLE_RATE), '-'])
    values = array.array('f', raw)
    if sys.byteorder != 'little':
        values.byteswap()
    return values


def periodicity(values):
    # Approximate voicing cue, not a speech recognizer. Use three 50-ms windows.
    values = values[::2]
    scores = []
    for fraction in (0.25, 0.5, 0.75):
        start = max(0, int(len(values) * fraction) - 200)
        window = values[start:start + 400]
        if len(window) < 400:
            continue
        mean = sum(window) / len(window)
        window = [x - mean for x in window]
        best = 0
        for lag in range(20, 146):
            a, b = window[:-lag], window[lag:]
            denominator = math.sqrt(sum(x*x for x in a) * sum(x*x for x in b))
            if denominator > 1e-10:
                best = max(best, sum(x*y for x, y in zip(a, b)) / denominator)
        scores.append(best)
    return round(sum(scores) / len(scores), 3) if scores else None


def edit_and_analyze(source, target, item):
    values = pcm(source)
    if not values:
        raise ValueError('Empty decoded audio')
    hop = 160
    energy = [math.sqrt(sum(x*x for x in values[i:i+hop]) / len(values[i:i+hop]))
              for i in range(0, len(values), hop)]
    threshold = max(0.00316, max(energy) * 0.025)
    active = [i for i, value in enumerate(energy) if value >= threshold]
    if not active:
        raise ValueError('No sufficiently audible signal detected; raw audio preserved')
    start = max(0, active[0] * 0.01 - 0.025)
    end = min(len(values) / SAMPLE_RATE, (active[-1] + 1) * 0.01 + 0.035)
    active_span = end - start
    notes = ['Identité phonétique non validée : écoute indispensable.']
    if item['id'] in STOPS:
        if active_span > 0.35:
            notes.append('Occlusive longue : vérifier une voyelle ajoutée ou un nom de lettre ; pas de coupe arbitraire.')
    elif item['id'] in GLIDES:
        notes.append('Semi-voyelle : vérifier une transition brève, sans syllabe entière ni voyelle tenue.')
    elif active_span > 0.60:
        # Keep a central 550-ms excerpt for sustained sounds, not time compression.
        start += (active_span - 0.55) / 2
        end = start + 0.55
        notes.append('Extrait central de 550 ms : comparer au brut pour vérifier que la coupe conserve le bon son.')
    clip = values[int(start * SAMPLE_RATE):int(end * SAMPLE_RATE)]
    peak = max(abs(value) for value in values)
    clipped = sum(abs(value) >= 0.995 for value in values) / len(values)
    rms = math.sqrt(sum(x*x for x in clip) / len(clip))
    voice_cue = periodicity(clip)
    if clipped > 0.001:
        notes.append('Écrêtage possible dans le brut.')
    if rms < 0.01:
        notes.append('Signal faible : vérifier le volume à l’écoute.')
    if item['id'] in UNVOICED and voice_cue is not None and voice_cue > 0.65:
        notes.append('Périodicité élevée pour une fricative sourde : vérifier un voisement ou une voyelle ajoutée.')
    if item['id'] in {'a-back', 'un', 'o-open', 'eu-open', 'schwa'}:
        notes.append('Contraste vocalique fragile : comparer aux voyelles voisines ; les mesures ne prouvent pas la distinction.')
    length = end - start
    fade = min(0.005, length / 10)
    filters = f'atrim=start={start:.5f}:end={end:.5f},asetpts=PTS-STARTPTS,afade=t=in:d={fade:.5f},afade=t=out:st={length-fade:.5f}:d={fade:.5f}'
    subprocess.run(['ffmpeg', '-v', 'error', '-n', '-i', str(source), '-af', filters,
                    '-ac', '1', '-ar', '44100', '-b:a', '128k', str(target)], check=True)
    decoded = pcm(target)
    return {'raw_duration_s': round(len(values)/SAMPLE_RATE, 3),
            'active_span_s': round(active_span, 3), 'edited_duration_s': round(len(decoded)/SAMPLE_RATE, 3),
            'trim_start_s': round(start, 3), 'trim_end_s': round(end, 3),
            'peak': round(peak, 4), 'rms': round(rms, 4), 'clipped_fraction': round(clipped, 5),
            'periodicity_cue': voice_cue, 'notes': notes, 'phonetic_validity': 'unverified'}


def page(folder, manifest):
    cards = []
    for item in manifest['samples']:
        esc = html.escape
        audio = lambda name: f'<audio controls preload="none" src="{esc(name)}"></audio>'
        players = '<p>Aucun extrait disponible.</p>'
        if item.get('raw_file'):
            players = ('<p>Version courte</p>' + audio(item['file']) if item.get('file') else '')
            players += '<details><summary>Nouvel original non coupé</summary>' + audio(item['raw_file']) + '</details>'
        notes = ''.join('<li>' + esc(n) + '</li>' for n in item.get('analysis', {}).get('notes', [item.get('error', 'Non analysé')]))
        duration = item.get('analysis', {}).get('edited_duration_s', '?')
        cards.append(f'''<article data-id="{esc(item['id'])}"><h2>/{esc(item['ipa'])}/ — {esc(item['label'])}</h2>
<p>Repère : {esc(item['example'])} · {duration} s</p>{players}
<details><summary>Analyse et réserves</summary><ul>{notes}</ul><p>IPA demandé : {esc(item['ipa'])} · Mot remplacé : {esc(item['token'])}</p></details>
<label>Votre avis <select><option value="pending">À revoir</option><option value="approved">Correct</option><option value="rejected">Incorrect</option></select></label>
<textarea placeholder="Remarques : voyelle ajoutée, nom de lettre, autre son…" aria-label="Remarques /{esc(item['ipa'])}/"></textarea></article>''')
    script = '''<script>
const batch=BATCH;
const key='robin-phonemes-review-'+batch;
let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
for(const card of document.querySelectorAll('article')){
 const id=card.dataset.id, select=card.querySelector('select'), notes=card.querySelector('textarea');
 select.value=saved[id]?.status||'pending';notes.value=saved[id]?.notes||'';
 const save=()=>{saved[id]={status:select.value,notes:notes.value};try{localStorage.setItem(key,JSON.stringify(saved))}catch{}};
 select.addEventListener('change',save);notes.addEventListener('input',save);
}
document.querySelector('#export').onclick=()=>{
 const blob=new Blob([JSON.stringify({batch,reviews:saved},null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='robin-curation.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
</script>'''.replace('BATCH', json.dumps(folder.name))
    output = '''<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Robin — phonèmes révisés</title><style>body{font:17px system-ui;max-width:1200px;margin:auto;padding:24px;background:#f6f3fb;color:#292039}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:18px}article{background:white;padding:18px;border:1px solid #ddd;border-radius:14px}audio,textarea{width:100%;box-sizing:border-box}textarea{min-height:70px;margin-top:12px}p,li{line-height:1.5}details{margin:12px 0}button,select{font:inherit;padding:8px}h2{font-size:23px}</style>
<h1>Robin — 36 phonèmes révisés</h1><p>Règles IPA explicites · Eleven v4 · stabilité 0,5 · similarité 0,75 · graine 42.</p>
<p>Les sons tenus sont raccourcis localement ; les occlusives et semi-voyelles ne sont pas coupées à durée fixe. Les originaux restent accessibles. Aucun son n’est automatiquement validé. Les mots repères ne sont pas prononcés.</p>
<p>Choisissez « Correct » ou « Incorrect » et ajoutez vos remarques. Les choix sont conservés dans ce navigateur si possible ; exportez-les pour les garder et les partager.</p>
<button id="export">Exporter ma curation (JSON)</button><main>'''+''.join(cards)+'</main>'+script+'</html>'
    (folder/'index.html').write_text(output, encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--generate', action='store_true')
    parser.add_argument('--only', nargs='+', help='Subset for a separately approved pilot')
    args = parser.parse_args()
    items = json.loads(INVENTORY.read_text())
    if args.only:
        if set(args.only) - {x['id'] for x in items}:
            raise ValueError('Unknown phoneme')
        items = [x for x in items if x['id'] in args.only]
    # Ordinary French carrier words, overridden with one explicit IPA phoneme.
    for item in items:
        item['token'] = item['example']
    rules = [{'type': 'phoneme', 'alphabet': 'ipa', 'string_to_replace': x['token'], 'phoneme': x['ipa']} for x in items]
    if len({r['string_to_replace'] for r in rules}) != len(rules):
        # Distinct placeholders where example words are shared (lune, roue).
        for number, item in enumerate(items):
            item['token'] = 'soncible' + chr(97+number//26) + chr(97+number%26)
        rules = [{'type': 'phoneme', 'alphabet': 'ipa', 'string_to_replace': x['token'], 'phoneme': x['ipa']} for x in items]
    config = json.loads(CONFIG.read_text())
    shared = {k: config[k] for k in ('model_id', 'language_code', 'voice_settings', 'seed', 'output_format')}
    if not args.generate:
        print(json.dumps({'dry_run': True, 'voice_id': VOICE_ID, 'settings': shared, 'rules': rules,
                          'requests': 1+len(items)}, ensure_ascii=False, indent=2))
        return
    stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    folder = PREVIEWS / ('robin-revised-' + stamp)
    (folder/'raw').mkdir(parents=True, exist_ok=False)
    dictionary_body = {'name': 'Robin phonèmes IPA ' + stamp, 'rules': rules,
                       'description': 'Isolated phoneme auditions for manual curation; not validated.'}
    (folder/'dictionary-rules.json').write_text(json.dumps(dictionary_body, ensure_ascii=False, indent=2))
    raw, _ = request('/v1/pronunciation-dictionaries/add-from-rules', dictionary_body, accept='application/json')
    dictionary = json.loads(raw)
    locator = {'pronunciation_dictionary_id': dictionary['id'], 'version_id': dictionary['version_id']}
    manifest = {'voice_id': VOICE_ID, 'voice_name': 'Robin', **shared,
                'pronunciation_dictionary_locators': [locator], 'samples': []}
    path = '/v1/text-to-speech/' + VOICE_ID + '?' + urllib.parse.urlencode({'output_format': shared['output_format']})
    for number, item in enumerate(items, 1):
        record = {**item, 'text': item['token'], 'previous_text': item['text'], 'review': 'pending'}
        body = {k: shared[k] for k in ('model_id', 'language_code', 'voice_settings', 'seed')}
        body.update(text=item['token'], pronunciation_dictionary_locators=[locator])
        name = f'{number:02}-{item["id"]}.mp3'
        try:
            raw, headers = request(path, body)
            if not raw or 'audio/' not in headers.get('Content-Type', ''):
                raise ValueError('No audio response; no retry')
            source = folder/'raw'/name
            with source.open('xb') as output:
                output.write(raw)
            record.update(raw_file='raw/'+name, raw_sha256=hashlib.sha256(raw).hexdigest())
            record['analysis'] = edit_and_analyze(source, folder/name, item)
            record['file'] = name
            record['sha256'] = hashlib.sha256((folder/name).read_bytes()).hexdigest()
            record['status'] = 'generated_analyzed_unverified'
        except (ValueError, OSError, subprocess.CalledProcessError) as error:
            record.update(status='needs_attention', error=str(error))
        manifest['samples'].append(record)
        (folder/'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+'\n')
        page(folder, manifest)
        print(f'{number}/{len(items)} /{item["ipa"]}/ {record["status"]}', flush=True)
    with zipfile.ZipFile(folder.with_suffix('.zip'), 'x', zipfile.ZIP_DEFLATED) as bundle:
        for file in sorted(folder.rglob('*')):
            if file.is_file():
                bundle.write(file, arcname=folder.name+'/'+str(file.relative_to(folder)))
    print(folder/'index.html', flush=True)
    print(folder.with_suffix('.zip'), flush=True)


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, KeyError) as error:
        print(f'Error: {error}', file=sys.stderr)
        sys.exit(1)
