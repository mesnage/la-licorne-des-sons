#!/usr/bin/env python3
"""Apply the user's explicit local duration edits. No network or synthesis."""
import base64
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import zipfile

from elevenlabs_s import PREVIEWS
from elevenlabs_revised import pcm, SAMPLE_RATE
from elevenlabs_targeted import cut, render


def main():
    curation_path=Path(sys.argv[1])
    c=json.loads(curation_path.read_text())
    old=PREVIEWS/c['batch']
    p=PREVIEWS/('robin-durations-'+datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ'))
    shutil.copytree(old,p,ignore=shutil.ignore_patterns('ecoute-autonome.html'))
    m=json.loads((p/'manifest.json').read_text())
    targets={'e':.30,'eu':.30,'ou':.30,'u':.30,'ch':.40,'gn':.30,'s':.30}
    changed=set(targets)|{'l'}
    m['source_batch']=old.name
    m['method']='local_duration_edits_only'
    m['curation_source']=curation_path.name
    for x in m['samples']:
        x['preserved_approved']=c['reviews'][x['id']]['status']=='approved' and x['id'] not in changed
        if x['id'] not in changed:
            continue
        original=x['file'];source=p/original
        duration=len(pcm(source))/SAMPLE_RATE
        previous={'file':original,'label':'avant cet ajustement','duration_s':duration}
        if x['id']=='l':
            v=next(v for v in x['variants'] if v['label']=='tight' and abs(v['duration_s']-.28)<.005)
            x.update(file=v['file'],sha256=hashlib.sha256((p/v['file']).read_bytes()).hexdigest(),review='approved',preserved_approved=True)
            x['analysis'].update(edited_duration_s=v['duration_s'],notes=['Variante tight de 0,28 s choisie explicitement par votre correction.'])
            c['reviews']['l']={'status':'approved','notes':'Variante tight de 0,28 s sélectionnée.'}
        else:
            target=targets[x['id']];name='duration-round-'+x['id']+'.mp3';destination=p/name
            if x['id']=='s':
                ratio=duration/target
                filters=f'atempo={ratio:.10f},apad,atrim=duration={target},afade=t=in:d=0.004,afade=t=out:st={target-.004}:d=0.004'
                subprocess.run(['ffmpeg','-v','error','-n','-i',str(source),'-af',filters,'-ac','1','-ar','44100','-b:a','128k',str(destination)],check=True)
                note='Souffle prolongé localement à 0,30 s par étirement temporel sans changement volontaire de hauteur ; vérifier les éventuels artefacts.'
            else:
                start=(duration-target)/2
                if start<0:raise ValueError('Source shorter than requested duration')
                cut(source,destination,start,start+target)
                note=f'Extrait central de {target:.2f} s selon votre demande, sans nouvelle synthèse.'
            actual=len(pcm(destination))/SAMPLE_RATE
            if abs(actual-target)>.002:raise ValueError('Unexpected decoded duration')
            x.update(file=name,sha256=hashlib.sha256(destination.read_bytes()).hexdigest(),review='pending',status='locally_edited_pending_review')
            x['analysis'].update(edited_duration_s=round(actual,3),notes=[note,'Prononciation à confirmer par écoute ; original conservé.'],phonetic_validity='unverified')
        x.setdefault('variants',[]).insert(0,previous)
    (p/'manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
    (p/'previous-curation.json').write_text(curation_path.read_text())
    render(p,m,c['reviews'])
    s=(p/'index.html').read_text()
    s=s.replace('Robin — corrections ciblées','Robin — ajustements de durée')
    s=s.replace('Mots français naturels et découpes expérimentales','Ajustements locaux selon votre curation — aucune nouvelle synthèse')
    for name in set(re.findall(r'<audio[^>]+src="([^"]+)"',s)):
        f=p/name
        if not f.is_file():raise ValueError('Missing player asset: '+name)
        s=s.replace('src="'+name+'"','src="data:audio/mpeg;base64,'+base64.b64encode(f.read_bytes()).decode()+'"')
    (p/'ecoute-autonome.html').write_text(s)
    for x in m['samples']:
        if x['id'] not in changed and (p/x['file']).read_bytes()!=(old/x['file']).read_bytes():
            raise ValueError('Unexpected change to preserved sample')
        subprocess.run(['ffmpeg','-v','error','-i',str(p/x['file']),'-f','null','-'],check=True,capture_output=True)
    with zipfile.ZipFile(p.with_suffix('.zip'),'x',zipfile.ZIP_DEFLATED) as z:
        for f in p.rglob('*'):
            if f.is_file():z.write(f,arcname=p.name+'/'+str(f.relative_to(p)))
    print(p.resolve())
    print('8 ajustements vérifiés ; 28 autres fichiers inchangés ; aucun appel API.')


if __name__=='__main__':main()
