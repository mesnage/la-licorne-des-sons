/* Paillette 100 jours — procedural sound effects and Paillette's "licorne" babble (Web Audio only, never speech).
 * Pure part (importable in Node): the effect recipes, their peak bound (every effect ≤ −12 dBFS), and the babble
 * pattern generator. Player part: createSfx() plays them on the effects bus.
 */
import { rng } from './rng.js';

/** −12 dBFS as a linear amplitude. */
export const PEAK = 0.2512;
/* An effect is a list of partials: {type, f, f2 (glide end), t (start, s), d (length, s), v (peak), filter?}.
 * type 'noise' is white noise; filter {type, f, f2?, q} shapes it (or an oscillator). */
const N = (t, d, v, filter) => ({ type: 'noise', t, d, v, filter });
export const EFFECTS = {
  tap: [{ type: 'sine', f: 660, f2: 990, t: 0, d: 0.09, v: 0.12 }, { type: 'sine', f: 1320, t: 0, d: 0.05, v: 0.05 }],
  right: [{ type: 'triangle', f: 784, t: 0, d: 0.22, v: 0.08 }, { type: 'triangle', f: 988, t: 0.07, d: 0.22, v: 0.08 }, { type: 'triangle', f: 1175, t: 0.14, d: 0.4, v: 0.08 }],
  wrong: [{ type: 'sine', f: 392, f2: 360, t: 0, d: 0.2, v: 0.09 }, { type: 'sine', f: 330, f2: 300, t: 0.17, d: 0.3, v: 0.09 }],
  sparkle: [0, 1, 2, 3, 4].map(i => ({ type: 'sine', f: [1568, 2093, 1760, 2637, 2349][i], t: i * 0.05, d: 0.2, v: 0.05 })),
  lantern: [{ type: 'sine', f: 520, f2: 1040, t: 0, d: 0.3, v: 0.06 }, { type: 'sine', f: 2093, t: 0.12, d: 0.25, v: 0.05 }, { type: 'sine', f: 2637, t: 0.2, d: 0.3, v: 0.04 }],
  chest: [{ type: 'sawtooth', f: 150, f2: 110, t: 0, d: 0.35, v: 0.05, filter: { type: 'lowpass', f: 700, q: 0.7 } },
    ...[523, 659, 784, 1047].map((f, i) => ({ type: 'triangle', f, t: 0.35 + i * 0.09, d: 0.45, v: 0.05 })),
    { type: 'sine', f: 2093, t: 0.75, d: 0.5, v: 0.04 }],
  fanfare: [523, 659, 784, 1047, 784, 1047].map((f, i) => ({ type: 'triangle', f, t: i * 0.13, d: i === 5 ? 0.6 : 0.17, v: 0.09 })),
  quack: [{ type: 'sawtooth', f: 560, f2: 380, t: 0, d: 0.13, v: 0.12, filter: { type: 'bandpass', f: 1100, q: 1.2 } },
    { type: 'square', f: 840, f2: 570, t: 0, d: 0.13, v: 0.06, filter: { type: 'bandpass', f: 1100, q: 1.2 } }],
  prout: [{ type: 'sawtooth', f: 120, f2: 70, t: 0, d: 0.5, v: 0.14, filter: { type: 'lowpass', f: 420, q: 1 } },
    { type: 'square', f: 92, f2: 60, t: 0.05, d: 0.4, v: 0.06, filter: { type: 'lowpass', f: 300, q: 0.7 } }],
  boing: [{ type: 'sine', f: 180, f2: 540, t: 0, d: 0.32, v: 0.15 }, { type: 'sine', f: 540, f2: 300, t: 0.3, d: 0.25, v: 0.08 }],
  pop: [{ type: 'sine', f: 900, f2: 220, t: 0, d: 0.08, v: 0.15 }, N(0, 0.03, 0.05, { type: 'highpass', f: 2000, q: 0.7 })],
  splash: [N(0, 0.35, 0.14, { type: 'highpass', f: 1200, q: 0.7 }), { type: 'sine', f: 1500, f2: 900, t: 0.05, d: 0.08, v: 0.05 }, { type: 'sine', f: 1900, f2: 1100, t: 0.15, d: 0.08, v: 0.04 }],
  hic: [{ type: 'sine', f: 480, f2: 920, t: 0, d: 0.07, v: 0.14 }],
  whoosh: [N(0, 0.7, 0.12, { type: 'bandpass', f: 400, f2: 1800, q: 0.9 })],
  munch: [0, 0.18, 0.36].map(t => N(t, 0.06, 0.12, { type: 'lowpass', f: 2200, q: 0.7 })),
  rain: [0.02, 0.11, 0.19, 0.3, 0.38, 0.5, 0.61, 0.72].map((t, i) => ({ type: 'sine', f: 1800 + (i * 337) % 800, t, d: 0.04, v: 0.04 })),
  slide: [{ type: 'triangle', f: 300, f2: 1200, t: 0, d: 0.6, v: 0.09 }]
};
/** Upper bound of the peak amplitude: the most partials sounding together, at full level. */
export function peakBound(def) {
  let peak = 0;
  for (const a of def) peak = Math.max(peak, def.filter(b => b.t <= a.t + 1e-9 && b.t + b.d > a.t).reduce((s, b) => s + b.v, 0));
  return peak;
}

