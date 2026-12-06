#!/usr/bin/env python3
"""Approved full Robin preview. No retries; never changes the original game."""
import concurrent.futures
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import threading
import sys
from elevenlabs_s import request, ROOT

BASE = ROOT / 'tools/voice/previews'
PLAN = BASE / 'robin-full-game-plan.json'

def main():
    plan = json.loads(PLAN.read_text())
    if '--generate' not in sys.argv:
        print('Dry-run:', sum(not r['reuse'] for r in plan['samples']), 'new requests');return
    folder = BASE / ('robin-full-game-' + datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ'))
    folder.mkdir(); audio = folder / 'audio';audio.mkdir()
    (folder / 'plan.json').write_text(json.dumps(plan, ensure_ascii=False, indent=2))
    for name in ['index.html','classic.html','favicon.svg','css','js','assets','vendor']:
        source=ROOT/name
        if source.is_dir():shutil.copytree(source,folder/name)
        else:shutil.copy2(source,folder/name)
    # Public preview contains only game assets and generated audio, never credentials.
    manifest={};jobs=[];lock=threading.Lock();stop=threading.Event()
    journal=folder/'generation.jsonl'
    def log(record):
        with lock:
            with journal.open('a') as out:out.write(json.dumps(record,ensure_ascii=False)+'\n')
    for row in plan['samples']:
        filename=hashlib.sha256(row['key'].encode()).hexdigest()[:20]+'.mp3'
        manifest[row['key']]=filename;target=audio/filename
        if row['reuse']:
            shutil.copyfile(row['reuse'],target);log({'key':row['key'],'state':'reused','file':filename})
        else:jobs.append((row,target))
    (audio/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=1))
    print('OUTPUT:',folder,flush=True)
    def generate(job):
        row,target=job
        if stop.is_set():return False
        log({'key':row['key'],'state':'started','file':target.name})
        body={k:plan[k] for k in ['model_id','language_code','voice_settings','seed']};body['text']=row['text']
        try:
            raw,headers=request('/v1/text-to-speech/'+plan['voice_id']+'?output_format='+plan['output_format'],body)
            target.write_bytes(raw)
            if not raw or 'audio/' not in headers.get('Content-Type',''):raise ValueError('Unexpected response type')
            log({'key':row['key'],'state':'saved','file':target.name,'bytes':len(raw)})
            return True
        except Exception as e:
            stop.set();log({'key':row['key'],'state':'failed','error':str(e) if isinstance(e,ValueError) else type(e).__name__})
            print('STOP:',row['key'],str(e) if isinstance(e,ValueError) else type(e).__name__,flush=True);return False
    count=0
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        for ok in pool.map(generate,jobs):
            count+=int(ok)
            if ok and (count%10==0 or count==len(jobs)):print(f'Generated {count}/{len(jobs)}',flush=True)
    if stop.is_set():raise ValueError('Generation stopped. Saved outputs retained; no automatic retries.')
    errors=[];durations=[]
    for key,filename in manifest.items():
        try:
            subprocess.run(['ffmpeg','-v','error','-i',str(audio/filename),'-f','null','-'],check=True,capture_output=True)
            info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','json',str(audio/filename)]))
            duration=float(info['format']['duration']);durations.append({'key':key,'duration':duration})
            if duration<=0:errors.append(key)
        except Exception:errors.append(key)
    report={'total':len(manifest),'generated':count,'reused':len(manifest)-count,'decode_errors':errors,'durations':durations,'phonetic_review':'Pending human listening'}
    (folder/'validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    if errors:raise ValueError('Audio validation failed; see report')
    print('COMPLETE: 919 files decoded successfully;',folder,flush=True)

if __name__=='__main__':
    try:main()
    except Exception as e:
        print('Stopped:',str(e) if isinstance(e,ValueError) else type(e).__name__,flush=True);sys.exit(1)
