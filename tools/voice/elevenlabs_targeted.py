#!/usr/bin/env python3
"""Revise only user-flagged Robin samples using ordinary words and timing data.

Offline by default. --generate requires approval for up to 22 TTS requests.
Character timestamps are NOT phoneme boundaries. Keep source words and several
local cut variants; never auto-approve an extracted segment.
"""
import argparse
import base64
import copy
from datetime import datetime, timezone
import hashlib
import html
import json
from pathlib import Path
import shutil
import subprocess
import sys
import urllib.parse
import zipfile

from elevenlabs_s import PREVIEWS, request
from elevenlabs_revised import page, pcm, periodicity, SAMPLE_RATE

PLAN = Path(__file__).with_name('elevenlabs_targeted.json')
CURATION = PREVIEWS/'robin-curation-import.json'


def timing_ends(alignment, audio_duration):
    starts=alignment['character_start_times_seconds']
    ends=alignment['character_end_times_seconds']
    if len(starts)!=len(ends) or len(starts)!=len(alignment['characters']):
        raise ValueError('Inconsistent timing arrays')
    if any(end<start for start,end in zip(starts,ends)):
        # Some v4 history responses label per-character durations as end times.
        repaired=[start+duration for start,duration in zip(starts,ends)]
        if any(abs(repaired[i]-starts[i+1])>.035 for i in range(len(starts)-1)):
            raise ValueError('Non-monotonic timing cannot be safely interpreted')
        if repaired[-1]>audio_duration+.05:
            # A final absolute end sometimes accompanies duration-valued entries.
            if starts[-1]<=ends[-1]<=audio_duration+.05:
                repaired[-1]=ends[-1]
            else:
                raise ValueError('Timing extends beyond audio')
        return repaired,'duration_fields_repaired'
    return ends,'absolute_end_times'


def cut(source, target, start, end):
    duration = end-start
    if duration < 0.025:
        raise ValueError('Timing span too short for a useful candidate')
    fade = min(.003, duration/10)
    filters = f'atrim=start={start:.5f}:end={end:.5f},asetpts=PTS-STARTPTS,afade=t=in:d={fade},afade=t=out:st={duration-fade:.5f}:d={fade}'
    subprocess.run(['ffmpeg','-v','error','-n','-i',str(source),'-af',filters,
                    '-ac','1','-ar','44100','-b:a','128k',str(target)],check=True)
    data=pcm(target)
    return {'duration_s':round(len(data)/SAMPLE_RATE,3),'start_s':round(start,4),
            'end_s':round(end,4),'periodicity_cue':periodicity(data),
            'sha256':hashlib.sha256(target.read_bytes()).hexdigest()}