/* ---------------- Paillette's babble: two oscillators through one band-pass, 3–6 syllables, five moods -------------
 * A single fixed resonance, tracking nothing, cannot make the formant pairs of vowels, so she never says words.
 * Pitches stay in a small creature's chirp band (450–1050 Hz). */
export const MOODS = ['yawn', 'giggle', 'hmm', 'cheer', 'sneeze'];
export const BABBLE_BAND = [450, 1050];
const clampF = f => Math.round(Math.max(BABBLE_BAND[0], Math.min(BABBLE_BAND[1], f)));
export function babblePattern(mood, seed = 1) {
  const R = rng((seed >>> 0) * 31 + MOODS.indexOf(mood) + 7), j = (a = 0.06) => 1 + (R() * 2 - 1) * a, syl = [];
  let t = 0;
  const push = (d, f0, f1, v, gap = 0.04) => { syl.push({ t: +t.toFixed(3), d: +d.toFixed(3), f0: clampF(f0), f1: clampF(f1), v: +v.toFixed(3) }); t += d + gap; };
  let filter;
  if (mood === 'yawn') {
    filter = { f: 1300, q: 0.9 };
    push(0.16 * j(), 620 * j(), 700 * j(), 0.7);
    if (R() < 0.5) push(0.12 * j(), 680 * j(), 720 * j(), 0.6);
    push(0.5 * j(0.1), 740 * j(), 520 * j(), 0.85, 0.06);
    push(0.28 * j(), 520 * j(), 470, 0.45);
  } else if (mood === 'giggle') {
    filter = { f: 2200, q: 1.1 };
    const n = 4 + Math.floor(R() * 3);
    for (let i = 0; i < n; i++) { const f = (i % 2 ? 860 : 940) - i * 18; push(0.075 * j(0.15), f * j(0.03), f * 1.08, 0.8 - i * 0.06, 0.035); }
  } else if (mood === 'hmm') {
    filter = { f: 1100, q: 1.4 };
    push(0.15 * j(), 560 * j(0.03), 560, 0.6, 0.07);
    if (R() < 0.4) push(0.12 * j(), 530 * j(0.03), 530, 0.5, 0.07);
    push(0.15 * j(), 540 * j(0.03), 545, 0.55, 0.08);
    push(0.34 * j(), 560 * j(0.03), 780 * j(0.05), 0.75);
  } else if (mood === 'cheer') {
    filter = { f: 2000, q: 1 };
    const n = 3 + Math.floor(R() * 3), base = 600 * j(0.04);
    for (let i = 0; i < n - 1; i++) push(0.11 * j(0.1), base * (1 + i * 0.16), base * (1 + i * 0.16) * 1.05, 0.7, 0.03);
    push(0.38 * j(0.1), base * (1 + (n - 1) * 0.16), 1040, 0.85);
  } else if (mood === 'sneeze') {
    filter = { f: 1800, q: 0.8 };
    const ahs = 2 + (R() < 0.5 ? 1 : 0);
    for (let i = 0; i < ahs; i++) push(0.2 * j(), (520 + i * 40) * j(0.03), (620 + i * 50) * j(0.03), 0.5 + i * 0.1, 0.12);
    push(0.15 * j(0.05), 1040, 460, 1);
  } else return babblePattern('giggle', seed);
  const total = +(t).toFixed(3);
  return { mood, filter, ratio: 1.5, level: 0.14, syllables: syl, total };
}

/** Small gate shared by every "react to a tap": at most one reaction per `gap` milliseconds. */
export function rateLimiter(gap = 1200, clock = () => Date.now()) {
  let last = -Infinity;
  return {
    /** True (and the gate closes) when a reaction may happen now. */
    allow() { const t = clock(); if (t - last < gap) return false; last = t; return true; },
    /** Would a reaction be allowed now? (does not close the gate) */
    ready() { return clock() - last >= gap; },
    reset() { last = -Infinity; }
  };
}

