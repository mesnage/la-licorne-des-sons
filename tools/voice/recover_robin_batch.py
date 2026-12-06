#!/usr/bin/env python3
"""Recover already-paid outputs via read-only history requests. NEVER synthesizes."""
import base64
from datetime import datetime, timezone
import json
from pathlib import Path
import sys

from elevenlabs_s import PREVIEWS, request

BATCH = PREVIEWS/'robin-targeted-20261105T081600048484Z'
CACHE = BATCH/'recovery'
PLAN = Path(__file__).with_name('elevenlabs_curated_plan.json')


def main():
    plan=json.loads(PLAN.read_text())
    CACHE.mkdir(exist_ok=True)
    # The first output was saved successfully; reconstruct its response locally.
    first=plan[0]
    initial={'audio_base64':base64.b64encode((BATCH/'raw/word-a-back.mp3').read_bytes()).decode(),
             'alignment':json.loads((BATCH/'timing-a-back.json').read_text())}
    (CACHE/'a-back.json').write_text(json.dumps(initial))
    history_file=CACHE/'history.json'
    if not history_file.exists():
        raw,_=request('/v1/history?page_size=100')
        history_file.write_bytes(raw)
    history=json.loads(history_file.read_text()).get('history',[])
    after=datetime(2026,11,5,8,16,tzinfo=timezone.utc).timestamp()
    details=[]
    for h in history:
        if not after<=h.get('date_unix',0)<=after+180:continue
        ident=h['history_item_id'];cached=CACHE/('detail-'+ident+'.json')
        if not cached.exists():
            raw,_=request('/v1/history/'+ident);cached.write_bytes(raw)
        detail=json.loads(cached.read_text())
        if detail.get('dialogue'):
            if len(detail['dialogue'])!=1:continue
            detail.update(text=detail['dialogue'][0]['text'],voice_id=detail['dialogue'][0]['voice_id'])
        details.append(detail)
    for item in plan[1:]:
        dest=CACHE/(item['id']+'.json')
        if dest.exists():continue
        matches=[h for h in details if h.get('voice_id')=='ZLsOpArVEayz7qulwa9E'
                 and h.get('text')==item['source_word'] and after<=h.get('date_unix',0)<=after+180]
        if len(matches)!=1:raise ValueError(f'Expected exactly one matching history result for {item["id"]}; found {len(matches)}')
        ident=matches[0]['history_item_id']
        detail=matches[0]
        alignments=detail.get('alignments') or {}
        alignment=alignments.get('alignment') or alignments.get('normalized_alignment')
        if alignment is None and 'characters' in alignments:alignment=alignments
        if alignment is None:raise ValueError('History has no usable alignment for '+item['id'])
        audio,_=request('/v1/history/'+ident+'/audio',accept='audio/mpeg')
        if not audio:raise ValueError('Empty history audio')
        response={'audio_base64':base64.b64encode(audio).decode(),'alignment':alignment,
                  'recovered_history_item_id':ident}
        dest.write_text(json.dumps(response))
        print('Recovered '+item['id'],flush=True)
    # Rebuild with the fixed extraction script, replaying only local responses.
    import elevenlabs_targeted as target
    responses={item['source_word']:json.loads((CACHE/(item['id']+'.json')).read_text()) for item in plan}
    def replay(path,body=None,accept=None):
        if not path.startswith('/v1/text-to-speech/') or body is None:
            raise ValueError('Unexpected replay operation')
        return json.dumps(responses[body['text']]).encode(),{'Content-Type':'application/json'}
    target.request=replay
    sys.argv=['elevenlabs_targeted.py','--plan',str(PLAN),'--curation',str(PREVIEWS/'robin-curation-latest.json'),'--generate']
    target.main()


if __name__=='__main__':
    try:main()
    except (ValueError,OSError,KeyError) as error:
        print(f'Error: {error}',file=sys.stderr);sys.exit(1)
