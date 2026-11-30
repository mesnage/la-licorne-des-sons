"""Held sounds and glides made from Robin's approved isolated sounds (review p4, plan item 1). numpy + ffmpeg only.

Used by tools/parcours/stretch_sounds.py (long isolated sounds) and tools/parcours/glides.py (« llllaaaa »). Nothing
here is recorded or sent anywhere: every output is a rearrangement of the approved recordings
(audio/phonemes-robin/<id>.mp3, provenance.json), with a provenance note.

Why not loop the middle of the recording (review p3)? The approved vowels are not sung on one note: i rises from 127
to 216 Hz, u falls from 169 to 97 Hz, a dips then rises. A looped piece of a moving pitch jumps back at every repeat
(+30 % for i, ≈ 40 % for u, measured by the teacher in p4), and r pulsed because its loop kept the trill's energy
bumps. Here a voiced sound is held by pitch-synchronous overlap-add (TD-PSOLA):
1. the pitch is tracked (YIN, 40 ms frames, 5 ms hop) and one mark is placed on each glottal period;
2. the « steady span » is the stretch of at least 60 ms (up to 160 ms) where the pitch moves least, among the loud
   frames (≥ 50 % of the peak level): its median pitch is the note the sound is held on;
3. two-period Hann grains taken from the recording are laid one period of THAT note apart: the spectral envelope (the
   vowel, the consonant) is the recorded one, the pitch is flat, and the grains of the steady span are walked forward
   and back (« ping-pong ») for as long as needed, so there is no loop seam at all (each grain joins its neighbour
   in phase by construction);
4. in the held part every grain is brought to the steady span's median level, so nothing pulses (r).
Voiceless hisses (s, f, ch) have no pitch: their steady span is spread with random 40 ms sine-window grains (constant
power, no periodicity), after the voiced release of the hiss is cut (« chhh-eu »).
A glide (« l~a ») is the held consonant (its onset kept, no release) then the held vowel (no onset, its release kept),
both on ONE note (the vowel's), joined by an equal-power crossfade of 40-60 ms; « l~a-m~a » is two such syllables
with a short pause. Measurements (`measure`) give what the --check tables print: audible duration, the largest pitch
jump between two 10 ms frames, and the level ripple of the held part.
"""
import math
import os
import subprocess

import numpy as np

RATE = 44100
HOP = int(0.005 * RATE)
FRAME = int(0.040 * RATE)
FMIN, FMAX = 70.0, 420.0
VOICELESS = {'ch', 's', 'f'}          # a hiss: no pitch, its voiced tail is a release vowel, cut before holding
VOWELS = {'a', 'a-back', 'i', 'o', 'o-open', 'u', 'ou', 'e', 'e-open', 'schwa', 'eu', 'eu-open', 'on', 'an', 'in', 'un'}


# ---------------------------------------------------------------- input / output
def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)


def encode(y, path, bitrate='128k'):
    y = np.asarray(y, dtype=np.float64)
    peak = float(np.max(np.abs(y))) if len(y) else 0.0
    if peak > 0.98:
        y = y * (0.98 / peak)
    pcm = (np.clip(y, -1, 1) * 32767).round().astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-b:a', bitrate, path],
                   input=pcm, capture_output=True, check=True)


# ---------------------------------------------------------------- analysis
def rms_track(x, win=0.01):
    n = int(win * RATE)
    m = len(x) // n
    if m == 0:
        return np.zeros(0)
    return np.sqrt(np.mean(x[:m * n].reshape(m, n) ** 2, axis=1))


def audible(x, floor=0.15):
    """(start, end) in samples of the part above `floor` of the peak level (10 ms windows): silences left out."""
    r = rms_track(x)
    if not len(r) or r.max() == 0:
        return 0, len(x)
    on = np.where(r >= floor * r.max())[0]
    n = int(0.01 * RATE)
    return int(on[0] * n), int(min(len(x), (on[-1] + 1) * n))


