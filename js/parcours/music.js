/* Paillette 100 jours — procedural music (Web Audio only, no files).
 * Pure part (importable in Node): seven seeded pentatonic world themes, the layer plan (0–8), the arrangement of one
 * loop, Paillette's 5-note motif, which steps keep the music silent. Engine part: createMusic() builds the voice,
 * music and effects buses on a given AudioContext and schedules the loop; nothing plays before arm() (first tap).
 */
import { rng } from './rng.js';

/** Major pentatonic, in semitones above the root. A "degree" is an index into it across octaves (5 = octave). */
export const PENTA = [0, 2, 4, 7, 9];
/** One theme per world, in the order of the 100-mission path (content.worlds). Gentle tempos, child-friendly keys. */
export const WORLD_THEMES = [
  { habitat: 'meadow', root: 67, tempo: 96, meter: 4, swing: 0, seed: 1101, lead: 'pluck', bells: 'bell', bass: 'bass', pad: 'pad' },
  { habitat: 'forest', root: 62, tempo: 84, meter: 4, swing: 0, seed: 2207, lead: 'flute', bells: 'bell', bass: 'bass', pad: 'pad' },
  { habitat: 'jungle', root: 69, tempo: 100, meter: 4, swing: 0, seed: 3313, lead: 'marimba', bells: 'marimba', bass: 'bass', pad: 'pad' },
  { habitat: 'ice', root: 64, tempo: 76, meter: 3, swing: 0, seed: 4421, lead: 'glass', bells: 'glass', bass: 'bass', pad: 'pad' },
  { habitat: 'beach', root: 65, tempo: 88, meter: 4, swing: 1 / 6, seed: 5527, lead: 'pluck', bells: 'steel', bass: 'bass', pad: 'pad' },
  { habitat: 'peluches', root: 60, tempo: 90, meter: 3, swing: 0, seed: 6637, lead: 'musicbox', bells: 'musicbox', bass: 'bass', pad: 'pad' },
  { habitat: 'fairy', root: 70, tempo: 72, meter: 3, swing: 0, seed: 7741, lead: 'flute', bells: 'bell', bass: 'bass', pad: 'pad' }
];
export const LINES = ['pad', 'bass', 'melody', 'bells'];
export const MAX_LAYERS = 8;
export const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);
export const degreeMidi = (root, deg) => root + 12 * Math.floor(deg / 5) + PENTA[((deg % 5) + 5) % 5];
/** Folds a note into the octave starting at `lo` (keeps its pitch class). */
export const fold = (midi, lo) => { let m = midi; while (m >= lo + 12) m -= 12; while (m < lo) m += 12; return m; };
/** Register of each accompaniment line: pad G3–F#4, bass A2–G#3 (still heard on small speakers), bells E5–D#6. */
const REGISTER = { pad: 55, bass: 45, bells: 76 };

/** A world by habitat name or index (0–6); unknown habitats get the meadow theme. */
export function themeDef(world) {
  if (typeof world === 'number') return WORLD_THEMES[((world % 7) + 7) % 7];
  return WORLD_THEMES.find(t => t.habitat === world) || WORLD_THEMES[0];
}

// rhythm cells in eighths, per meter; cadences end a phrase on a long note
const CELLS = { 4: [[2, 2, 2, 2], [1, 1, 2, 2, 2], [2, 1, 1, 2, 2], [3, 1, 2, 2], [2, 2, 4], [1, 1, 1, 1, 2, 2], [2, 2, 2, 1, 1]],
  3: [[2, 2, 2], [1, 1, 2, 2], [2, 1, 1, 2], [3, 1, 2], [4, 2]] };
const CADENCE = { 4: [[2, 2, 4], [4, 4], [2, 6]], 3: [[2, 4], [6], [4, 2]] };
// chord roots (pentatonic index) per bar: phrase 1 ends away from home, phrase 2 comes home
const PROGRESSIONS = [[0, 4, 1, 3, 0, 4, 3, 0], [0, 3, 4, 3, 0, 1, 3, 0], [0, 0, 4, 4, 1, 1, 3, 0], [0, 4, 3, 3, 0, 4, 1, 0]];
const chordSet = r => new Set([r, (r + 2) % 5, (r + 3) % 5]);
const nearestIn = (pos, allowed, lo = 0, hi = 8) => {
  let best = null;
  for (let p = lo; p <= hi; p++) if (allowed(p) && (best === null || Math.abs(p - pos) < Math.abs(best - pos))) best = p;
  return best ?? pos;
};

