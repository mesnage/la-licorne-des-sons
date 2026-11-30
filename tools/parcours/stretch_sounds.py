#!/usr/bin/env python3
"""Long versions of Robin's isolated continuous sounds (review p2 item 4, corrected in review p3 item 3).

    python3 tools/parcours/stretch_sounds.py --check    # measures and renders in a temporary folder, prints the table
    python3 tools/parcours/stretch_sounds.py            # writes audio/phonemes-robin/long/<id>.mp3 + provenance, adds
                                                       # « P:robin:long:<id> » to audio/manifest.json
    python3 tools/parcours/build_runtime.py             # then: the parcours switches to the long clips it finds
    node tools/parcours/offline_files.mjs               # and the offline list

The approved recordings (audio/phonemes-robin/<id>.mp3, provenance.json) are too short to « chanter sans s'arrêter »
(r, v, j: 0.21 s). Review p3 found three faults in the first version, fixed here:
1. It measured the FILE (silences included): a, i, o files last 0.60 s, so they were barely slowed and stayed at
   0.27-0.33 s of audible sound. Now only the AUDIBLE part counts (above 15 % of the peak, 10 ms windows): every long
   sound has at least TARGET seconds of audible sound.
2. ch (a voiceless hiss) ended on a voiced release, louder than the hiss (« chhh-eu »). For the voiceless hisses
   (ch, s, f) the clip is cut where the hiss stops (the zero-crossing rate falls while the energy stays: a vowel), with
   a short fade, BEFORE stretching. The cut is reported.
3. r, v and j were slowed ten times (atempo 0.09), which sounds metallic. The steady middle is now slowed at most
   MAX_SLOW (3) times (atempo ≥ 1 / MAX_SLOW, pitch kept); what is still missing is made by repeating that steady middle
   with raised-cosine crossfades (no click, no pitch change). Clips that needed repeats are flagged « loop » in the
   table and in provenance.json: listen to them first, and if they pulse, record them held by Robin instead.
The onset and the release of each sound are kept as recorded. Stops (p, t, k, b, d, g) are never stretched. Nothing is
sent anywhere; the sources are never changed. Run it on the owner's Mac. Needs ffmpeg and ffprobe on the PATH.
"""
import hashlib, json, math, os, struct, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('PARCOURS_ROOT') or os.path.abspath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(ROOT, 'audio', 'phonemes-robin')
OUT = os.path.join(SRC, 'long')
MANIFEST = os.path.join(ROOT, 'audio', 'manifest.json')
# continuous sounds the parcours plays alone (build_runtime.PH_CLIP / SOUND_CLIP ids); never a stop
CONTINUOUS = ['a', 'i', 'o', 'u', 'ou', 'e', 'e-open', 'schwa', 'eu', 'on', 'an', 'in', 'l', 'r', 'm', 'n', 's', 'z', 'f',
              'v', 'ch', 'j', 'gn']
STOPS = {'p', 't', 'k', 'b', 'd', 'g'}
VOICELESS = {'ch', 's', 'f'}   # a hiss: a voiced tail is a release vowel, cut before stretching
TARGET = 0.70       # seconds of AUDIBLE sound (the reviewers asked for ≥ 0.6 s)
MAX_SLOW = 3.0      # the steady middle is slowed at most three times; repeats with crossfades do the rest
XFADE = 0.03        # seconds, raised-cosine crossfade between repeats
PAD = 0.03          # seconds of silence kept before and after
RATE = 44100
WIN = 0.01


def run(args, **kw):
    return subprocess.run(args, capture_output=True, check=True, **kw)


def decode(path):
    raw = run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(RATE), '-f', 's16le', '-']).stdout
    n = len(raw) // 2
    return [x / 32768 for x in struct.unpack('<%dh' % n, raw[:n * 2])]


def encode(samples, path):
    pcm = struct.pack('<%dh' % len(samples), *(max(-32768, min(32767, int(round(x * 32767)))) for x in samples))
    run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-b:a', '128k', path], input=pcm)