def render(folder, manifest, previous_reviews):
    page(folder,manifest)
    path=folder/'index.html';text=path.read_text()
    text=text.replace('Robin — 36 phonèmes révisés','Robin — corrections ciblées')
    text=text.replace('Règles IPA explicites','Mots français naturels et découpes expérimentales')
    text=text.replace('Les sons tenus sont raccourcis localement ; les occlusives et semi-voyelles ne sont pas coupées à durée fixe.',
                      'Seuls les sons signalés ont une nouvelle proposition. Les découpes aligned, wide et tight sont des variantes locales autour du timing des lettres, pas des frontières phonétiques garanties.')
    text=text.replace('Les mots repères ne sont pas prononcés.',
                      'Les sources complètes sont des mots français ; les extraits tentent d’en isoler le son cible.')
    for sample in manifest['samples']:
        marker=f'<article data-id="{sample["id"]}">'
        start=text.index(marker);end=text.index('</article>',start)
        extra=''
        if sample.get('variants'):
            extra='<details><summary>Autres découpes locales</summary>'
            for variant in sample['variants']:
                extra+=f'<p>{html.escape(variant["label"])} · {variant["duration_s"]} s</p><audio controls preload="none" src="{variant["file"]}"></audio>'
            extra+='</details>'
        previous=previous_reviews.get(sample['id'],{})
        label='Approuvé précédemment — conservé sans modification.' if sample.get('preserved_approved') else previous.get('notes','Non évalué précédemment.')
        extra+='<p><strong>Votre évaluation précédente :</strong> '+html.escape(label)+'</p>'
        text=text[:end]+extra+text[end:]
    seed={x['id']:{'status':'approved' if x.get('preserved_approved') else 'pending','notes':''} for x in manifest['samples']}
    text=text.replace("let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch{}",
                      'let saved='+json.dumps(seed)+";try{saved={...saved,...JSON.parse(localStorage.getItem(key)||'{}')}}catch{}")
    path.write_text(text)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--generate',action='store_true')
    parser.add_argument('--only',nargs='+')
    parser.add_argument('--plan',type=Path,default=PLAN,help='Reviewed source words and extraction spans')
    parser.add_argument('--curation',type=Path,default=CURATION,help='Latest local review export')
    args=parser.parse_args()
    plan=json.loads(args.plan.read_text());curation=json.loads(args.curation.read_text())
    if args.only:
        if set(args.only)-{x['id'] for x in plan}:raise ValueError('Unknown targeted sound')
        plan=[x for x in plan if x['id'] in args.only]
    old=PREVIEWS/curation['batch'];prior=json.loads((old/'manifest.json').read_text())
    if prior['voice_id']!='ZLsOpArVEayz7qulwa9E':raise ValueError('Expected Robin source batch')
    if not args.generate:
        print(json.dumps({'dry_run':True,'requests':len(plan),'voice_id':prior['voice_id'],
                          'plan':plan,'preserved_approved':[k for k,v in curation['reviews'].items() if v['status']=='approved']},ensure_ascii=False,indent=2))
        return
    stamp=datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    folder=PREVIEWS/('robin-targeted-'+stamp);(folder/'raw').mkdir(parents=True,exist_ok=False)
    manifest={k:prior[k] for k in ('voice_id','voice_name','model_id','language_code','voice_settings','seed','output_format')}
    manifest.update(method='word_extraction_character_timing',source_batch=curation['batch'],samples=copy.deepcopy(prior['samples']))
    by_id={x['id']:x for x in manifest['samples']}
    for sample in manifest['samples']:
        for field in ('file','raw_file'):
            if sample.get(field):shutil.copy2(old/sample[field],folder/sample[field])
        for variant in sample.get('variants',[]):
            source=old/variant['file']
            if source.is_file():
                destination=folder/variant['file']
                destination.parent.mkdir(parents=True,exist_ok=True)
                shutil.copy2(source,destination)
        sample['preserved_approved']=curation['reviews'].get(sample['id'],{}).get('status')=='approved'
    path='/v1/text-to-speech/'+prior['voice_id']+'/with-timestamps?'+urllib.parse.urlencode({'output_format':prior['output_format']})
    for number,item in enumerate(plan,1):
        sample=by_id[item['id']]
        body={k:prior[k] for k in ('model_id','language_code','voice_settings','seed')}
        body['text']=item['source_word']
        try:
            raw,_=request(path,body,accept='application/json');result=json.loads(raw)
            # Preserve the paid response before processing, and use this batch's
            # unique stamp so copied prior assets cannot collide on later runs.
            (folder/('response-'+stamp+'-'+item['id']+'.json')).write_text(json.dumps(result,ensure_ascii=False))
            audio=base64.b64decode(result['audio_base64'],validate=True)
            source_name='raw/'+stamp+'-word-'+item['id']+'.mp3';source=folder/source_name
            with source.open('xb') as output:output.write(audio)
            (folder/('response-'+item['id']+'.json')).write_text(json.dumps(result,ensure_ascii=False))
            alignment=result.get('alignment') or result.get('normalized_alignment')
            if not alignment:raise ValueError('No character timing; source retained, extraction skipped')
            chars=''.join(alignment['characters'])
            if chars!=item['source_word']:raise ValueError('Alignment text differs; extraction skipped')
            starts=alignment['character_start_times_seconds']
            (folder/('timing-'+item['id']+'.json')).write_text(json.dumps(alignment,ensure_ascii=False,indent=2))
            first,last=item['char_start'],item['char_end']
            length=len(pcm(source))/SAMPLE_RATE
            ends,timing_mode=timing_ends(alignment,length)
            begin=starts[first];end=ends[last-1]
            variants=[]
            for name,pad in [('aligned',0),('wide',.025),('tight',-.01)]:
                left=max(0,begin-pad);right=min(length,end+pad)
                if right-left<.025:continue
                filename=stamp+'-'+item['id']+'-'+name+'.mp3'
                stats=cut(source,folder/filename,left,right)
                variants.append({'file':filename,'label':name,**stats})
            if not variants:raise ValueError('No usable extraction window')
            notes=['Nouvel extrait non validé : les horodatages de lettres ne délimitent pas exactement les phonèmes.',
                   'Comparer les trois coupes au mot source : rejeter voyelle voisine, mot tronqué ou consonne coupée.']
            if item['id'] in {'yod','w','huit'}:notes.append('Semi-voyelle : une transition vocalique est intrinsèque ; un fragment isolé peut rester peu identifiable.')
            if item['id']=='g':notes.append('Cible /ɡ/ comme bague/gare, distincte de /ʒ/ comme girafe.')
            if variants[0]['duration_s']>.6:notes.append('Extrait long : limite suspecte à revoir manuellement.')
            sample.update(file=variants[0]['file'],raw_file=source_name,raw_sha256=hashlib.sha256(audio).hexdigest(),
                          sha256=variants[0]['sha256'],variants=variants[1:],text=body['text'],token=body['text'],
                          source_word=body['text'],request=body,review='pending',status='new_candidate_unverified',
                          timing_interpretation=timing_mode,
                          analysis={'edited_duration_s':variants[0]['duration_s'],'notes':notes,'phonetic_validity':'unverified'})
        except (ValueError,OSError,KeyError,subprocess.CalledProcessError) as error:
            sample['revision_error']=str(error)
            sample['analysis']['notes'].insert(0,'Révision échouée : ancien extrait conservé. '+str(error))
        (folder/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
        render(folder,manifest,curation['reviews'])
        print(f'{number}/{len(plan)} {item["id"]}: {sample.get("revision_error","new candidate")}',flush=True)
    shutil.copy2(args.curation,folder/'previous-curation.json')
    with zipfile.ZipFile(folder.with_suffix('.zip'),'x',zipfile.ZIP_DEFLATED) as bundle:
        for file in sorted(folder.rglob('*')):
            if file.is_file():bundle.write(file,arcname=folder.name+'/'+str(file.relative_to(folder)))
    print(folder/'index.html',flush=True)
    print(folder.with_suffix('.zip'),flush=True)


if __name__=='__main__':
    try:main()
    except (ValueError,OSError,KeyError) as error:
        print(f'Error: {error}',file=sys.stderr);sys.exit(1)