/** Deterministic 8-bar theme: chords per bar and a melody (degrees, in eighths) with an A A' B A'' shape. */
export function makeTheme(world) {
  const def = themeDef(world), R = rng(def.seed), m = def.meter, barE = m * 2;
  const pickR = list => list[Math.floor(R() * list.length)];
  const chords = pickR(PROGRESSIONS);
  const rhythm = [];
  rhythm[0] = pickR(CELLS[m]); rhythm[1] = pickR(CELLS[m]); rhythm[2] = rhythm[0]; rhythm[3] = pickR(CADENCE[m]);
  rhythm[4] = pickR(CELLS[m]); rhythm[5] = pickR(CELLS[m]); rhythm[6] = rhythm[0]; rhythm[7] = pickR(CADENCE[m]);
  const melody = [];
  let pos = nearestIn(3, p => chordSet(chords[0]).has(p % 5), 2, 6);
  const steps = [-2, -1, -1, 0, 1, 1, 2];
  for (let bar = 0; bar < 8; bar++) {
    if (bar === 6) { // the return: bar 7 sings bar 1 again
      for (const n of melody.filter(n => n.bar === 0)) melody.push({ ...n, bar: 6, t: n.t + 6 * barE });
      pos = melody[melody.length - 1].deg; continue;
    }
    let t = bar * barE;
    rhythm[bar].forEach((d, i) => {
      const last = i === rhythm[bar].length - 1;
      if (i === 0) pos = nearestIn(pos + pickR(steps), p => chordSet(chords[bar]).has(p % 5));
      else pos = Math.max(0, Math.min(8, pos + pickR(steps)));
      if (last && bar === 3) pos = nearestIn(pos, p => [1, 3, 6].includes(p));
      if (last && bar === 7) pos = nearestIn(pos, p => p === 0 || p === 5);
      melody.push({ bar, t, d, deg: pos });
      t += d;
    });
  }
  return { ...def, bars: 8, barBeats: m, chords, melody };
}

/** Which instruments play, and how richly, for a number of layers (0–8). Never more than four lines. */
export function layerPlan(layers) {
  const n = Math.max(0, Math.min(MAX_LAYERS, Math.floor(Number(layers) || 0)));
  return {
    pad: n >= 8 ? 3 : 2,                       // tones per bar
    bass: n >= 5 ? 2 : n >= 1 ? 1 : 0,         // 1 roots, 2 walking
    melody: n >= 7 ? 3 : n >= 3 ? 2 : n >= 2 ? 1 : 0, // 1 first phrase, 2 whole tune, 3 with pick-ups
    bells: n >= 6 ? 2 : n >= 4 ? 1 : 0         // 1 one chime a bar, 2 arpeggios
  };
}
const VEL = { pad: 0.05, bass: 0.16, melody: 0.14, bells: 0.07 };

