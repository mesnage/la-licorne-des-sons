#!/usr/bin/env python3
"""Acoustic check of the isolated sounds of « La roue des trésors » (owner, 6 Dec: « the nasal vowel an is pronounced
"ane"; it should be an like in "dans" »). numpy / scipy only (no librosa in the sandbox).

For a prompt sentence (« Cherche bien le son, an ! », « Trouve la lettre, a ! », « Où est le son, ca ? ») the sound
after the comma is cut out (pause segmentation: the sentence's comma-separated parts are matched to its voiced
stretches by their longest gaps) and compared, frame by frame, with Guillaume's APPROVED isolated phonemes
(audio/phonemes-guillaume, owner listening 1–2 Dec). Same voice, same microphone chain, so a nearest-neighbour vote
on log-mel cepstra is meaningful:

  vowel    which approved vowel its steady part is nearest to (an / on / in / un / a / o / è …) and by how much;
  tail     voiced frames AFTER the vowel that are nearer the approved [n] / [m] than any vowel (« ane » = an + n):
           a nasal murmur is also checked by its spectrum (energy above 1 kHz collapses against the vowel's);
  length   the voiced length of the cut sound.

    python3 tools/parcours/sound_check.py KEY [KEY…]      # verdicts of recorded clips (audio/parcours/manifest.json)

Imported by training_audit.py, which runs it on every sound prompt of the sound lists and writes the verdicts to
tools/parcours/training-sounds.json (kept in git so the tests can read them without the MP3s).
"""
import json, os, re, subprocess, sys
import numpy as np
from scipy.fft import dct

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SR = 16000
HOP = 160          # 10 ms
WIN = 400          # 25 ms
APPROVED = 'phonemes-guillaume'
VOWEL_REFS = ['a', 'a-back', 'e', 'e-open', 'schwa', 'eu', 'eu-open', 'i', 'o', 'o-open', 'ou', 'u', 'an', 'on', 'in', 'un']
CONS_REFS = ['b', 'ch', 'd', 'f', 'g', 'gn', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'z']
NASAL_CONS = {'n', 'm', 'gn'}
# which approved files count as the same sound (un is said [ɛ̃] by most French speakers today: the owner's own un.mp3
# is approved; in and un are the same family on the doors)
SAME = {'an': {'an'}, 'on': {'on'}, 'in': {'in', 'un'}, 'un': {'un', 'in'}, 'a': {'a', 'a-back'}, 'o': {'o', 'o-open'},
        'i': {'i'}, 'u': {'u'}, 'é': {'e'}, 'è': {'e-open'}, 'e': {'schwa', 'eu', 'eu-open'}, 'ou': {'ou'}}


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def _mel_fb(n_fft=512, n_mels=40, fmin=60, fmax=7600):
    mel = lambda f: 2595 * np.log10(1 + f / 700)
    imel = lambda m: 700 * (10 ** (m / 2595) - 1)
    pts = imel(np.linspace(mel(fmin), mel(fmax), n_mels + 2))
    bins = np.floor((n_fft + 1) * pts / SR).astype(int)
    fb = np.zeros((n_mels, n_fft // 2 + 1))
    for i in range(n_mels):
        a, b, c = bins[i], bins[i + 1], bins[i + 2]
        fb[i, a:b] = (np.arange(a, b) - a) / max(1, b - a)
        fb[i, b:c] = (c - np.arange(b, c)) / max(1, c - b)
    return fb


FB = _mel_fb()
FREQS = np.fft.rfftfreq(512, 1 / SR)


def frames(x):
    x = np.append(x[0], x[1:] - 0.97 * x[:-1])
    n = max(0, (len(x) - WIN) // HOP + 1)
    idx = np.arange(WIN)[None, :] + HOP * np.arange(n)[:, None]
    return x[idx] * np.hamming(WIN)


def features(x, n=12):
    """Per 10 ms frame: MFCC 1–n (shape frames×n), log energy (dB), power spectrum."""
    f = frames(x)
    spec = np.abs(np.fft.rfft(f, 512)) ** 2
    logmel = np.log(spec @ FB.T + 1e-10)
    mfcc = dct(logmel, type=2, axis=1, norm='ortho')[:, 1:n + 1]
    energy = 10 * np.log10(np.sum(f ** 2, axis=1) + 1e-10)
    return mfcc, energy, spec


def voiced_runs(energy, rel=-32, min_gap=8, min_len=4):
    """Stretches louder than `rel` dB under the clip's peak; gaps shorter than `min_gap` frames are bridged."""
    on = energy > energy.max() + rel
    runs, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]:
                j += 1
            runs.append([i, j])
            i = j
        else:
            i += 1
    merged = []
    for r in runs:
        if merged and r[0] - merged[-1][1] < min_gap:
            merged[-1][1] = r[1]
        else:
            merged.append(r)
    return [r for r in merged if r[1] - r[0] >= min_len]


def parts_of(text):
    return [p for p in (s.strip() for s in re.split(r'[,!?.…]+', text)) if p]


def cut(energy, n_parts, index):
    """Frames (a, b) of part `index` of a sentence with `n_parts` comma parts: the n_parts-1 longest pauses split it."""
    runs = voiced_runs(energy)
    if len(runs) < n_parts:
        # the comma was not paused (« Où est le son, ba ? » said in one breath): the last part starts at the deepest
        # dip of the energy in the last 0.6 s of the last stretch
        if index != n_parts - 1 or not runs:
            return None
        a, b = runs[-1]
        lo = max(a + 1, b - 60)
        sm = np.convolve(energy, np.ones(5) / 5, 'same')
        dip = lo + int(np.argmin(sm[lo:b - 8])) if b - 8 > lo else lo
        return (dip, b)
    gaps = sorted(range(len(runs) - 1), key=lambda i: runs[i + 1][0] - runs[i][1], reverse=True)[:n_parts - 1]
    bounds = sorted(gaps)
    groups, start = [], 0
    for g in bounds:
        groups.append((runs[start][0], runs[g][1]))
        start = g + 1
    groups.append((runs[start][0], runs[-1][1]))
    return groups[index]


_refs = {}


def ref(name):
    """Voiced frames (MFCC) of an approved phoneme recording."""
    if name not in _refs:
        x = decode(os.path.join(ROOT, 'audio', APPROVED, name + '.mp3'))
        m, e, _ = features(x)
        keep = e > e.max() - 20
        _refs[name] = m[keep]
    return _refs[name]


def nearest(m, names, k=3):
    """For each frame of m: mean of its k nearest reference frames' distances, per reference (frames × refs)."""
    out = np.zeros((len(m), len(names)))
    for j, n in enumerate(names):
        r = ref(n)
        d = np.sqrt(((m[:, None, :] - r[None, :, :]) ** 2).sum(-1))
        d.sort(axis=1)
        out[:, j] = d[:, :k].mean(1)
    return out


def hf_ratio(spec):
    """dB of energy above 1 kHz against 0–1 kHz, per frame (a nasal murmur [n] has almost nothing above 1 kHz)."""
    lo = spec[:, (FREQS > 80) & (FREQS < 1000)].sum(1) + 1e-10
    hi = spec[:, (FREQS >= 1000) & (FREQS < 5000)].sum(1) + 1e-10
    return 10 * np.log10(hi / lo)


def analyse(x, a, b, expect=None, with_cons=True):
    """Verdict on frames a..b of signal x (its features computed on the whole clip)."""
    mfcc, energy, spec = features(x)
    seg_m, seg_e, seg_s = mfcc[a:b], energy[a:b], spec[a:b]
    loud = seg_e > seg_e.max() - 18
    names = VOWEL_REFS + (CONS_REFS if with_cons else [])
    d = nearest(seg_m, names)
    lab = [names[i] for i in d.argmin(1)]
    vi = [i for i, n in enumerate(names) if n in VOWEL_REFS]
    # the vowel: frames whose best label is a vowel and that are loud (the steady part)
    vow = [t for t in range(len(lab)) if loud[t] and lab[t] in VOWEL_REFS]
    score = {names[j]: float(d[vow, j].mean()) if vow else float(d[loud, j].mean()) for j in vi}
    ranked = sorted(score, key=score.get)
    best = ranked[0]
    # the tail after the last vowel frame: frames nearer [n]/[m] than any vowel, still voiced
    last_v = max(vow) if vow else -1
    tail = [t for t in range(last_v + 1, len(lab)) if lab[t] in NASAL_CONS and seg_e[t] > seg_e.max() - 30]
    hf = hf_ratio(seg_s)
    v_hf = float(np.median(hf[vow])) if vow else None
    t_hf = float(np.median(hf[tail])) if tail else None
    murmur = bool(tail) and len(tail) >= 5 and (t_hf is None or v_hf is None or t_hf < v_hf - 6)
    seq = []
    for t, l in enumerate(lab):
        if not loud[t] and l not in NASAL_CONS:
            continue
        if seq and seq[-1][0] == l:
            seq[-1][1] += 1
        else:
            seq.append([l, 1])
    # the vote of the vowel frames (each frame's nearest approved vowel): the main verdict
    votes = {}
    for t in vow:
        votes[lab[t]] = votes.get(lab[t], 0) + 1
    vote = max(votes, key=votes.get) if votes else best
    out = {'ms': int((b - a) * 10), 'vowel': vote, 'nearest': best, 'votes': votes, 'margin': None, 'ranked': ranked[:4],
           'tail_n_ms': len(tail) * 10, 'murmur': murmur, 'labels': ' '.join(f'{l}×{n}' for l, n in seq if n >= 2)}
    if expect:
        want = SAME.get(expect, {expect})
        good = min(score[n] for n in want if n in score)
        bad = min(score[n] for n in score if n not in want)
        out['margin'] = round(float(bad - good), 2)     # > 0: nearer the expected sound than any other
        out['expected'] = expect
        n = sum(votes.values()) or 1
        out['share'] = round(sum(v for k, v in votes.items() if k in want) / n, 2)   # vowel frames voted for it
        out['ok'] = out['share'] >= 0.5 and out['tail_n_ms'] < 50
    return out


def check_clip(path, text, index=1, expect=None):
    """Cut part `index` of `text` out of the recording at `path` and analyse it."""
    x = decode(path)
    _, energy, _ = features(x)
    parts = parts_of(text)
    ab = cut(energy, len(parts), index)
    if ab is None:
        return {'error': f'{len(voiced_runs(energy))} voiced stretches for {len(parts)} parts'}
    a, b = ab
    r = analyse(x, a, b, expect)
    r['at'] = [round(a / 100, 2), round(b / 100, 2)]
    return r


def check_phoneme(name, expect):
    """An approved phoneme file against the others (sanity: each should be nearest itself)."""
    x = decode(os.path.join(ROOT, 'audio', APPROVED, name + '.mp3'))
    _, e, _ = features(x)
    runs = voiced_runs(e)
    return analyse(x, runs[0][0], runs[-1][1], expect)


if __name__ == '__main__':
    man = json.load(open(os.path.join(ROOT, 'audio', 'parcours', 'manifest.json'), encoding='utf-8'))
    texts = json.load(open(os.path.join(ROOT, 'audio', 'parcours', 'texts.json'), encoding='utf-8'))
    for k in sys.argv[1:]:
        if k.startswith('ph:'):
            print(k, check_phoneme(k[3:], k[3:]))
            continue
        print(k, texts.get(k), check_clip(os.path.join(ROOT, 'audio', man[k]), texts[k], expect=None))


# ---------- context bank: word-final vowels of Guillaume's own word recordings ----------
# The approved phonemes are steady, isolated takes; a sound at the end of a sentence is shorter and falls in pitch.
# The bank holds the last vowel of every Guillaume word recording that ends in a vowel (audio/parcours-mots-guillaume,
# phonemes from segment.py): the same voice in the same position. A cut sound's frames are classified by their
# nearest bank frames (k-NN), words of the item itself excluded.
BANK_CLASS = {'a': 'a', 'i': 'i', 'o': 'o', 'y': 'u', 'u': 'ou', 'e': 'é', 'E': 'è', '2': 'eu', '@': 'eu',
              'A~': 'an', 'O~': 'on', 'E~': 'in'}
CLASS_OF = {'a': 'a', 'i': 'i', 'o': 'o', 'u': 'u', 'é': 'é', 'è': 'è', 'e': 'eu', 'an': 'an', 'en': 'an', 'on': 'on',
            'in': 'in', 'ain': 'in', 'ein': 'in', 'un': 'in', 'ou': 'ou'}
_bank = None


def final_vowel_frames(x):
    mfcc, e, _ = features(x, 20)
    runs = voiced_runs(e)
    if not runs:
        return None
    a, b = runs[-1]
    loud = [t for t in range(a, b) if e[t] > e[a:b].max() - 15]
    if len(loud) < 6:
        return None
    keep = loud[int(len(loud) * 0.45):-2]
    return mfcc[keep] if len(keep) >= 3 else None


def bank():
    """(frames, class labels, word of each frame) of the bank, cached in $TMPDIR."""
    global _bank
    if _bank is not None:
        return _bank
    import tempfile, pickle, hashlib
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from segment import phonemes
    man = {}
    for f in ('audio/manifest.json', 'audio/parcours/manifest.json'):
        p = os.path.join(ROOT, f)
        if os.path.exists(p):
            man.update(json.load(open(p, encoding='utf-8')))
    words = {}
    for k, f in sorted(man.items()):
        if not str(f).startswith('parcours-mots-guillaume/') or not k.startswith(('w:', 'RW:', 'SY:', 'PW:')):
            continue
        w = k.split(':', 1)[1]
        try:
            ph = phonemes(w)
        except Exception:
            ph = None
        if ph and ph[-1] in BANK_CLASS and w not in words and os.path.exists(os.path.join(ROOT, 'audio', f)):
            words[w] = (f, BANK_CLASS[ph[-1]])
    sig = hashlib.sha1(json.dumps(sorted(words.items())).encode()).hexdigest()[:12]
    cache = os.path.join(tempfile.gettempdir(), f'roue-bank20-{sig}.pkl')
    if os.path.exists(cache):
        _bank = pickle.load(open(cache, 'rb'))
        return _bank
    X, Y, W = [], [], []
    for w, (f, c) in words.items():
        fr = final_vowel_frames(decode(os.path.join(ROOT, 'audio', f)))
        if fr is None:
            continue
        X.append(fr); Y += [c] * len(fr); W += [w] * len(fr)
    _bank = (np.concatenate(X), np.array(Y), np.array(W))
    pickle.dump(_bank, open(cache, 'wb'))
    return _bank


def bank_vote(frames_, exclude=(), k=7):
    """Class shares of the frames' k nearest bank frames (words in `exclude` left out)."""
    X, Y, W = bank()
    keep = ~np.isin(W, list(exclude))
    X, Y = X[keep], Y[keep]
    d = ((frames_[:, None, :] - X[None, :, :]) ** 2).sum(-1)
    idx = np.argsort(d, axis=1)[:, :k]
    votes = {}
    for row in idx:
        for c in Y[row]:
            votes[c] = votes.get(c, 0) + 1
    n = sum(votes.values()) or 1
    return {c: round(v / n, 2) for c, v in sorted(votes.items(), key=lambda kv: -kv[1])}


def nucleus(x, a, b, part='end'):
    """The vowel frames of a cut sound: its loud frames, the end of them for a syllable (after the consonant)."""
    mfcc, e, _ = features(x, 20)
    loud = [t for t in range(a, b) if e[t] > e[a:b].max() - 15]
    if part == 'end':
        loud = loud[int(len(loud) * 0.4):-1] or loud
    elif part == 'start':
        loud = loud[:max(3, int(len(loud) * 0.6))]
    return mfcc[loud]


def verdict(path, text, index, expect, part='end', exclude=()):
    """The full verdict of one prompt: cut, bank vote of its vowel, approved-phoneme labels, [n] tail, duration."""
    x = decode(path)
    _, energy, _ = features(x)
    ab = cut(energy, len(parts_of(text)), index)
    if ab is None:
        return {'error': 'cannot cut the sound out of the sentence'}
    a, b = ab
    r = analyse(x, a, b, expect if expect in SAME else None)
    vote = bank_vote(nucleus(x, a, b, part), exclude)
    want = CLASS_OF.get(expect, expect)
    r.update({'at': [round(a / 100, 2), round(b / 100, 2)], 'bank': vote, 'heard_as': next(iter(vote), None),
              'bank_share': vote.get(want, 0.0), 'want': want})
    # either acoustic evidence: the context bank's first class, or most vowel frames nearest the approved phoneme
    r['ok'] = (r['heard_as'] == want or (r.get('share') or 0) >= 0.5) and r['tail_n_ms'] < 60
    return r
