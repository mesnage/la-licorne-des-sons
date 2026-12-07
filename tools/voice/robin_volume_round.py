#!/usr/bin/env python3
"""Local gain correction for the five sounds in robin-curation-4. No API calls."""
import base64
from datetime import datetime, timezone
import hashlib
import json
import math
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile

from elevenlabs_s import PREVIEWS
from elevenlabs_revised import pcm, SAMPLE_RATE
from elevenlabs_targeted import render


def metrics(path):
    a=pcm(path)
    return {'duration_s':len(a)/SAMPLE_RATE,'peak':max(abs(v) for v in a),
            'rms':math.sqrt(sum(v*v for v in a)/len(a)),
            'clipped_samples':sum(abs(v)>=.995 for v in a)}


def main():
    curation_path=Path(sys.argv[1]);c=json.loads(curation_path.read_text())
    old=PREVIEWS/c['batch'];p=PREVIEWS/('robin-volume-'+datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ'))
    shutil.copytree(old,p,ignore=shutil.ignore_patterns('ecoute-autonome.html'))
    m=json.loads((p/'manifest.json').read_text());changed={'p','b','d','k','s'}
    m.update(source_batch=old.name,method='local_gain_and_s_breath_edit',curation_source=curation_path.name)
    report=[]
    for x in m['samples']:
        x['preserved_approved']=x['id'] not in changed and c['reviews'][x['id']]['status']=='approved'
        if x['id'] not in changed:continue
        original=x['file'];before=metrics(p/original)
        with tempfile.TemporaryDirectory() as tmp:
            source=p/original
            if x['id']=='s':
                # Rebuild from the short original, avoiding repeated time stretching.
                base=p/'s-aligned.mp3'
                if not base.exists():raise ValueError('Original /s/ source missing')
                a=pcm(base);hop=80
                energy=[math.sqrt(sum(v*v for v in a[i:i+hop])/len(a[i:i+hop])) for i in range(0,len(a),hop)]
                active=[i for i,e in enumerate(energy) if e>=max(.00316,max(energy)*.04)]
                if not active:raise ValueError('No audible /s/ source')
                start=max(0,active[0]*.005-.005);end=min(len(a)/SAMPLE_RATE,(active[-1]+1)*.005)
                ratio=(end-start)/.3;tempo=[]
                while ratio<.5:tempo.append('atempo=0.5');ratio/=.5
                tempo.append(f'atempo={ratio:.10f}')
                filters=f'atrim=start={start}:end={end},asetpts=PTS-STARTPTS,'+','.join(tempo)+',apad,atrim=duration=0.3,afade=t=in:d=0.003,afade=t=out:st=0.297:d=0.003'
                source=Path(tmp)/'s-breath.wav'
                subprocess.run(['ffmpeg','-v','error','-i',str(base),'-af',filters,'-ac','1','-ar','44100',str(source)],check=True)
            current=metrics(source)
            # Raise RMS toward 0.12 but retain peak headroom, without a limiter
            # that would flatten stop-consonant transients.
            gain=min(.12/max(current['rms'],1e-9),.80/max(current['peak'],1e-9))
            name='volume-round-'+x['id']+'.mp3';target=p/name
            subprocess.run(['ffmpeg','-v','error','-n','-i',str(source),'-af',f'volume={gain:.10f}',
                            '-ac','1','-ar','44100','-b:a','128k',str(target)],check=True)
        after=metrics(target)
        if after['peak']>.92 or after['clipped_samples']:raise ValueError('Clipping check failed')
        expected=.3 if x['id']=='s' else before['duration_s']
        if abs(after['duration_s']-expected)>.002:raise ValueError('Unexpected duration change')
        notes=[f'Gain local : {20*math.log10(gain):+.1f} dB ; crête décodée {after["peak"]:.3f}, sans échantillon écrêté.',
               'Volume à confirmer à l’écoute sur le même appareil ; aucun nouveau son généré.']
        if x['id']=='s':notes.append('Souffle repris depuis l’original court, silences retirés puis étirement temporel à 0,30 s ; vérifier les artefacts.')
        if x['id']=='k':notes.append('Gain limité par la crête du claquement : le RMS reste faible pour cette brève occlusive. Pas de compression agressive.')
        x.setdefault('variants',[]).insert(0,{'file':original,'label':'volume précédent','duration_s':before['duration_s']})
        x.update(file=name,sha256=hashlib.sha256(target.read_bytes()).hexdigest(),review='pending',status='volume_adjusted_pending_review')
        x['analysis'].update(edited_duration_s=round(after['duration_s'],3),notes=notes,rms=after['rms'],peak=after['peak'])
        report.append({'id':x['id'],'gain_db':round(20*math.log10(gain),2),'before':before,'after':after})
    (p/'volume-assessment.json').write_text(json.dumps(report,indent=2)+'\n')
    (p/'manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
    (p/'previous-curation.json').write_text(curation_path.read_text())
    render(p,m,c['reviews'])
    s=(p/'index.html').read_text().replace('Robin — corrections ciblées','Robin — corrections de volume')
    s=s.replace('Mots français naturels et découpes expérimentales','Corrections locales de volume — aucune nouvelle synthèse')
    for name in set(re.findall(r'<audio[^>]+src="([^"]+)"',s)):
        f=p/name
        if not f.is_file():raise ValueError('Missing playback asset: '+name)
        s=s.replace('src="'+name+'"','src="data:audio/mpeg;base64,'+base64.b64encode(f.read_bytes()).decode()+'"')
    (p/'ecoute-autonome.html').write_text(s)
    for x in m['samples']:
        if x['id'] not in changed and (p/x['file']).read_bytes()!=(old/x['file']).read_bytes():raise ValueError('Preserved sound changed')
        subprocess.run(['ffmpeg','-v','error','-i',str(p/x['file']),'-f','null','-'],check=True,capture_output=True)
    with zipfile.ZipFile(p.with_suffix('.zip'),'x',zipfile.ZIP_DEFLATED) as z:
        for f in p.rglob('*'):
            if f.is_file():z.write(f,arcname=p.name+'/'+str(f.relative_to(p)))
    print(p.resolve())
    print(json.dumps(report,indent=2))


if __name__=='__main__':main()