/** One loop of the theme as note events, in beats (quarter notes): {line, t, d, midi, v}. */
export function arrange(theme, layers) {
  const th = theme.melody ? theme : makeTheme(theme);
  const plan = layerPlan(layers), m = th.barBeats, root = th.root, ev = [];
  const add = (line, t, d, deg, v = VEL[line]) => {
    const midi = degreeMidi(root, deg);
    ev.push({ line, t, d, midi: REGISTER[line] ? fold(midi, REGISTER[line]) : midi, v });
  };
  for (let bar = 0; bar < 8; bar++) {
    const r = th.chords[bar], b0 = bar * m;
    // pad: chord tones an octave below the tune, held for the bar
    [r, r + 2, r + 3].slice(0, plan.pad).forEach(deg => add('pad', b0, m, deg));
    if (plan.bass) {
      add('bass', b0, m === 4 ? 2 : 3, r);
      if (m === 4) add('bass', b0 + 2, 2, r + 3);
      if (plan.bass >= 2) {
        const next = th.chords[(bar + 1) % 8];
        add('bass', b0 + m - 1, 1, next - 1, VEL.bass * 0.8);   // a step below the next root
        if (m === 4) add('bass', b0 + 1, 1, r + 2, VEL.bass * 0.7);
      }
    }
    if (plan.bells) {
      const tones = [r, r + 2, r + 3];
      if (plan.bells >= 2) for (let k = 0; k < m; k++) add('bells', b0 + k + 0.5, 0.5, tones[k % 3]);
      else add('bells', b0 + m - 0.5, 0.5, tones[bar % 3]);
    }
  }
  if (plan.melody) {
    for (const n of th.melody) {
      if (plan.melody === 1 && n.bar >= 4) continue;
      add('melody', n.t / 2, n.d / 2, n.deg);
    }
    if (plan.melody >= 3) for (const bar of [1, 3, 5, 7]) {
      // pick-up notes into the next phrase
      const next = th.melody.find(n => n.bar === (bar + 1) % 8) || th.melody[0];
      add('melody', bar * m + m - 0.5, 0.25, next.deg + 2, VEL.melody * 0.7);
      add('melody', bar * m + m - 0.25, 0.25, next.deg + 1, VEL.melody * 0.7);
    }
  }
  return ev.sort((a, b) => a.t - b.t || LINES.indexOf(a.line) - LINES.indexOf(b.line));
}
/** Beats in one loop. */
export const loopBeats = theme => 8 * (theme.barBeats || themeDef(theme).meter);

/** Paillette's motif (degrees): five notes rising to the octave. */
export const MOTIF = [0, 2, 4, 3, 5];
/** Lantern k (1..n) of a stop plays motif note motifIndex(k, n): the last lantern always plays the resolving note. */
export function motifIndex(k, n) {
  const total = Math.max(1, n), i = Math.max(1, Math.min(total, k));
  return (((i - total + 4) % 5) + 5) % 5;
}
export const motifMidi = (world, i) => degreeMidi(themeDef(world).root, MOTIF[((i % 5) + 5) % 5]);

/** Listening-discrimination items keep the music silent: oral games (F2, any PA item) and the "listen to the
 * voices, then choose" items (F5, F7, F8, STORY); the adult's held-out check too. Elsewhere it is only ducked. */
const QUIET = new Set(['F2', 'F5', 'F7', 'F8', 'STORY', 'HELDOUT']);
export const quietStep = step => !!step && (QUIET.has(step.fmt) || (step.skills || []).includes('PA'));

/** Parents' settings (stored in profile.settings.audio): music off/douce/normale, effects on/off. */
export const MUSIC_LEVELS = { off: 0, douce: 0.11, normale: 0.22 };
export function audioSettings(profile) {
  const a = profile?.settings?.audio || {};
  return { music: a.music in MUSIC_LEVELS ? a.music : 'douce', effects: a.effects !== false };
}
export function saveAudioSettings(store, patch = {}) {
  store.update(p => {
    const cur = audioSettings(p), next = { ...cur, ...patch };
    if (!(next.music in MUSIC_LEVELS)) next.music = cur.music;
    next.effects = next.effects !== false;
    p.settings.audio = next;
  });
  return audioSettings(store.profile);
}

