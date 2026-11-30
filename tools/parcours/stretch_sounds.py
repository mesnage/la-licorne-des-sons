#!/usr/bin/env python3
"""Long versions of Robin's isolated continuous sounds (review p2, item 4).

    python3 tools/parcours/stretch_sounds.py            # writes audio/phonemes-robin/long/<id>.mp3 + provenance, adds
                                                       # « P:robin:long:<id> » to audio/manifest.json
    python3 tools/parcours/stretch_sounds.py --check    # durations only, writes nothing
    python3 tools/parcours/build_runtime.py             # then: the parcours switches to the long clips it finds

The approved recordings (audio/phonemes-robin/<id>.mp3, provenance.json) last 0.21-0.44 s for most continuous sounds
(r, v, j 0.21 s): too short to « chanter sans s'arrêter ». This tool keeps the onset and the release of each clip as they
are and slows down only its steady middle with ffmpeg `atempo` (time stretching: the pitch and the voice are kept, no
new recording), so that the whole clip lasts at least TARGET seconds. Stops (p, t, k, b, d, g) are never stretched: they
cannot be held. Nothing is sent anywhere; the source files are never changed. Run it on the owner's Mac (same ffmpeg as
the rest of the audio work), listen to `audio/phonemes-robin/long/` once, then rebuild the content.
Needs ffmpeg and ffprobe on the PATH.
"""
import hashlib, json, os, struct, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('PARCOURS_ROOT') or os.path.abspath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(ROOT, 'audio', 'phonemes-robin')
OUT = os.path.join(SRC, 'long')
MANIFEST = os.path.join(ROOT, 'audio', 'manifest.json')
# continuous sounds the parcours plays alone (build_runtime.PH_CLIP / SOUND_CLIP ids); never a stop
CONTINUOUS = ['a', 'i', 'o', 'u', 'ou', 'e', 'e-open', 'schwa', 'eu', 'on', 'an', 'in', 'l', 'r', 'm', 'n', 's', 'z', 'f',
              'v', 'ch', 'j', 'gn']
STOPS = {'p', 't', 'k', 'b', 'd', 'g'}
TARGET = 0.65      # seconds, whole clip (the reviewers asked for ≥ 0.6 s)
RATE = 44100


def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def envelope(path, win=0.01):
    """RMS per 10 ms window of the decoded mono signal."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(RATE), '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    n = len(raw) // 2
    samples = struct.unpack('<%dh' % n, raw[:n * 2])
    step = int(RATE * win)
    env = []
    for i in range(0, n, step):
        chunk = samples[i:i + step]
        env.append((sum(x * x for x in chunk) / max(1, len(chunk))) ** 0.5)
    return env, n / RATE


def steady_part(path):
    """(start, end) in seconds of the voiced part's middle: from 25 % to 75 % of the span above 15 % of the peak."""
    env, total = envelope(path)
    peak = max(env) or 1
    voiced = [i for i, v in enumerate(env) if v >= 0.15 * peak]
    if not voiced:
        return total * 0.25, total * 0.75, total
    a, b = voiced[0] * 0.01, (voiced[-1] + 1) * 0.01
    span = b - a
    return a + 0.25 * span, a + 0.75 * span, total


def tempo_chain(factor):
    """atempo accepts 0.5-2.0 per filter: chain filters for a stronger slow-down."""
    parts = []
    while factor < 0.5:
        parts.append('atempo=0.5')
        factor /= 0.5
    parts.append(f'atempo={factor:.4f}')
    return ','.join(parts)


def stretch(sid, check=False):
    src = os.path.join(SRC, sid + '.mp3')
    if not os.path.exists(src):
        return None
    total = duration(src)
    s0, s1, _ = steady_part(src)
    mid = s1 - s0
    need = TARGET - (total - mid)          # how long the middle must last
    edges = total - mid
    if total >= TARGET or mid <= 0.02:
        factor = 1.0
    else:
        factor = mid / (TARGET - edges)    # < 1 slows down
    info = {'id': sid, 'source': sid + '.mp3', 'source_sha256': hashlib.sha256(open(src, 'rb').read()).hexdigest(),
            'source_seconds': round(total, 3), 'steady': [round(s0, 3), round(s1, 3)]}
    os.makedirs(OUT, exist_ok=True)
    dst = os.path.join(OUT, sid + '.mp3') if not check else os.path.join(OUT, '.check-' + sid + '.mp3')
    for _ in range(5):
        # the encoder and atempo round the length: measure, correct the factor, render again
        graph = (f'[0:a]atrim=0:{s0:.4f},asetpts=PTS-STARTPTS[a];'
                 f'[0:a]atrim={s0:.4f}:{s1:.4f},asetpts=PTS-STARTPTS,{tempo_chain(factor)}[b];'
                 f'[0:a]atrim={s1:.4f},asetpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=0:a=1[out]')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex', graph, '-map', '[out]',
                        '-ar', str(RATE), '-b:a', '128k', dst], check=True)
        got = duration(dst)
        if factor == 1.0 or got >= TARGET - 0.005:
            break
        factor *= max(0.05, got - edges) / (TARGET + 0.01 - edges)
    info['atempo'] = round(factor, 4)
    info['seconds'] = round(got, 3)
    if check:
        os.remove(dst)
    else:
        info['sha256'] = hashlib.sha256(open(dst, 'rb').read()).hexdigest()
    return info


def main():
    check = '--check' in sys.argv
    done = [x for x in (stretch(s, check) for s in CONTINUOUS if s not in STOPS) if x]
    for x in done:
        print(f"{x['id']:7s} {x['source_seconds']:.2f} s -> {x['seconds']:.2f} s (atempo {x['atempo']})")
    short = [x['id'] for x in done if x['seconds'] < 0.6]
    if check:
        return 1 if short else 0
    prov = {'note': ('Time-stretched copies of the approved Robin recordings (../provenance.json): onset and release '
                     'unchanged, steady middle slowed with ffmpeg atempo (pitch kept). No new recording. Made by '
                     'tools/parcours/stretch_sounds.py; pending one human listening pass.'),
            'target_seconds': TARGET, 'files': done}
    json.dump(prov, open(os.path.join(OUT, 'provenance.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    manifest = json.load(open(MANIFEST, encoding='utf-8'))
    for x in done:
        manifest['P:robin:long:' + x['id']] = 'phonemes-robin/long/' + x['id'] + '.mp3'
    open(MANIFEST, 'w', encoding='utf-8').write(json.dumps(manifest, ensure_ascii=False, indent=1) + '\n')
    print(f'{len(done)} long sounds -> audio/phonemes-robin/long/, manifest updated; now run build_runtime.py')
    if short:
        print('still under 0.6 s:', short)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