def windows(x):
    """(rms, zero-crossing rate) per 10 ms window."""
    step = int(RATE * WIN)
    out = []
    for i in range(0, len(x), step):
        c = x[i:i + step]
        if not c:
            break
        rms = math.sqrt(sum(v * v for v in c) / len(c))
        zcr = sum(1 for a, b in zip(c, c[1:]) if (a < 0) != (b < 0)) / max(1, len(c) - 1)
        out.append((rms, zcr))
    return out


def audible(x):
    """(start, end) in samples of the part above 15 % of the peak (silences and breath left out)."""
    w = windows(x)
    peak = max(r for r, _ in w) or 1
    on = [i for i, (r, _) in enumerate(w) if r >= 0.15 * peak]
    step = int(RATE * WIN)
    return (on[0] * step, min(len(x), (on[-1] + 1) * step)) if on else (0, len(x))


def hiss_end(x, a, b):
    """For a voiceless hiss: where the hiss gives way to a voiced release (« chhh-eu »), else b."""
    step = int(RATE * WIN)
    w = windows(x[a:b])
    if len(w) < 6:
        return b
    peak = max(r for r, _ in w) or 1
    head = sorted(z for _, z in w[:max(3, int(len(w) * 0.5))])
    hiss = head[len(head) // 2]                    # the hiss's own zero-crossing rate (median of the first half)
    for i in range(int(len(w) * 0.4), len(w)):
        r, z = w[i]
        if z < 0.45 * hiss and r >= 0.3 * peak:   # few crossings with energy: a vowel, not a hiss
            return a + i * step
    return b


def fade(seg, n_in=0, n_out=0):
    seg = list(seg)
    for i in range(min(n_in, len(seg))):
        seg[i] *= 0.5 - 0.5 * math.cos(math.pi * i / n_in)
    for i in range(min(n_out, len(seg))):
        seg[-1 - i] *= 0.5 - 0.5 * math.cos(math.pi * i / n_out)
    return seg


def join(a, b, n):
    """a then b, overlapped by n samples with a raised-cosine crossfade."""
    n = min(n, len(a), len(b))
    if n <= 0:
        return a + b
    mix = [a[len(a) - n + i] * (0.5 + 0.5 * math.cos(math.pi * i / n)) + b[i] * (0.5 - 0.5 * math.cos(math.pi * i / n)) for i in range(n)]
    return a[:len(a) - n] + mix + b[n:]


def slow(seg, factor):
    """The segment slowed `factor` times with ffmpeg atempo (pitch kept)."""
    if factor <= 1.0:
        return seg
    with tempfile.TemporaryDirectory() as t:
        src, dst = os.path.join(t, 'a.wav'), os.path.join(t, 'b.wav')
        pcm = struct.pack('<%dh' % len(seg), *(max(-32768, min(32767, int(round(v * 32767)))) for v in seg))
        run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-', src], input=pcm)
        tempo, chain = 1 / factor, []
        while tempo < 0.5:                     # atempo takes 0.5-2.0 per filter
            chain.append('atempo=0.5'); tempo /= 0.5
        chain.append(f'atempo={tempo:.4f}')
        run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter:a', ','.join(chain), dst])
        return decode(dst)


def lengthen(sid, dst):
    src = os.path.join(SRC, sid + '.mp3')
    if not os.path.exists(src):
        return None
    x = decode(src)
    a, b = audible(x)
    src_audible = (b - a) / RATE
    cut = None
    if sid in VOICELESS:
        e = hiss_end(x, a, b)
        if e < b:
            cut, b = round((b - e) / RATE, 3), e
    span = b - a
    s0, s1 = a + span // 4, a + 3 * span // 4               # the steady middle
    onset, mid, release = x[a:s0], x[s0:s1], fade(x[s1:b], n_out=int(0.015 * RATE) if cut else 0)
    need = int(TARGET * RATE) - len(onset) - len(release)   # how long the middle must last
    factor, loops, method = 1.0, 0, 'kept'
    if len(mid) < need and len(mid) > int(0.02 * RATE):
        factor = min(MAX_SLOW, need / len(mid))
        mid = slow(mid, factor)
        method = 'slowed'
        n = int(XFADE * RATE)
        unit = mid
        while len(mid) < need:                 # repeats of the steady middle, crossfaded
            mid = join(mid, unit, n)
            loops += 1
        mid = mid[:max(need, len(unit))]       # no longer than needed (the release follows with a crossfade)
        if loops:
            method = 'loop'
    pad = [0.0] * int(PAD * RATE)
    n = int(0.01 * RATE)
    y = pad + join(join(onset, mid, n), release, n) + pad
    peak = max(abs(v) for v in y) or 1
    if peak > 0.99:
        y = [v * 0.99 / peak for v in y]
    encode(y, dst)
    yy = decode(dst)
    p, q = audible(yy)
    return {'id': sid, 'source': sid + '.mp3', 'source_sha256': hashlib.sha256(open(src, 'rb').read()).hexdigest(),
            'source_audible': round(src_audible, 3), 'hiss_tail_cut': cut, 'method': method,
            'slowed': round(factor, 2), 'repeats': loops, 'audible': round((q - p) / RATE, 3),
            'seconds': round(len(yy) / RATE, 3)}


def main():
    check = '--check' in sys.argv
    tmp = tempfile.mkdtemp()
    if not check:
        os.makedirs(OUT, exist_ok=True)
    done = []
    for s in CONTINUOUS:
        if s in STOPS:
            continue
        dst = os.path.join(tmp if check else OUT, s + '.mp3')
        info = lengthen(s, dst)
        if info:
            if not check:
                info['sha256'] = hashlib.sha256(open(dst, 'rb').read()).hexdigest()
            done.append(info)
    print(f"{'id':7s} {'source':>8s} {'long':>6s}  method")
    for x in done:
        flag = '  <- listen first' if x['method'] == 'loop' or x['hiss_tail_cut'] else ''
        print(f"{x['id']:7s} {x['source_audible']:7.2f}s {x['audible']:5.2f}s  {x['method']} x{x['slowed']}"
              f"{' + %d repeats' % x['repeats'] if x['repeats'] else ''}"
              f"{' (voiced tail cut: %.2f s)' % x['hiss_tail_cut'] if x['hiss_tail_cut'] else ''}{flag}")
    short = [x['id'] for x in done if x['audible'] < 0.6]
    loops = [x['id'] for x in done if x['method'] == 'loop']
    if loops:
        print('made with repeats (listen; if they pulse, record them held):', ' '.join(loops))
    if check:
        return 1 if short else 0
    prov = {'note': ('Lengthened copies of the approved Robin recordings (../provenance.json): silences left out, the '
                     'voiced release of a hiss cut, onset and release kept, the steady middle slowed at most '
                     f'{MAX_SLOW:g} times with ffmpeg atempo (pitch kept) and repeated with {XFADE * 1000:g} ms raised-cosine '
                     'crossfades when still short. No new recording. Made by tools/parcours/stretch_sounds.py (review p3); '
                     'pending one human listening pass, « loop » clips first.'),
            'target_audible_seconds': TARGET, 'files': done}
    json.dump(prov, open(os.path.join(OUT, 'provenance.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    manifest = json.load(open(MANIFEST, encoding='utf-8'))
    for x in done:
        manifest['P:robin:long:' + x['id']] = 'phonemes-robin/long/' + x['id'] + '.mp3'
    open(MANIFEST, 'w', encoding='utf-8').write(json.dumps(manifest, ensure_ascii=False, indent=1) + '\n')
    print(f'{len(done)} long sounds -> audio/phonemes-robin/long/, manifest updated; now run build_runtime.py and offline_files.mjs')
    if short:
        print('still under 0.6 s of audible sound:', short)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
