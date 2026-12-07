#!/usr/bin/env python3
"""Local phoneme audition. Dry-run by default; --generate makes ONE paid request.

Reads only ELEVENLABS_API_KEY from the project's .env.local. No dependencies.
Never updates the game's audio manifest or replaces existing audio.
"""
import argparse
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[2]
CONFIG = Path(__file__).with_name('elevenlabs_s.json')
PREVIEWS = Path(__file__).with_name('previews')
API = 'https://api.elevenlabs.io'
EXPERIMENTS = {
    's': ('s', 'ssssssss'),
    'ch': ('ʃ', 'chhhhhhh'),
    'j': ('ʒ', 'jjjjjjjj'),
    'r': ('ʁ', 'rrrrrrrr'),
    'u': ('y', 'uuuuuuuu'),
}


def api_key():
    """Parse a literal dotenv value without executing shell code or logging it."""
    source = (ROOT / '.env.local').read_text(encoding='utf-8')
    match = re.search(r'^\s*(?:export\s+)?ELEVENLABS_API_KEY\s*=\s*([^\r\n]*)', source, re.M)
    value = match.group(1).strip() if match else ''
    if value.startswith(('"', "'")):
        quote = value[0]
        end = value.find(quote, 1)
        if end < 0:
            raise ValueError('Unclosed API key quote in .env.local')
        value = value[1:end]
    else:
        value = re.split(r'\s+#', value, maxsplit=1)[0].strip()
    if not value:
        raise ValueError('Set ELEVENLABS_API_KEY in .env.local, never in chat.')
    return value


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise ValueError('Refusing API redirect to protect the credential')


def request(path, body=None, accept=None):
    headers = {'xi-api-key': api_key(), 'Accept': accept or ('application/json' if body is None else 'audio/mpeg')}
    data = None
    if body is not None:
        headers['Content-Type'] = 'application/json'
        data = json.dumps(body).encode('utf-8')
    req = urllib.request.Request(API + path, data=data, headers=headers)
    try:
        # No retries: a timeout may already have consumed generation credits.
        with urllib.request.build_opener(NoRedirect).open(req, timeout=120) as response:
            return response.read(), response.headers
    except urllib.error.HTTPError as error:
        # Report only allowlisted error codes/permission names, never raw bodies,
        # provider messages, headers, or any portion of the credential.
        diagnostics = []
        try:
            detail = json.loads(error.read(65536)).get('detail', {})
            if isinstance(detail, dict):
                status = detail.get('status', '')
                if status in {'missing_permissions', 'invalid_api_key', 'payment_required',
                              'quota_exceeded', 'voice_not_found', 'unauthorized',
                              'insufficient_permissions', 'authentication_error'}:
                    diagnostics.append(status)
                message = detail.get('message', '')
                if isinstance(message, str):
                    for permission in ('pronunciation_dictionaries_read',
                                       'pronunciation_dictionaries_write',
                                       'text_to_speech', 'voices_read'):
                        if permission in message:
                            diagnostics.append(permission)
        except (ValueError, OSError, AttributeError):
            pass
        suffix = ' (' + ', '.join(diagnostics) + ')' if diagnostics else ''
        raise ValueError(f'ElevenLabs HTTP {error.code}{suffix}; request not retried.') from None
    except urllib.error.URLError:
        raise ValueError('ElevenLabs connection failed; request not retried.') from None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group()
    action.add_argument('--list-voices', action='store_true', help='Approved read-only API request')
    action.add_argument('--generate', action='store_true', help='Approved single phoneme API request')
    parser.add_argument('--phoneme', choices=EXPERIMENTS, help='Experimental spelling; one selected sound only')
    args = parser.parse_args()
    if args.list_voices:
        raw, _ = request('/v2/voices?page_size=100')
        page = json.loads(raw)
        for voice in page.get('voices', []):
            summary = {k: voice.get(k) for k in ('voice_id', 'name', 'labels')}
            summary['verified_languages'] = sorted({
                language.get('locale') or language.get('language', '')
                for language in voice.get('verified_languages', [])
            })
            print(json.dumps(summary, ensure_ascii=False))
        if page.get('has_more'):
            print('More voices exist; only the first page was requested.')
        return
    config = json.loads(CONFIG.read_text(encoding='utf-8'))
    voice_id = config['voice_id']
    body = {k: config[k] for k in ('text', 'model_id', 'language_code', 'voice_settings', 'seed')}
    sound_id = args.phoneme or 's'
    ipa, spelling = EXPERIMENTS[sound_id]
    if args.phoneme:
        body['text'] = spelling
    if body['text'] not in (spelling, '/s/' if sound_id == 's' else spelling) or body['language_code'] != 'fr':
        raise ValueError('This audition command supports only the configured French experiments.')
    if not args.generate:
        print(json.dumps({'dry_run': True, 'voice_id': voice_id, **body, 'output_format': config['output_format']}, indent=2))
        return
    if not voice_id or not re.fullmatch(r'[A-Za-z0-9_-]+', voice_id):
        raise ValueError('Select a voice_id in tools/voice/elevenlabs_s.json first.')
    PREVIEWS.mkdir(exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    target = PREVIEWS / f'elevenlabs-{sound_id}-{stamp}.mp3'
    path = '/v1/text-to-speech/' + voice_id + '?' + urllib.parse.urlencode({'output_format': config['output_format']})
    raw, headers = request(path, body)
    if not raw or 'audio/' not in headers.get('Content-Type', ''):
        raise ValueError('API returned no audio; request not retried.')
    with target.open('xb') as output:
        output.write(raw)
    metadata = {
        'voice_name': config['voice_name'], 'voice_id': voice_id, **body,
        'output_format': config['output_format'], 'created_at': stamp,
        'sha256': hashlib.sha256(raw).hexdigest(),
        'target_ipa': ipa,
        'review': f'Pending human listening: isolated /{ipa}/, no added vowel, no letter name.',
    }
    target.with_suffix('.json').write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + '\n')
    print(target)


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, KeyError) as error:
        print(f'Error: {error}', file=sys.stderr)
        sys.exit(1)