/* ---------------------------------------------------------------- synthesis ---------------------------------------- */
const INSTRUMENTS = {
  pluck: { type: 'triangle', attack: 0.006, decay: 0.5 },
  flute: { type: 'sine', attack: 0.05, hold: true, release: 0.16 },
  bell: { type: 'sine', attack: 0.004, decay: 1.3, partial: [2.76, 0.22] },
  marimba: { type: 'sine', attack: 0.003, decay: 0.38, partial: [4, 0.16] },
  glass: { type: 'sine', attack: 0.01, decay: 1.0, partial: [3.01, 0.12] },
  musicbox: { type: 'sine', attack: 0.003, decay: 0.9, partial: [2, 0.28] },
  steel: { type: 'triangle', attack: 0.004, decay: 0.6, partial: [2, 0.18] },
  pad: { type: 'triangle', attack: 0.35, hold: true, release: 0.7 },
  bass: { type: 'triangle', attack: 0.012, hold: true, release: 0.12 }
};
/** Schedules one note on `dest`; returns its oscillators (so a pause can stop them). */
export function playNote(ctx, dest, inst, midi, when, dur, vel) {
  const I = INSTRUMENTS[inst] || INSTRUMENTS.pluck, f = midiHz(midi), g = ctx.createGain(), oscs = [];
  const end = I.hold ? when + Math.max(dur, I.attack + 0.02) + I.release : when + Math.max(I.decay, Math.min(dur, 1.5));
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vel, when + I.attack);
  if (I.hold) { g.gain.setValueAtTime(vel, when + Math.max(dur, I.attack + 0.02)); g.gain.exponentialRampToValueAtTime(0.0001, end); }
  else g.gain.exponentialRampToValueAtTime(0.0001, end);
  g.connect(dest);
  const osc = (type, freq, gain) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, when);
    if (gain === 1) o.connect(g); else { const pg = ctx.createGain(); pg.gain.value = gain; o.connect(pg); pg.connect(g); }
    o.start(when); o.stop(end + 0.03); oscs.push(o);
  };
  osc(I.type, f, 1);
  if (I.partial) osc('sine', f * I.partial[0], I.partial[1]);
  return oscs;
}
/** Instrument for a line in a theme. */
export const instrumentOf = (theme, line) => line === 'melody' ? theme.lead : theme[line];
/** Converts an event's beat position to seconds (with the beach swing on off-beat eighths). */
export function eventSeconds(theme, t) {
  const beat = 60 / theme.tempo, frac = t - Math.floor(t);
  return (t + (theme.swing && Math.abs(frac - 0.5) < 1e-6 ? theme.swing : 0)) * beat;
}
/** Renders `loops` loops of a theme from `start` (used offline by the browser checks, and by nothing else). */
export function renderLoop(ctx, dest, world, layers, start = 0, loops = 1) {
  const th = makeTheme(world), ev = arrange(th, layers), beats = loopBeats(th), beat = 60 / th.tempo;
  let notes = 0;
  for (let l = 0; l < loops; l++) for (const e of ev) {
    playNote(ctx, dest, instrumentOf(th, e.line), e.midi, start + l * beats * beat + eventSeconds(th, e.t), e.d * beat, e.v); notes++;
  }
  return notes;
}

/* ---------------------------------------------------------------- engine ------------------------------------------- */
const DUCK = 0.25;
/**
 * The mixer and the music player. `context()` returns the shared AudioContext (or null).
 * Buses: master → destination; voice, music and fx → master. Music gain = setting × duck × silence.
 */
