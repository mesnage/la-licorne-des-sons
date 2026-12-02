#!/usr/bin/env python3
"""Long versions of Robin's isolated continuous sounds (review p2 item 4; p3 item 3; rebuilt for review p4 item 1a).

    python3 tools/parcours/stretch_sounds.py --check            # renders into a temporary folder, prints the table
    python3 tools/parcours/stretch_sounds.py --check --out DIR  # the same, keeping the files in DIR (to listen)
    python3 tools/parcours/stretch_sounds.py                    # writes audio/phonemes-robin/long/<id>.mp3 + provenance,
                                                               # adds « P:robin:long:<id> » to audio/manifest.json
    python3 tools/parcours/glides.py                            # then the glides (they are made from the same sounds)
    python3 tools/parcours/build_runtime.py && node tools/parcours/offline_files.mjs

Run it on the owner's Mac (python3, numpy, ffmpeg on the PATH). Nothing is recorded or sent: the approved recordings
(audio/phonemes-robin/<id>.mp3, provenance.json) are rearranged, never changed.

Review p4 measured the p3 version (a steady middle slowed and looped) and found pitch jumps at every repeat (i +30 %,
o +25 %, u ≈ 40 %, a 15 %, schwa 11 %) and a pulsing r: the approved vowels are not sung on one note, so a loop of a
moving pitch jumps back. This version holds each sound on ONE note by pitch-synchronous overlap-add (held_audio.py):
the note is the median pitch of the flattest loud stretch of the recording, every period-grain keeps the recorded
spectrum (the vowel itself), grains of that stretch are walked forward and back so there is no seam, and every held
grain has the same level (nothing pulses). Voiceless hisses (s, f, ch) are held with random constant-power grains
after their voiced release is cut. The table prints, for each sound: the audible duration before and after, the note,
the largest pitch jump between two 10 ms frames (target ≤ 5 % for vowels), the pitch range of the held sound and the
level ripple of its middle (30 ms frames; target ≤ 15 % for voiced sounds, r included, ≤ 25 % for hisses). Exit 1 when a
sound misses a target. Stops (p, t, k, b, d, g) are never held.
"""
import hashlib
import json
import os
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import held_audio as H  # noqa: E402

ROOT = os.environ.get('PARCOURS_ROOT') or os.path.abspath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(ROOT, 'audio', 'phonemes-guillaume')  # Dec 1: Guillaume's sounds
OUT = os.path.join(SRC, 'long')
MANIFEST = os.path.join(ROOT, 'audio', 'manifest.json')
# continuous sounds the parcours plays alone (build_runtime.PH_CLIP / SOUND_CLIP ids); never a stop
CONTINUOUS = ['a', 'i', 'o', 'u', 'ou', 'e', 'e-open', 'schwa', 'eu', 'on', 'an', 'in', 'l', 'r', 'm', 'n', 's', 'z', 'f',
              'v', 'ch', 'j', 'gn']
TARGET = 0.70        # seconds of AUDIBLE sound (the reviewers asked for ≥ 0.6 s)
MAX_JUMP = 5.0       # % between two 10 ms frames, vowels (review p4)
MAX_JUMP_CONS = 8.0  # % voiced consonants (r, v, z, j: some noise in the voice)
MAX_RIPPLE = 15.0    # % level ripple of the held middle, voiced sounds (r: « no pulsing »)
MAX_RIPPLE_HISS = 25.0


def make(sid, out_dir):
    """Render one long sound into out_dir; returns its table row (measures and provenance)."""
    src = os.path.join(SRC, sid + '.mp3')
    if not os.path.exists(src):
        return None
    s = H.Sound(sid, SRC)
    y = s.held(TARGET + 0.03)
    y = H.join(H.join(H.silence(0.03), y, 0), H.silence(0.03), 0)
    dst = os.path.join(out_dir, sid + '.mp3')
    H.encode(y, dst)
    m = H.measure(H.decode(dst), s.voiced)
    row = {'id': sid, 'source': sid + '.mp3', 'source_sha256': hashlib.sha256(open(src, 'rb').read()).hexdigest(),
           'source_audible': round(s.source_audible, 3), 'hiss_tail_cut': s.cut,
           'method': 'psola-held' if s.voiced else 'hiss-grains', 'note_hz': round(s.note, 1) if s.note else None,
           'steady_ms': round(1000 * (s.s1 - s.s0) / H.RATE), **m}
    vowel = sid in H.VOWELS
    faults = []
    if m['audible'] < 0.6:
        faults.append('short')
    if s.voiced and (m.get('jump') or 0) > (MAX_JUMP if vowel else MAX_JUMP_CONS):
        faults.append('pitch jump')
    if (m.get('ripple') or 0) > (MAX_RIPPLE if s.voiced else MAX_RIPPLE_HISS):
        faults.append('pulsing')
    row['faults'] = faults
    return row


def table(rows):
    print(f"{'id':7s} {'source':>7s} {'long':>6s} {'note':>6s} {'jump%':>6s} {'range%':>7s} {'ripple%':>8s}  method")
    for x in rows:
        j = '-' if x.get('jump') is None else f"{x['jump']:.1f}"
        r = '-' if x.get('range') is None else f"{x['range']:.1f}"
        note = '-' if not x['note_hz'] else f"{x['note_hz']:.0f}"
        print(f"{x['id']:7s} {x['source_audible']:6.2f}s {x['audible']:5.2f}s {note:>6s} {j:>6s} {r:>7s} {x.get('ripple', 0):8.1f}  "
              f"{x['method']}{' (voiced tail cut: %.2f s)' % x['hiss_tail_cut'] if x['hiss_tail_cut'] else ''}"
              f"{'  <- ' + ', '.join(x['faults']) if x['faults'] else ''}")


def main():
    check = '--check' in sys.argv
    out_dir = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else (tempfile.mkdtemp() if check else OUT)
    os.makedirs(out_dir, exist_ok=True)
    rows = [r for r in (make(s, out_dir) for s in CONTINUOUS) if r]
    table(rows)
    bad = [x['id'] for x in rows if x['faults']]
    print(f'{len(rows)} long sounds in {out_dir}' + (f'; missing a target: {" ".join(bad)}' if bad else '; every target met'))
    if check:
        return 1 if bad else 0
    for x in rows:
        x['sha256'] = hashlib.sha256(open(os.path.join(out_dir, x['id'] + '.mp3'), 'rb').read()).hexdigest()
    prov = {'note': ('Long copies of the approved Guillaume recordings (../provenance.json), made by '
                     'tools/parcours/stretch_sounds.py (review p4): silences left out, the voiced release of a hiss cut, '
                     'each voiced sound held on one note by pitch-synchronous overlap-add of its own period-grains (the '
                     'recorded spectrum, no loop seam, one level), hisses held with random constant-power grains. No new '
                     'recording. Pending one human listening pass.'),
            'target_audible_seconds': TARGET, 'files': rows}
    json.dump(prov, open(os.path.join(out_dir, 'provenance.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    manifest = json.load(open(MANIFEST, encoding='utf-8'))
    for x in rows:
        # Dec 2: the owner wants the short sounds he approved, never a long « aaaaaa »: the long keys play them too
        manifest['P:robin:long:' + x['id']] = 'phonemes-guillaume/' + x['id'] + '.mp3'
    open(MANIFEST, 'w', encoding='utf-8').write(json.dumps(manifest, ensure_ascii=False, indent=1) + '\n')
    print('manifest updated; now run glides.py, build_runtime.py and offline_files.mjs')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