/* ---------------------------------------------------------------- player ------------------------------------------- */
let noiseBuffer = null;
function noise(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const n = Math.floor(ctx.sampleRate * 0.8), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  let s = 12345;
  for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) >>> 0; d[i] = (s / 4294967296) * 2 - 1; }
  return (noiseBuffer = b);
}
/** Plays an effect recipe on `dest` at `when` (seconds, context time). Returns the sources it started. */
export function renderEffect(ctx, dest, def, when = ctx.currentTime) {
  const started = [];
  for (const p of def) {
    const t = when + p.t, end = t + p.d, g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(p.v, t + Math.min(0.012, p.d / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    let src;
    if (p.type === 'noise') { src = ctx.createBufferSource(); src.buffer = noise(ctx); }
    else { src = ctx.createOscillator(); src.type = p.type; src.frequency.setValueAtTime(p.f, t); if (p.f2) src.frequency.exponentialRampToValueAtTime(p.f2, end); }
    let out = src;
    if (p.filter) {
      const f = ctx.createBiquadFilter(); f.type = p.filter.type; f.Q.value = p.filter.q ?? 0.7;
      f.frequency.setValueAtTime(p.filter.f, t); if (p.filter.f2) f.frequency.exponentialRampToValueAtTime(p.filter.f2, end);
      src.connect(f); out = f;
    }
    out.connect(g); g.connect(dest);
    src.start(t); src.stop(end + 0.03); started.push(src);
  }
  return started;
}
/** Plays a babble pattern: two oscillators (a triangle and a sine a fifth above) into one band-pass, one envelope. */
export function renderBabble(ctx, dest, pattern, when = ctx.currentTime) {
  const a = ctx.createOscillator(), b = ctx.createOscillator(), bg = ctx.createGain(), bp = ctx.createBiquadFilter(), env = ctx.createGain();
  a.type = 'triangle'; b.type = 'sine'; bg.gain.value = 0.5;
  bp.type = 'bandpass'; bp.frequency.value = pattern.filter.f; bp.Q.value = pattern.filter.q;
  a.connect(bp); b.connect(bg); bg.connect(bp); bp.connect(env); env.connect(dest);
  env.gain.setValueAtTime(0.0001, when);
  for (const s of pattern.syllables) {
    const t = when + s.t, e = t + s.d, peak = pattern.level * s.v;
    a.frequency.setValueAtTime(s.f0, t); a.frequency.exponentialRampToValueAtTime(s.f1, e);
    b.frequency.setValueAtTime(s.f0 * pattern.ratio, t); b.frequency.exponentialRampToValueAtTime(s.f1 * pattern.ratio, e);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.025, s.d / 3));
    env.gain.setValueAtTime(peak, Math.max(t + Math.min(0.025, s.d / 3), e - Math.min(0.05, s.d / 3)));
    env.gain.exponentialRampToValueAtTime(0.0001, e);
  }
  const end = when + pattern.total + 0.05;
  a.start(when); b.start(when); a.stop(end); b.stop(end);
  return [a, b];
}
/** A bell note (the motif): sine plus a soft inharmonic partial. */
export const noteRecipe = (hz, v = 0.12) => [{ type: 'sine', f: hz, t: 0, d: 1.1, v }, { type: 'sine', f: hz * 2.76, t: 0, d: 0.4, v: v * 0.25 }];

/** Effects player on a bus. `out()` returns the destination node (the effects bus) or null. */
export function createSfx({ context = () => null, out = () => null, enabled = () => true } = {}) {
  const live = new Set();
  let seed = 1;
  function go(fn) {
    const ctx = context(), dest = out();
    if (!ctx || !dest || !enabled() || ctx.state !== 'running') return false;
    for (const s of fn(ctx, dest)) { live.add(s); s.onended = () => live.delete(s); }
    return true;
  }
  return {
    play(name, delay = 0) { const def = EFFECTS[name]; return !!def && go((ctx, dest) => renderEffect(ctx, dest, def, ctx.currentTime + delay)); },
    babble(mood, delay = 0) { const p = babblePattern(mood, seed++); return go((ctx, dest) => renderBabble(ctx, dest, p, ctx.currentTime + delay)); },
    note(hz, delay = 0) { return go((ctx, dest) => renderEffect(ctx, dest, noteRecipe(hz), ctx.currentTime + delay)); },
    stopAll() { for (const s of live) { try { s.stop(); } catch (e) { /* ended */ } } live.clear(); },
    get live() { return live.size; }
  };
}