export function createMusic({ context = () => null, now = () => Date.now() } = {}) {
  let ctx = null, buses = null, armed = false, paused = false, hidden = false, silenced = false, ducked = false;
  let setting = 'douce', effects = true, theme = null, layers = 0, events = [], playing = false;
  let timer = null, loopStart = 0, cursor = 0, index = 0, live = new Set(), notes = 0, fresh = true;
  const targets = { master: 1, music: 0, fx: 1, voice: 1 };

  function ensure() {
    if (buses) return buses;
    ctx = context();
    if (!ctx) return null;
    const g = v => { const n = ctx.createGain(); n.gain.value = v; return n; };
    buses = { master: g(1), voice: g(1), music: g(0), fx: g(1) };
    buses.master.connect(ctx.destination);
    buses.voice.connect(buses.master); buses.music.connect(buses.master); buses.fx.connect(buses.master);
    return buses;
  }
  function ramp(name, value, tc = 0.08) {
    targets[name] = value;
    if (!ensure()) return;
    const p = buses[name].gain, t = ctx.currentTime;
    try { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.setTargetAtTime(value, t, tc); } catch (e) { p.value = value; }
  }
  const musicTarget = () => (playing && !silenced ? MUSIC_LEVELS[setting] * (ducked ? DUCK : 1) : 0);
  const audible = () => armed && playing && !paused && !hidden && MUSIC_LEVELS[setting] > 0;
  function mix(tc) {
    ramp('master', paused || hidden ? 0 : 1, paused || hidden ? 0.02 : 0.08);
    ramp('fx', effects ? 1 : 0, 0.02);
    ramp('music', musicTarget(), tc ?? (ducked ? 0.05 : 0.3));
  }
  function stopLive() { for (const o of live) { try { o.stop(); } catch (e) { /* already stopped */ } } live.clear(); }
  function seekNextBar() {
    // restart cleanly on the next bar line: no burst of notes that were missed while stopped
    const beat = 60 / theme.tempo, bar = theme.barBeats * beat, t = ctx.currentTime + 0.08;
    const loopLen = loopBeats(theme) * beat;
    const into = ((t - loopStart) % loopLen + loopLen) % loopLen;
    const barAt = Math.ceil(into / bar - 1e-6) * bar;
    loopStart = t - into + (barAt >= loopLen - 1e-6 ? loopLen : 0);
    cursor = barAt >= loopLen - 1e-6 ? 0 : barAt / beat;
    index = events.findIndex(e => e.t >= cursor - 1e-6); if (index < 0) index = events.length;
  }
  function tick() {
    timer = null;
    if (!audible() || !ensure()) return;
    timer = setTimeout(tick, 60);
    if (ctx.state !== 'running') return;   // interrupted (iOS) or suspended: time stands still, nothing piles up
    const beat = 60 / theme.tempo, loopLen = loopBeats(theme), horizon = ctx.currentTime + 0.3;
    if (loopStart + cursor * beat < ctx.currentTime - 0.2) seekNextBar(); // the clock jumped (resumed context)
    for (let guard = 0; guard < 64; guard++) {
      if (index >= events.length) { loopStart += loopLen * beat; cursor = 0; index = 0; continue; }
      const e = events[index], at = loopStart + eventSeconds(theme, e.t);
      if (at > horizon) break;
      cursor = e.t; index++;
      if (silenced || at < ctx.currentTime) continue;  // keep musical time while silent, but make no sound
      for (const o of playNote(ctx, buses.music, instrumentOf(theme, e.line), e.midi, at, e.d * beat, e.v)) {
        live.add(o); notes++; o.onended = () => live.delete(o);
      }
    }
  }
  function run() {
    if (timer !== null || !audible() || !ensure()) return;
    if (fresh) { fresh = false; loopStart = ctx.currentTime + 0.12; cursor = 0; index = 0; } else seekNextBar();
    tick();
  }
  function halt() { if (timer !== null) clearTimeout(timer); timer = null; }

  return {
    /** The buses for voices and effects (null before an AudioContext exists). */
    buses() { return ensure(); },
    /** First user gesture: before it, nothing plays. */
    arm() { if (armed) return; armed = true; mix(); run(); },
    configure({ music, effects: fx } = {}) {
      if (music in MUSIC_LEVELS) setting = music;
      if (fx !== undefined) effects = fx !== false;
      mix(0.2);
      if (audible()) run(); else halt();
    },
    /** Starts (or switches to) a world's theme with a number of layers (0–8). */
    start(world, { layers: n = layers } = {}) {
      const th = makeTheme(world);
      const same = playing && theme && theme.habitat === th.habitat;
      theme = th; layers = Math.max(0, Math.min(MAX_LAYERS, n | 0)); events = arrange(theme, layers); playing = true;
      if (!same) { stopLive(); halt(); fresh = true; }
      mix(0.6); run();
    },
    /** More instruments from the next bar on. */
    setLayers(n) {
      layers = Math.max(0, Math.min(MAX_LAYERS, n | 0));
      if (!theme) return;
      events = arrange(theme, layers);
      index = events.findIndex(e => e.t > cursor + 1e-6); if (index < 0) index = events.length;
    },
    duck(on) { if (ducked === !!on) return; ducked = !!on; mix(); },
    silence(on) { if (silenced === !!on) return; silenced = !!on; if (silenced) stopLive(); mix(silenced ? 0.06 : 0.4); },
    pause() { paused = true; halt(); stopLive(); mix(); },
    resume() { if (!paused) return; paused = false; mix(); run(); },
    /** Page hidden (another app, locked phone): everything quiet until it is visible again. */
    hide(on) { hidden = !!on; if (hidden) { halt(); stopLive(); } mix(); if (!hidden) run(); },
    /** Ends the music (quit, end of mission); the buses stay open for voices and effects. */
    stop({ fade = 0.25 } = {}) {
      playing = false; paused = false; halt(); mix(fade);
      setTimeout(() => { if (!playing) stopLive(); }, fade * 4000);
    },
    get playing() { return playing; },
    state() {
      return { armed, playing, paused, hidden, silenced, ducked, setting, effects, layers, world: theme?.habitat ?? null,
        scheduling: timer !== null, live: live.size, notes, targets: { ...targets }, context: ctx?.state ?? null };
    }
  };
}
