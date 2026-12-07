#!/usr/bin/env python3
"""Listens to the generated parcours clips with speech recognition (Whisper small, offline) and flags the suspicious ones.

    python3 tools/parcours/voice_check.py                    # every generated clip
    python3 tools/parcours/voice_check.py --missions 1-10    # shared prompts + missions 1-10
    python3 tools/parcours/voice_check.py --keys PN:001,PM:003

For each clip: duration (ffprobe) and what Whisper hears, compared with the text that was sent.
- `heard` below 0.75 similarity (letters only, accents kept) on a sentence, or below 0.5 on a single word -> suspect;
- too short (< 0.3 s) or too slow (more than 0.6 s per character + 1.5 s: hallucination, long silence) -> suspect;
- invented words (PX:) and isolated sounds (PP:) are not judged by recognition (Whisper turns them into real words):
  only their duration is checked; they still need a human ear.
Writes tools/parcours/voice-check.json and prints the suspects. Needs ffmpeg and sherpa-onnx with the Whisper small
model: `bash tools/voice/download_models.sh` puts it in tools/voice/models/sherpa-onnx-whisper-small (once, ≈ 600 MB;
the folder is ignored by git and may be deleted to save space: the script says so when it is missing).
"""
import difflib, json, re, subprocess, sys, unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
MODEL = ROOT / 'tools' / 'voice' / 'models' / 'sherpa-onnx-whisper-small'


DIGITS = {'0': 'zéro', '1': 'un', '2': 'deux', '3': 'trois', '4': 'quatre', '5': 'cinq', '6': 'six', '7': 'sept', '8': 'huit', '9': 'neuf', '10': 'dix'}


def norm(t):
    t = re.sub(r'\b(10|[0-9])\b', lambda m: DIGITS[m.group(1)], t)
    t = t.lower().replace('’', "'").replace('œ', 'oe')
    t = re.sub(r"[^a-zàâäéèêëîïôöùûüç' ]+", ' ', t)
    return re.sub(r'\s+', ' ', t).strip()


def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)],
                         capture_output=True, text=True).stdout.strip()
    return float(out or 0)


def pcm(path):
    import numpy as np
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                         capture_output=True).stdout
    pad = np.zeros(8000, dtype=np.float32)   # 0.5 s of silence each side: without it Whisper drops the last words of short clips
    return np.concatenate([pad, np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768, pad])


def need_model():
    """The speech-recognition model is not in the repository (≈ 600 MB, tools/voice/models/ is ignored by git and may
    have been deleted to save space): say how to get it back instead of a stack trace."""
    files = ['small-encoder.int8.onnx', 'small-decoder.int8.onnx', 'small-tokens.txt']
    missing = [f for f in files if not (MODEL / f).is_file()]
    if missing:
        sys.exit('voice_check.py needs the Whisper small model (speech recognition), which is not on this computer:\n'
                 f'  missing in {MODEL}: {", ".join(missing)}\n'
                 'Download it once (about 600 MB, into tools/voice/models/, ignored by git):\n'
                 '  bash tools/voice/download_models.sh\n'
                 '  pip install -r tools/voice/requirements.txt   # sherpa-onnx, numpy; ffmpeg must be installed too\n'
                 'then run this command again.')
    try:
        import sherpa_onnx  # noqa: F401
    except ImportError:
        sys.exit('voice_check.py needs sherpa-onnx: pip install -r tools/voice/requirements.txt')


def main():
    need_model()
    import sherpa_onnx
    plan = {c['key']: c for c in json.loads((HERE / 'voice-plan.json').read_text())['clips']}
    manifest = json.loads((ROOT / 'audio' / 'parcours' / 'manifest.json').read_text())
    lo, hi = 0, 100
    if '--missions' in sys.argv:
        a, _, b = sys.argv[sys.argv.index('--missions') + 1].partition('-')
        lo, hi = int(a), int(b or a)
    keys = [k for k in manifest if k in plan and (plan[k]['day'] == 0 or lo <= plan[k]['day'] <= hi)]
    if '--keys' in sys.argv:
        keys = [k for k in sys.argv[sys.argv.index('--keys') + 1].split(',') if k in manifest]
    out_path = HERE / 'voice-check.json'
    results = json.loads(out_path.read_text()) if out_path.exists() else {}
    keys = [k for k in keys if '--again' in sys.argv or k not in results or results[k].get('file') != manifest[k]]
    rec = sherpa_onnx.OfflineRecognizer.from_whisper(
        encoder=str(MODEL / 'small-encoder.int8.onnx'), decoder=str(MODEL / 'small-decoder.int8.onnx'),
        tokens=str(MODEL / 'small-tokens.txt'), language='fr', task='transcribe', num_threads=4)
    for i, k in enumerate(keys, 1):
        c, path = plan[k], ROOT / 'audio' / manifest[k]
        d = duration(path)
        r = {'file': manifest[k], 'text': c['text'], 'kind': c['kind'], 'day': c['day'], 'seconds': round(d, 2)}
        problems = []
        if d < 0.3:
            problems.append('too short')
        if d > 0.6 * len(c['text']) + 1.5:
            problems.append('too long')
        if not k.startswith(('PX:', 'PP:', 'RX:', 'RP:')):
            s = rec.create_stream(); s.accept_waveform(16000, pcm(path)); rec.decode_stream(s)
            heard = s.result.text.strip()
            sim = difflib.SequenceMatcher(None, norm(c['text']), norm(heard)).ratio()
            r.update(heard=heard, similarity=round(sim, 2))
            single = len(norm(c['text']).split()) <= 1
            if sim < (0.5 if single else 0.75):
                problems.append(f'heard « {heard} »')
        r['problems'] = problems
        results[k] = r
        if i % 25 == 0 or i == len(keys):
            out_path.write_text(json.dumps(results, ensure_ascii=False, indent=1))
            print(f'{i}/{len(keys)}', flush=True)
    out_path.write_text(json.dumps(results, ensure_ascii=False, indent=1))
    bad = {k: v for k, v in results.items() if v['problems']}
    print(f'{len(results)} clips checked, {len(bad)} suspect')
    for k, v in sorted(bad.items(), key=lambda x: (x[1]['day'], x[0])):
        print(f"  D{v['day']:03d} {k} [{v['kind']}] « {v['text'][:70]} » -> {'; '.join(v['problems'])}")


if __name__ == '__main__':
    main()
