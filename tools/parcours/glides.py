#!/usr/bin/env python3
"""Continuous glides (« llll-aaaa ») assembled from Robin's approved isolated sounds, not read by a TTS (review p4,
plan item 1b).

    python3 tools/parcours/glides.py --check            # renders every glide of the plan into a temporary folder
    python3 tools/parcours/glides.py --check --out DIR  # the same, keeping the files in DIR (to listen)
    python3 tools/parcours/glides.py                    # writes audio/phonemes-robin/glides/*.mp3 + provenance.json and
                                                       # adds « P:robin:glide:<spec> » to audio/manifest.json
    python3 tools/parcours/build_runtime.py && node tools/parcours/offline_files.mjs   # then, as after any audio change

Run it on the owner's Mac after stretch_sounds.py (python3, numpy, ffmpeg on the PATH). Nothing is recorded or sent.

The TTS could not hold a glide: « r~é » was heard « Rê », « f~é » a sigh, « l~o » « l'or », « m~é-m~é » « Mme… »
(review p4: the four glides with é failed). A glide is now made from the approved isolated sounds of its phonemes
(held_audio.py): the first consonant with its onset, held about 0.55 s, then the vowel held 0.6 s with its release, both
on ONE note (the first vowel's) so the voice does not jump, joined by an equal-power crossfade of 50 ms (40-60 asked);
« l~a-m~a » is two such syllables with a 0.3 s pause; « l~u~n » chains three sounds. The glides needed come from
tools/parcours/glides-plan.json, written by build_runtime.py from the models ({l~a}) and the blending items
(content_blend.BLENDS); the build plays « P:robin:glide:<spec> » once this tool has made it (until then the missions
that need it stay locked for the child, like any clip not yet recorded: never a TTS stand-in). The table prints each
glide's sounds, note, length, the pitch difference at each join and the largest pitch jump between two 10 ms frames
(target ≤ 5 %); exit 1 when a glide misses a target.
Review p5: every glide of the plan is assembled, whatever its `source`: the owner compares the assembled file with the
older Robin TTS take (RB:<spec>) by ear and sets `source: tts|assembled` in glides-plan.json; the build plays that one.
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
OUT = os.path.join(SRC, 'glides')
MANIFEST = os.path.join(ROOT, 'audio', 'manifest.json')
PLAN = os.path.join(HERE, 'glides-plan.json')
KEY = 'P:robin:glide:'
CONS_S, VOWEL_S = 0.55, 0.60    # seconds of each held sound (« each sound about 0.6 s », review p2)
XFADE = 0.05                    # equal-power crossfade between two sounds (40-60 ms asked)
PAUSE = 0.30                    # between two held syllables (« llllaaaa… mmmmaaaa »)
MAX_JOIN, MAX_JUMP = 5.0, 5.0   # % pitch difference at a join, largest jump between two 10 ms frames
MAX_JUMP_NOISY = 8.0            # a glide with r, v, z or j (some noise in the voice: the tracker wavers)
NOISY = {'r', 'v', 'z', 'j'}


def file_name(spec_sounds):
    """[[l, a], [m, a]] -> l_a__m_a.mp3 (ASCII, one name per glide)."""
    return '__'.join('_'.join(chunk) for chunk in spec_sounds) + '.mp3'


class Bank:
    def __init__(self):
        self.cache = {}

    def get(self, sid):
        if sid not in self.cache:
            self.cache[sid] = H.Sound(sid, SRC)
        return self.cache[sid]


def assemble(chunks, bank):
    """chunks: [[sound id, …], …] (one list per held syllable). Returns (samples, joins, info)."""
    sounds = [[bank.get(s) for s in c] for c in chunks]
    vowels = [s for c in sounds for s in c if s.id in H.VOWELS]
    note = vowels[0].note if vowels and vowels[0].note else next((s.note for c in sounds for s in c if s.note), None)
    vref = sum(v.level for v in vowels) / len(vowels) if vowels else max(s.level for c in sounds for s in c)
    y, joins, parts = H.np.zeros(0), [], []
    for ci, chunk in enumerate(sounds):
        if ci:
            y = H.np.concatenate([y, H.silence(PAUSE)])
        seg = H.np.zeros(0)
        for k, s in enumerate(chunk):
            first, last = k == 0, k == len(chunk) - 1
            vowel = s.id in H.VOWELS
            # consonants keep their recorded balance with the vowel, within limits (a quiet l is still heard)
            level = vref if vowel else vref * min(0.8, max(0.35, s.level / (vref or 1)))
            piece = s.held(VOWEL_S if vowel else CONS_S, onset=first, release=last, note=note if s.voiced else None, level=level)
            if len(seg):
                n = int(XFADE * H.RATE)
                joins.append((len(y) + len(seg) - n // 2, parts[-1], s.id, parts and bank.get(parts[-1]).voiced and s.voiced))
                seg = H.join(seg, piece, n, power=True)
            else:
                seg = piece
            parts.append(s.id)
        y = H.np.concatenate([y, seg])
    y = H.np.concatenate([H.silence(0.03), y, H.silence(0.03)])
    joins = [(at + int(0.03 * H.RATE), a, b, v) for at, a, b, v in joins]
    return y, joins, {'note_hz': round(note, 1) if note else None}


def main():
    check = '--check' in sys.argv
    out_dir = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else (tempfile.mkdtemp() if check else OUT)
    os.makedirs(out_dir, exist_ok=True)
    plan = json.load(open(PLAN, encoding='utf-8'))
    bank, rows = Bank(), []
    for g in plan['glides']:
        y, joins, info = assemble(g['sounds'], bank)
        name = file_name(g['sounds'])
        dst = os.path.join(out_dir, name)
        H.encode(y, dst)
        yy = H.decode(dst)
        m = H.measure(yy, True)
        at_join = [H.junction(yy, at, v) for at, a, b, v in joins]
        noisy = any(s in NOISY for c in g['sounds'] for s in c)
        faults = []
        if any(j is not None and j > MAX_JOIN for j in at_join):
            faults.append('pitch at a join')
        if (m.get('jump') or 0) > (MAX_JUMP_NOISY if noisy else MAX_JUMP):
            faults.append('pitch jump')
        rows.append({'spec': g['spec'], 'key': KEY + g['spec'], 'file': 'phonemes-guillaume/glides/' + name, 'words': g['words'],
                     'days': g['days'], 'sounds': g['sounds'], **info, 'seconds': m['seconds'], 'audible': m['audible'],
                     'joins': [{'from': a, 'to': b, 'pitch_diff_pct': j} for (at, a, b, v), j in zip(joins, at_join)],
                     'max_jump_pct': m.get('jump'), 'pitch_range_pct': m.get('range'),
                     'sources': {s: hashlib.sha256(open(os.path.join(SRC, s + '.mp3'), 'rb').read()).hexdigest()
                                 for c in g['sounds'] for s in c},
                     'faults': faults, 'source': g.get('source', 'assembled')})
    print(f"{'glide':12s} {'word':10s} {'sounds':16s} {'note':>5s} {'secs':>5s} {'joins %':>12s} {'jump%':>6s}  missions")
    for r in rows:
        js = ' '.join('-' if j['pitch_diff_pct'] is None else f"{j['pitch_diff_pct']:.1f}" for j in r['joins'])
        print(f"{r['spec']:12s} {'/'.join(r['words']):10s} {' | '.join(' '.join(c) for c in r['sounds']):16s} "
              f"{r['note_hz'] or 0:5.0f} {r['seconds']:5.2f} {js:>12s} {r['max_jump_pct'] or 0:6.1f}  {','.join(map(str, r['days']))}"
              f"{'  (the game plays the TTS take)' if r['source'] == 'tts' else ''}{'  <- ' + ', '.join(r['faults']) if r['faults'] else ''}")
    bad = [r['spec'] for r in rows if r['faults']]
    print(f'{len(rows)} glides in {out_dir}' + (f'; missing a target: {" ".join(bad)}' if bad else '; every target met'))
    if check:
        return 1 if bad else 0
    prov = {'note': ('Glides assembled from the approved Guillaume recordings (../provenance.json) by tools/parcours/glides.py '
                     f'(review p4): each sound held by pitch-synchronous overlap-add of its own period-grains, all on the '
                     f'first vowel\'s note, consonant {CONS_S} s with its onset, vowel {VOWEL_S} s with its release, '
                     f'{XFADE * 1000:g} ms equal-power crossfades, {PAUSE} s between held syllables. No new recording, no '
                     'TTS. Pending one human listening pass.'),
            'files': rows}
    json.dump(prov, open(os.path.join(out_dir, 'provenance.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    manifest = json.load(open(MANIFEST, encoding='utf-8'))
    for k in [k for k in manifest if k.startswith(KEY)]:
        del manifest[k]                                  # glides no longer in the plan are dropped
    for r in rows:
        manifest[r['key']] = r['file']
    # Preserve the reviewed replacements when rebuilding synthetic glides.
    overrides = os.path.join(os.path.dirname(MANIFEST), 'voice-provenance.json')
    if os.path.isfile(overrides):
        for key, entry in json.load(open(overrides, encoding='utf-8')).items():
            if key.startswith(KEY) and key in manifest:
                manifest[key] = entry['file']
    open(MANIFEST, 'w', encoding='utf-8').write(json.dumps(manifest, ensure_ascii=False, indent=1) + '\n')
    print('manifest updated; now run build_runtime.py and node tools/parcours/offline_files.mjs')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