def yin(frame, fmin=FMIN, fmax=FMAX):
    """(f0, aperiodicity) of one frame (YIN, cumulative mean normalised difference)."""
    w = len(frame) // 2
    tmin, tmax = int(RATE / fmax), min(int(RATE / fmin), w)
    if tmax <= tmin + 2:
        return 0.0, 1.0
    a = frame[:w]
    # difference function by FFT: d(t) = sum (a - frame[t:t+w])^2
    taus = np.arange(tmax + 1)
    e0 = np.sum(a * a)
    seg_e = np.array([np.sum(frame[t:t + w] ** 2) for t in taus])
    n = 1 << (len(frame) * 2 - 1).bit_length()
    corr = np.fft.irfft(np.fft.rfft(frame, n) * np.conj(np.fft.rfft(a, n)), n)[:tmax + 1]
    d = e0 + seg_e - 2 * corr
    d[0] = 0
    cm = np.ones_like(d)
    cs = np.cumsum(d[1:])
    cm[1:] = d[1:] * np.arange(1, tmax + 1) / np.maximum(cs, 1e-12)
    below = np.where(cm[tmin:] < 0.15)[0]
    t = tmin + (below[0] if len(below) else int(np.argmin(cm[tmin:])))
    while t + 1 <= tmax and cm[t + 1] < cm[t]:
        t += 1
    off = 0.0
    if tmin < t < tmax:
        p, q, r = cm[t - 1], cm[t], cm[t + 1]
        den = p - 2 * q + r
        off = 0.5 * (p - r) / den if den else 0.0
    return RATE / (t + off), float(cm[t])


def f0_track(x, a=0, b=None):
    """[(centre sample, f0 or 0 when unvoiced, level)] every 5 ms between a and b."""
    b = len(x) if b is None else b
    out = []
    for i in range(max(0, a - FRAME // 2), max(a, b - FRAME // 2), HOP):
        fr = x[i:i + FRAME]
        if len(fr) < FRAME:
            break
        f, ap = yin(fr)
        lvl = float(np.sqrt(np.mean(fr[FRAME // 4: 3 * FRAME // 4] ** 2)))
        out.append((i + FRAME // 2, f if ap < 0.3 else 0.0, lvl))
    return out


def steady_span(track, min_len=0.06, max_len=0.16):
    """The loud stretch (≥ 50 % of the peak level) of 60-160 ms where the pitch moves least: (start, end, note).
    Its median pitch is the note the sound is held on. None when the sound is not voiced."""
    if not track:
        return None
    peak = max(t[2] for t in track) or 1
    ok = [t for t in track if t[1] > 0 and t[2] >= 0.5 * peak]
    if len(ok) < 4:
        return None
    best = None
    lo, hi = int(min_len * RATE / HOP), int(max_len * RATE / HOP)
    for n in range(hi, lo - 1, -1):
        for i in range(0, len(track) - n + 1):
            w = track[i:i + n]
            if any(t[1] <= 0 or t[2] < 0.5 * peak for t in w):
                continue
            f = np.array([t[1] for t in w])
            spread = (f.max() - f.min()) / np.median(f)
            # prefer longer spans unless a shorter one is clearly flatter
            score = spread - 0.02 * (n - lo) / max(1, hi - lo)
            if best is None or score < best[0]:
                best = (score, w[0][0], w[-1][0], float(np.median(f)), spread)
        if best and best[4] <= 0.03:
            break
    if best is None:   # no 60 ms stretch of loud voiced frames: the loudest voiced frames
        f = np.array([t[1] for t in ok])
        return ok[0][0], ok[-1][0], float(np.median(f))
    return best[1], best[2], best[3]


def pitch_marks(x, track, a, b, note=None):
    """One mark per glottal period between a and b: the largest sample within ±20 % of the expected period."""
    if not track:
        return []
    cs = np.array([t[0] for t in track], dtype=float)
    fs = np.array([t[1] for t in track], dtype=float)
    voiced = fs > 0
    if not voiced.any():
        return []
    fs = np.interp(cs, cs[voiced], fs[voiced])
    period = lambda s: RATE / float(np.interp(s, cs, fs))
    # peaks are picked on a smoothed copy (≈ 700 Hz low-pass): the noise of r or v does not move the marks
    k = max(1, int(RATE / 1400))
    x = np.convolve(np.convolve(x, np.ones(k) / k, mode='same'), np.ones(k) / k, mode='same')
    T = period(a)
    a = max(a, int(T))      # a whole period before the first mark (the sound may start at the very first sample)
    m = a + int(np.argmax(x[a:a + int(T)])) if a + int(T) < len(x) else a
    marks = [m]
    while True:
        T = period(marks[-1])
        lo, hi = int(0.8 * T), int(1.2 * T)
        h = int(T / 2)
        c = marks[-1]
        if c + hi + h >= min(b, len(x)) or c - h < 0:
            break
        # the next period starts where the waveform repeats best (correlation with the current period): marks stay in
        # phase even on a noisy sound (r), where the largest peak jumps from one place of the period to another
        ref = x[c - h:c + h]
        best, lag = -2.0, int(T)
        for L in range(lo, hi + 1):
            seg = x[c + L - h:c + L + h]
            den = math.sqrt(float(np.dot(ref, ref)) * float(np.dot(seg, seg))) or 1.0
            v = float(np.dot(ref, seg)) / den
            if v > best:
                best, lag = v, L
        marks.append(c + lag)
    return marks


# ---------------------------------------------------------------- synthesis
def _hann(n):
    return 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(n) / max(1, n - 1))


def _sine(n):
    return np.sin(np.pi * (np.arange(n) + 0.5) / n)


class Sound:
    """An approved isolated sound, analysed once: audible part, hiss cut, steady span, note, pitch marks."""

    def __init__(self, sid, src_dir):
        self.id = sid
        self.path = os.path.join(src_dir, sid + '.mp3')
        x = decode(self.path)
        self.x = x
        a, b = audible(x)
        self.source_audible = (b - a) / RATE
        self.cut = None
        if sid in VOICELESS:
            e = hiss_end(x, a, b)
            if e < b:
                self.cut, b = round((b - e) / RATE, 3), e
        self.a, self.b = a, b
        self.voiced = sid not in VOICELESS
        self.track = f0_track(x, a, b) if self.voiced else []
        span = steady_span(self.track) if self.voiced else None
        if self.voiced and span:
            self.s0, self.s1, self.note = int(span[0]), int(span[1]), span[2]
            self.marks = np.array(pitch_marks(x, self.track, a, b), dtype=int)
        else:
            self.voiced = False
            r = rms_track(x[a:b])
            # the steady span of a hiss: the middle half, where the level is within 6 dB of its peak
            n = int(0.01 * RATE)
            loud = np.where(r >= 0.5 * (r.max() if len(r) else 1))[0]
            s0 = a + (int(loud[0]) * n if len(loud) else (b - a) // 4)
            s1 = a + (int(loud[-1] + 1) * n if len(loud) else 3 * (b - a) // 4)
            if s1 - s0 < int(0.06 * RATE):
                mid = (a + b) // 2
                s0, s1 = max(a, mid - int(0.04 * RATE)), min(b, mid + int(0.04 * RATE))
            self.s0, self.s1, self.note, self.marks = s0, s1, None, np.zeros(0, dtype=int)
        self.level = float(np.sqrt(np.mean(x[self.s0:self.s1] ** 2))) if self.s1 > self.s0 else 0.0

    # -- voiced: TD-PSOLA on one note
    def _grain(self, i):
        m = self.marks
        T = int(m[i + 1] - m[i]) if i + 1 < len(m) else int(m[i] - m[i - 1])
        T = max(T, int(RATE / FMAX))
        lo, hi = m[i] - T, m[i] + T
        if lo < 0 or hi > len(self.x):
            return None, T
        return self.x[lo:hi] * _hann(2 * T), T

    def held(self, seconds, onset=True, release=True, note=None, level=None):
        """The sound held for about `seconds` of sound (its onset and release included when asked), on `note` Hz
        (default: its own steady note), the held part at `level` RMS (default: its own steady level)."""
        if not self.voiced:
            return self._held_hiss(seconds, onset, release, level)
        note = note or self.note
        P = RATE / note
        m = self.marks
        if len(m) < 4:
            raise ValueError(f'{self.id}: too few pitch marks')
        i0 = int(np.searchsorted(m, self.s0))
        i1 = max(i0 + 2, int(np.searchsorted(m, self.s1)))
        i1 = min(i1, len(m) - 2)
        first = int(np.searchsorted(m, self.a + int(0.005 * RATE))) if onset else i0
        last = min(len(m) - 2, int(np.searchsorted(m, self.b - int(0.01 * RATE)))) if release else i1
        first = max(1, min(first, i0))
        last = max(last, i1)
        # the sequence of source marks: onset (in order), the steady span walked forward and back, release (in order)
        lead = list(range(first, i0))
        tail = list(range(i1, last + 1))
        span = list(range(i0, i1))
        # grains laid one period of the note apart: the output length of a sequence is len(seq) * P
        need = max(0, int(round(seconds * RATE / P)) - len(lead) - len(tail))
        hold, k, step = [], 0, 1
        while len(hold) < need:
            hold.append(span[k])
            if not 0 <= k + step < len(span):
                step = -step
            k += step
        # end the ping-pong on the span's last grain so the release follows in order
        if hold and tail:
            back = list(range(hold[-1], i1)) if hold[-1] < i1 else []
            hold += back
        seq = [(i, False) for i in lead] + [(i, True) for i in hold] + [(i, False) for i in tail]
        ref = level if level is not None else self.level
        own = self.level or 1.0
        # every held grain at the median level of the steady span's grains: nothing pulses (r)
        span_lv = [float(np.sqrt(np.mean(g ** 2))) for g, _ in (self._grain(i) for i in span) if g is not None]
        med = float(np.median(span_lv)) if span_lv else 0.0
        out = np.zeros(int(len(seq) * P + 4 * RATE / FMIN) + 10)
        pos = 2 * RATE / FMIN
        for i, is_hold in seq:
            g, T = self._grain(i)
            if g is None:
                pos += P
                continue
            g = g * min(2.0, P / T)                # amplitude kept when grains overlap more or less
            if is_hold and med:
                gl = float(np.sqrt(np.mean(g ** 2))) or med
                g = g * min(2.0, max(0.5, med / gl))
            c = int(round(pos))
            out[c - T:c + T] += g
            pos += P
        y = out[:int(pos + 2 * RATE / FMIN)]
        y = _trim(y)
        y = self._even_level(y, ref / own if ref and own else 1.0, onset, release)
        return y

    def _even_level(self, y, gain, onset, release):
        """Flatten the level ripple of the held part (10 ms RMS smoothed over 30 ms), keeping the onset and the
        release shapes, then scale the whole sound by `gain`."""
        n = int(0.01 * RATE)
        r = rms_track(y, 0.01)
        if len(r) < 6:
            return y * gain
        sm = np.convolve(r, np.ones(3) / 3, mode='same')
        peak = sm.max() or 1.0
        loud = np.where(sm >= 0.5 * peak)[0]
        if not len(loud):
            return y * gain
        lo, hi = loud[0] + (2 if onset else 0), loud[-1] - (2 if release else 0)
        target = float(np.median(sm[lo:hi + 1])) if hi > lo else float(np.median(sm))
        env = np.ones(len(r))
        for k in range(len(r)):
            if lo <= k <= hi and sm[k] > 0:
                env[k] = target / sm[k]
        env = np.clip(env, 0.5, 2.0)
        curve = np.interp(np.arange(len(y)), np.arange(len(env)) * n + n / 2, env)
        return y * curve * gain

    # -- voiceless: random sine-window grains (constant power)
    def _held_hiss(self, seconds, onset, release, level):
        x, a, b, s0, s1 = self.x, self.a, self.b, self.s0, self.s1
        G = int(0.04 * RATE)
        H = G // 2
        rng = np.random.default_rng(sum(map(ord, self.id)))
        head = x[a:s0] if onset else np.zeros(0)
        tail = x[s1:b] if release else np.zeros(0)
        if self.cut and release and len(tail) > int(0.015 * RATE):
            tail = tail.copy()
            k = int(0.015 * RATE)
            tail[-k:] *= np.linspace(1, 0, k)
        need = max(int(0.05 * RATE), int(seconds * RATE) - len(head) - len(tail))
        n = need // H + 2
        mid = np.zeros(n * H + G)
        w = _sine(G)
        for j in range(n):
            p = int(rng.integers(s0, max(s0 + 1, s1 - G)))
            g = x[p:p + G]
            g = g * (self.level / (float(np.sqrt(np.mean(g ** 2))) or 1.0))   # every grain at one level: no pulse
            mid[j * H:j * H + G] += g * w
        mid = mid[H:H + need]
        ref = level if level is not None else self.level
        mid = mid * ((ref / (float(np.sqrt(np.mean(mid ** 2))) or 1.0)))
        k = int(0.02 * RATE)
        y = mid
        if len(head):
            y = join(head, y, min(k, len(head), len(y)), power=True)
        if len(tail):
            y = join(y, tail, min(k, len(tail), len(y)), power=True)
        return y


def hiss_end(x, a, b):
    """For a voiceless hiss: where the hiss gives way to a voiced release (« chhh-eu »), else b."""
    n = int(0.01 * RATE)
    seg = x[a:b]
    m = len(seg) // n
    if m < 6:
        return b
    w = seg[:m * n].reshape(m, n)
    r = np.sqrt(np.mean(w ** 2, axis=1))
    z = np.mean(np.abs(np.diff(np.sign(w), axis=1)) > 0, axis=1)
    hiss = float(np.median(z[:max(3, m // 2)]))
    peak = r.max() or 1
    for i in range(int(m * 0.4), m):
        if z[i] < 0.45 * hiss and r[i] >= 0.3 * peak:   # few crossings with energy: a vowel, not a hiss
            return a + i * n
    return b


def _trim(y, floor=1e-4):
    nz = np.where(np.abs(y) > floor)[0]
    return y[nz[0]:nz[-1] + 1] if len(nz) else y


def join(a, b, n, power=False):
    """a then b overlapped by n samples: raised-cosine crossfade, or equal-power (two different sounds)."""
    n = int(min(n, len(a), len(b)))
    if n <= 0:
        return np.concatenate([a, b])
    t = (np.arange(n) + 0.5) / n
    if power:
        fo, fi = np.cos(t * np.pi / 2), np.sin(t * np.pi / 2)
    else:
        fo, fi = 0.5 + 0.5 * np.cos(np.pi * t), 0.5 - 0.5 * np.cos(np.pi * t)
    return np.concatenate([a[:-n], a[-n:] * fo + b[:n] * fi, b[n:]])


def silence(seconds):
    return np.zeros(int(seconds * RATE))


# ---------------------------------------------------------------- measures (what --check prints)
def measure(y, voiced=True):
    """audible seconds, largest pitch jump between two neighbouring 10 ms frames of the loud voiced part (%),
    pitch range of that part (%), level ripple of the held middle (%: (max-min)/max of the 10 ms level)."""
    a, b = audible(y)
    out = {'audible': round((b - a) / RATE, 3), 'seconds': round(len(y) / RATE, 3)}
    r = rms_track(y[a:b], 0.03)   # 30 ms: at least two periods, so the measure does not follow the glottal pulses
    if len(r) >= 6:
        mid = r[len(r) // 5: len(r) - len(r) // 5]
        out['ripple'] = round(100 * float((mid.max() - mid.min()) / (mid.max() or 1)), 1)
    if voiced:
        # the loud part, 20 ms in from each end (a frame half on silence gives a false pitch)
        edge = int(0.02 * RATE)
        tr = [t for t in f0_track(y, a, b) if a + edge <= t[0] <= b - edge]
        peak = max((t[2] for t in tr), default=0) or 1
        f = [t[1] for t in tr if t[2] >= 0.3 * peak]
        f10 = [x for x in f[::2]]
        jumps = [abs(q - p) / p for p, q in zip(f10, f10[1:]) if p > 0 and q > 0]
        vf = [x for x in f if x > 0]
        out['jump'] = round(100 * max(jumps), 1) if jumps else None
        out['range'] = round(100 * (max(vf) - min(vf)) / float(np.median(vf)), 1) if vf else None
        out['f0'] = round(float(np.median(vf)), 1) if vf else None
    return out


def junction(y, at, voiced_pair=True, win=0.04):
    """Pitch just before and just after a join (median over `win` s on each side): their relative difference (%)."""
    if not voiced_pair:
        return None
    w = int(win * RATE)
    before = [t[1] for t in f0_track(y, max(0, at - w - FRAME), at) if t[1] > 0]
    after = [t[1] for t in f0_track(y, at, min(len(y), at + w + FRAME)) if t[1] > 0]
    if not before or not after:
        return None
    p, q = float(np.median(before[-4:])), float(np.median(after[:4]))
    return round(100 * abs(q - p) / p, 1)
