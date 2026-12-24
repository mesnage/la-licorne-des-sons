/* Comic beats and tap reactions for the painted scene.
 * Pure part (importable in Node): the pool of beats with their sound cues and habitats, the rotation rule (never the
 * same beat within five missions) and the order of Paillette's tap reactions.
 * Scene part: createBeats() animates them on Paillette and Momo with a handful of flat-colour nodes, on the scene
 * clock (pause freezes them). Under reduced motion nothing moves: the host only plays a giggle.
 */
/** Sound cues are [seconds, 'sfx'|'babble', name]; the host plays them (it owns the audio). */
export const GAGS = [
  { id: 'prout', d: 2.2, cues: [[0.38, 'sfx', 'prout'], [0.95, 'babble', 'giggle']] },
  { id: 'rainbow', d: 2.6, cues: [[0.2, 'sfx', 'slide'], [1.1, 'babble', 'cheer']] },
  { id: 'boing', d: 2.4, cues: [[0, 'sfx', 'boing'], [0.6, 'sfx', 'boing'], [1.2, 'sfx', 'boing'], [1.85, 'babble', 'giggle']] },
  { id: 'hat', d: 2.6, cues: [[0.1, 'sfx', 'pop'], [1.45, 'sfx', 'sparkle'], [1.75, 'babble', 'giggle']] },
  { id: 'butterfly', d: 3, cues: [[1.15, 'babble', 'hmm'], [1.85, 'babble', 'sneeze']], not: ['ice', 'moon'] },
  { id: 'crown', d: 2.4, cues: [[0.4, 'sfx', 'sparkle'], [0.65, 'babble', 'cheer']], only: ['meadow', 'forest', 'jungle', 'fairy'] },
  { id: 'splash', d: 2.2, cues: [[0.75, 'sfx', 'splash'], [1.15, 'babble', 'giggle']], not: ['peluches', 'moon', 'clouds'] },
  { id: 'bubble', d: 2.8, cues: [[0.2, 'sfx', 'slide'], [2, 'sfx', 'pop'], [2.3, 'babble', 'giggle']], only: ['ice', 'clouds', 'fairy', 'beach', 'reef'] },
  { id: 'moonhop', d: 2.6, cues: [[0, 'sfx', 'boing'], [1.2, 'sfx', 'boing'], [2.1, 'babble', 'giggle']], only: ['moon'] },
  { id: 'sneeze', d: 2, cues: [[0.12, 'babble', 'sneeze'], [1.5, 'babble', 'giggle']] },
  { id: 'hiccups', d: 2.4, cues: [[0.3, 'sfx', 'hic'], [1, 'sfx', 'hic'], [1.7, 'sfx', 'hic'], [2.05, 'babble', 'giggle']] },
  { id: 'trip', d: 2.6, cues: [[0.35, 'sfx', 'boing'], [1, 'babble', 'hmm'], [1.95, 'babble', 'giggle']] },
  { id: 'momo-sneeze', d: 2.2, cues: [[0.7, 'sfx', 'quack'], [1, 'babble', 'giggle']] },
  { id: 'wave', d: 2.2, cues: [[0.3, 'babble', 'cheer']] },
  { id: 'wind', d: 2.4, cues: [[0, 'sfx', 'whoosh'], [1.2, 'babble', 'hmm']], not: ['peluches', 'moon'] },
  { id: 'raincloud', d: 3, cues: [[0.3, 'sfx', 'rain'], [1.1, 'sfx', 'rain'], [1.4, 'babble', 'hmm'], [2.1, 'babble', 'giggle']], not: ['peluches'] },
  { id: 'strawberry', d: 2.6, cues: [[1.05, 'sfx', 'munch'], [1.8, 'babble', 'cheer']] },
  { id: 'piggyback', d: 2.8, cues: [[0.3, 'sfx', 'quack'], [0.9, 'babble', 'giggle']] },
  { id: 'dance', d: 2.4, cues: [[0.2, 'babble', 'cheer'], [0.85, 'sfx', 'sparkle']] }
];
export const GAG_IDS = GAGS.map(g => g.id);
export const gagById = id => GAGS.find(g => g.id === id) || null;
export const fitsHabitat = (g, habitat) => (!g.only || g.only.includes(habitat)) && !(g.not || []).includes(habitat);
/** Under reduced motion a beat is only a giggle. */
export const REDUCED_CUES = [[0.1, 'babble', 'giggle']];
/** How many missions a beat stays out of the pool after it played. */
export const GAG_GAP = 5;

const mix = (a, b) => { let h = (a ^ 0x9e3779b9) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0; h = Math.imul(h ^ b ^ (h >>> 13), 0xc2b2ae35) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
/**
 * The beat for the next mission: one that fits the world and is not among the last five played. Deterministic for a
 * given history, habitat and seed (a reloaded mission keeps its beat).
 */
export function nextGag(history = [], { habitat = 'meadow', seed = 1 } = {}) {
  const recent = new Set(history.slice(-GAG_GAP));
  const fits = GAGS.filter(g => fitsHabitat(g, habitat));
  let pool = fits.filter(g => !recent.has(g.id));
  if (!pool.length) pool = fits.filter(g => g.id !== history[history.length - 1]);
  return pool[mix(seed >>> 0, history.length) % pool.length].id;
}
/** Paillette's tap reactions, in turn so two taps in a row never look the same. */
export const REACTIONS = ['giggle', 'hmm', 'cheer', 'sneeze', 'yawn'];
export const reactionFor = n => REACTIONS[((n % REACTIONS.length) + REACTIONS.length) % REACTIONS.length];
/** The babble mood each reaction speaks (Momo quacks, animals just hop). */
export const REACTION_SOUND = { giggle: ['babble', 'giggle'], hmm: ['babble', 'hmm'], cheer: ['babble', 'cheer'], sneeze: ['babble', 'sneeze'], yawn: ['babble', 'yawn'], momo: ['sfx', 'quack'], animal: ['sfx', 'boing'] };

/* ------------------------------------------------------------------ scene part ----------------------------------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = v => v * v * (3 - 2 * v);
const bump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((t - a) / (b - a) * Math.PI));
const win = (t, a, b, f = 0.12) => clamp((t - a) / f) * clamp((b - t) / f);
const r1 = n => Math.round(n * 10) / 10;
const PASTEL = ['#f2cae0', '#c7c8ee', '#bde3df', '#fbe3b0', '#f6c9c0'];
const RAINBOW = ['#f2a9b8', '#f6cf8a', '#a9d6c9', '#b9b0e6'];
const star = (q = 6) => { let d = ''; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - 1.571, rr = i % 2 ? q * 0.45 : q; d += `${i ? 'L' : 'M'}${r1(Math.cos(a) * rr)} ${r1(Math.sin(a) * rr)}`; } return d + 'Z'; };

/**
 * `uni`/`pal` are the rigs from preview.js (with `head`, `b` groups); `stage` is a group in world coordinates in
 * front of the characters; `anchor(who)` returns {x, y, s, dir} (feet, scale, facing) in world coordinates.
 */
export function createBeats({ el, stage, uni, pal, anchor, burst = () => {}, wave = () => {}, reduced = false }) {
  let gag = null, react = null, momo = null, count = 0;
  const nodes = new Set();
  const add = (tag, attrs, parent) => { const n = el(tag, attrs, parent); nodes.add(n); return n; };
  const drop = list => { for (const n of list) { n.remove(); nodes.delete(n); } };
  // props that ride on Paillette's head or Momo's head follow every bob and tilt
  const uniHead = el('g', {}, uni.head), palHead = el('g', {}, pal.head);

  const SETUP = {
    prout() { return { puffs: [] }; },
    rainbow(s, a) { const g = add('g', { opacity: 0 }, stage), x0 = a.x + 50 * a.dir, x1 = a.x + 430 * a.dir, h = 96;
      RAINBOW.forEach((c, i) => add('path', { d: `M${r1(x0)} ${r1(a.y + 4)}Q${r1((x0 + x1) / 2)} ${r1(a.y - h * 2 + i * 14)} ${r1(x1)} ${r1(a.y + 4)}`, fill: 'none', stroke: c, 'stroke-width': 12, 'stroke-linecap': 'round' }, g));
      return { g, x0, x1, h }; },
    hat() { const g = add('g', { transform: 'translate(46 -150) scale(0)' }, uniHead);
      add('ellipse', { cx: 0, cy: 0, rx: 26, ry: 6, fill: '#3b3550' }, g); add('path', { d: 'M-15 0V-30Q0-35 15-30V0Z', fill: '#4a4366' }, g); add('path', { d: 'M-15-7H15V-1H-15Z', fill: '#e59aa4' }, g);
      return { g }; },
    butterfly(s, a) { const g = add('g', {}, stage), wl = add('ellipse', { cx: -6, cy: 0, rx: 8, ry: 11, fill: '#f6cf8a' }, g), wr = add('ellipse', { cx: 6, cy: 0, rx: 8, ry: 11, fill: '#f2a9b8' }, g);
      add('ellipse', { cx: 0, cy: 0, rx: 2.2, ry: 8, fill: '#5c4a5a' }, g); return { g, wl, wr, from: { x: a.x + 260 * a.dir, y: a.y - 300 * a.s } }; },
    crown() { const g = add('g', { transform: 'translate(40 -150)' }, uniHead);
      [-24, -12, 0, 12, 24].forEach((x, i) => add('circle', { cx: x, cy: Math.abs(x) * 0.18, r: 6.5, fill: ['#f2a9b8', '#fbf3e4', '#f6cf8a', '#fbf3e4', '#b9b0e6'][i] }, g));
      return { g }; },
    splash(s, a) { const px = a.x + 70 * a.s * a.dir, puddle = add('path', { d: `M${r1(px - 58 * a.s)} ${r1(a.y + 4)}Q${r1(px - 40 * a.s)} ${r1(a.y - 10 * a.s)} ${r1(px)} ${r1(a.y - 8 * a.s)}Q${r1(px + 52 * a.s)} ${r1(a.y - 9 * a.s)} ${r1(px + 56 * a.s)} ${r1(a.y + 3)}Q${r1(px)} ${r1(a.y + 14 * a.s)} ${r1(px - 58 * a.s)} ${r1(a.y + 4)}Z`, fill: '#8cc8dc', opacity: 0 }, stage);
      return { px, puddle, drops: [] }; },
    bubble() { const g = add('g', { opacity: 0 }, stage); add('circle', { cx: 0, cy: 0, r: 120, fill: '#e8f6fb', opacity: 0.28 }, g);
      add('circle', { cx: 0, cy: 0, r: 120, fill: 'none', stroke: '#bfe0ee', 'stroke-width': 4 }, g); add('ellipse', { cx: -48, cy: -62, rx: 22, ry: 12, fill: '#fff', opacity: 0.7, transform: 'rotate(-35 -48 -62)' }, g);
      return { g }; },
    sneeze() { return { puff: null }; },
    hiccups() { const b = add('circle', { cx: 80, cy: -100, r: 0, fill: '#e8f6fb', stroke: '#bfe0ee', 'stroke-width': 2 }, uniHead); return { b }; },
    trip() { const g = add('g', { transform: 'translate(40 -170)', opacity: 0 }, uniHead); const stars = [0, 1, 2].map(() => add('path', { d: star(7), fill: '#f6cf8a' }, g)); return { g, stars }; },
    'momo-sneeze'() { const p = add('g', { opacity: 0 }, palHead); add('ellipse', { cx: 62, cy: -52, rx: 10, ry: 7, fill: '#fffaf0' }, p); add('ellipse', { cx: 72, cy: -46, rx: 7, ry: 5, fill: '#fffaf0' }, p); return { p }; },
    wave(s, a) { wave(a.x); return {}; },
    wind(s, a) { return { leaves: [0, 1, 2, 3, 4, 5, 6].map(i => add('ellipse', { cx: 0, cy: 0, rx: 15, ry: 6.5, fill: ['#79994f', '#d8a546', '#93ad62', '#e59aa4'][i % 4] }, stage)), a }; },
    raincloud() { const g = add('g', {}, stage); for (const [x, y, r] of [[-22, 0, 18], [0, -10, 24], [22, 0, 18]]) add('circle', { cx: x, cy: y, r, fill: '#c9d3e0' }, g);
      const drops = [0, 1, 2, 3].map(i => add('path', { d: 'M0 0v9', stroke: '#8fb9d6', 'stroke-width': 3, 'stroke-linecap': 'round' }, g)); return { g, drops }; },
    strawberry(s, a) { const g = add('g', {}, stage); add('path', { d: 'M0-2Q-12-2-11 8Q-8 20 0 24Q8 20 11 8Q12-2 0-2Z', fill: '#e8606f' }, g);
      add('path', { d: 'M-8-1L-3-7 0-1 3-7 8-1Z', fill: '#6fa35c' }, g); return { g, from: a.x + 240 * a.dir * a.s, to: a.x + 92 * a.dir * a.s, y: a.y, s: a.s }; },
    piggyback() { return {}; },
    dance() { const g = add('g', { opacity: 0 }, uniHead); add('path', { d: 'M78-150v-18l12-3v18M78-150a4 3 0 1 1-1-1M90-153a4 3 0 1 1-1-1', fill: '#b9506b', stroke: '#b9506b', 'stroke-width': 2.4 }, g); return { g }; },
    moonhop() { return {}; },
    boing() { return {}; }
  };
  /* Each beat returns a pose for Paillette (and Momo) at time t; props are updated in place. */
  const POSE = {
    prout(t, s, a) {
      if (t > 0.4 && !s.puffs.length) for (let i = 0; i < 5; i++) s.puffs.push({ n: add('ellipse', { fill: PASTEL[i], opacity: 0.85 }, stage), x: a.x - 62 * a.s * a.dir, y: a.y - 58 * a.s, i });
      for (const p of s.puffs) { const k = clamp((t - 0.4) / 1.5); p.n.setAttribute('cx', r1(p.x - a.dir * (50 + p.i * 14) * k)); p.n.setAttribute('cy', r1(p.y - (30 + p.i * 7) * k));
        p.n.setAttribute('rx', r1((10 + p.i * 4) * (1 + k))); p.n.setAttribute('ry', r1((7 + p.i * 3) * (1 + k))); p.n.setAttribute('opacity', (0.85 * (1 - k)).toFixed(2)); }
      return { uni: { lift: bump(t, 0.36, 0.62) * 16, mouth: t > 0.4 && t < 1 ? 'o' : null, eyes: bump(t, 1, 1.6) }, pal: { sit: win(t, 0.55, 1.7) } };
    },
    rainbow(t, s, a) {
      s.g.setAttribute('opacity', win(t, 0, 2.6, 0.3).toFixed(2));
      const u = (uni.x - s.x0) / (s.x1 - s.x0);
      return { uni: { lift: u > 0 && u < 1 ? Math.sin(u * Math.PI) * s.h * 0.92 : 0, mouth: u > 0.3 && u < 0.8 ? 'open' : null } };
    },
    boing(t) { const h = t < 1.8 ? Math.abs(Math.sin(t / 0.6 * Math.PI)) : 0; return { uni: { lift: h * 38, sy: 1 + (h < 0.15 && t < 1.8 ? -0.1 : 0.05 * h) } }; },
    moonhop(t) { const h = t < 2.4 ? Math.abs(Math.sin(t / 1.2 * Math.PI)) : 0; return { uni: { lift: h * 72 } }; },
    hat(t, s) {
      const pop = ease(clamp((t - 0.1) / 0.25)), up = ease(clamp((t - 1.4) / 0.8));
      s.g.setAttribute('transform', `translate(46 ${r1(-150 - up * 70)}) rotate(${r1(-12 + up * 30)}) scale(${(pop * (1 - up * 0.4)).toFixed(3)})`);
      s.g.setAttribute('opacity', (1 - clamp((t - 1.9) / 0.5)).toFixed(2));
      if (t > 1.45 && !s.burst) { s.burst = true; const a = anchor('uni'); burst(a.x + 46 * a.s * a.dir, a.y - (230 + 0) * a.s, 12, ['#e0ad4c', '#fbf3e4', '#e59aa4', '#6fbfb8']); }
      return { uni: { head: -bump(t, 1.3, 2.1) * 8, mouth: t > 1.5 && t < 2.2 ? 'open' : null } };
    },
    butterfly(t, s, a) {
      const tip = { x: a.x + 68 * a.s * a.dir, y: a.y - 182 * a.s }, k = ease(clamp(t / 1.15)), away = ease(clamp((t - 1.95) / 1));
      const x = s.from.x + (tip.x - s.from.x) * k + Math.sin(t * 7) * 26 * (1 - k) + away * 160 * a.dir, y = s.from.y + (tip.y - 8 - s.from.y) * k + Math.cos(t * 5) * 18 * (1 - k) - away * 220;
      const flap = t > 1.15 && t < 1.95 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 4)) : Math.abs(Math.sin(t * 22));
      s.g.setAttribute('transform', `translate(${r1(x)} ${r1(y)})`);
      s.wl.setAttribute('rx', r1(8 * flap)); s.wl.setAttribute('cx', r1(-6 * flap)); s.wr.setAttribute('rx', r1(8 * flap)); s.wr.setAttribute('cx', r1(6 * flap));
      return { uni: { head: -win(t, 1, 1.85) * 9 + bump(t, 1.85, 2.2) * 16, lean: -bump(t, 1.85, 2.2) * 4, eyes: bump(t, 1.8, 2.1) } };
    },
    crown(t, s) {
      const fall = ease(clamp(t / 0.4));
      s.g.setAttribute('transform', `translate(40 ${r1(-150 - (1 - fall) * 70)})`); s.g.setAttribute('opacity', (1 - clamp((t - 1.9) / 0.5)).toFixed(2));
      return { uni: { head: -win(t, 0.5, 1.9) * 7, lift: bump(t, 0.35, 0.6) * 8, mouth: t > 0.5 && t < 1.9 ? 'smile' : null } };
    },
    splash(t, s, a) {
      s.puddle.setAttribute('opacity', (win(t, 0, 2.2, 0.25) * 0.9).toFixed(2));
      if (t > 0.72 && !s.drops.length) for (let i = 0; i < 6; i++) s.drops.push({ n: add('ellipse', { rx: 3, ry: 5, fill: '#bce2e5' }, stage), vx: (i - 2.5) * 34, vy: -150 - (i % 3) * 40 });
      for (const d of s.drops) { const k = t - 0.72; d.n.setAttribute('cx', r1(s.px + d.vx * k)); d.n.setAttribute('cy', r1(a.y - 6 + d.vy * k + 380 * k * k)); d.n.setAttribute('opacity', clamp(1 - k / 0.9).toFixed(2)); }
      return { uni: { lift: bump(t, 0.45, 0.78) * 22, mouth: t > 0.8 && t < 1.5 ? 'open' : null, eyes: bump(t, 0.8, 1.3) } };
    },
    bubble(t, s, a) {
      const up = ease(clamp((t - 0.3) / 1.2)) * (t < 2 ? 1 : 1 - ease(clamp((t - 2) / 0.45)));
      s.g.setAttribute('transform', `translate(${r1(a.x + 10 * a.s * a.dir)} ${r1(a.y - 80 * a.s - up * 64)}) scale(${(a.s * (0.8 + 0.2 * ease(clamp(t / 0.3)))).toFixed(3)})`);
      s.g.setAttribute('opacity', (t < 2 ? ease(clamp(t / 0.3)) : 0).toFixed(2));
      if (t > 2 && !s.popped) { s.popped = true; burst(a.x, a.y - 120 * a.s - 64, 10, ['#e8f6fb', '#bfe0ee', '#fff']); }
      return { uni: { lift: up * 64, mouth: t > 0.5 && t < 2 ? 'o' : null } };
    },
    sneeze(t, s) {
      if (t > 0.86 && !s.puff) { s.puff = add('g', {}, uniHead); for (const [x, y, r] of [[82, -100, 7], [92, -94, 9], [100, -104, 6]]) add('circle', { cx: x, cy: y, r, fill: '#fffaf0' }, s.puff); }
      if (s.puff) { const k = clamp((t - 0.86) / 0.7); s.puff.setAttribute('transform', `translate(${r1(k * 24)} ${r1(-k * 6)})`); s.puff.setAttribute('opacity', (1 - k).toFixed(2)); }
      const ah = -bump(t, 0.1, 0.5) * 7 - bump(t, 0.45, 0.88) * 12, choo = bump(t, 0.86, 1.15) * 20;
      return { uni: { head: ah + choo, lean: -bump(t, 0.86, 1.2) * 5, eyes: clamp((t - 0.5) / 0.3) * (t < 1.3 ? 1 : 0), mouth: t > 0.86 && t < 1.2 ? 'o' : null }, pal: { x: -bump(t, 0.9, 1.6) * 16, sit: bump(t, 1, 1.6) } };
    },
    hiccups(t, s) {
      let h = 0, b = 0;
      for (const at of [0.3, 1, 1.7]) { h += bump(t, at, at + 0.2); b = Math.max(b, clamp((t - at) / 0.6) * (t < at + 0.6 ? 1 : 0)); }
      s.b.setAttribute('r', r1(b > 0 ? 3 + b * 6 : 0)); s.b.setAttribute('cy', r1(-100 - b * 40)); s.b.setAttribute('opacity', (1 - b).toFixed(2));
      return { uni: { lift: h * 13, sy: 1 + h * 0.06, mouth: h > 0.2 ? 'o' : null } };
    },
    trip(t, s) {
      const fall = ease(clamp((t - 0.2) / 0.25)) * (1 - ease(clamp((t - 1.45) / 0.45)));
      s.g.setAttribute('opacity', win(t, 0.5, 1.5).toFixed(2));
      s.stars.forEach((n, i) => { const ang = t * 5 + i * 2.09; n.setAttribute('transform', `translate(${r1(Math.cos(ang) * 26)} ${r1(Math.sin(ang) * 8)})`); });
      return { uni: { lean: fall * 12, lift: -fall * 10, sy: 1 - fall * 0.08, eyes: fall > 0.5 ? 1 : 0, mouth: t > 1.9 && t < 2.5 ? 'open' : null } };
    },
    'momo-sneeze'(t, s) {
      s.p.setAttribute('opacity', (bump(t, 0.68, 1.3)).toFixed(2));
      return { uni: { eyes: win(t, 0.95, 1.7), mouth: t > 0.95 && t < 1.7 ? 'open' : null }, pal: { head: -bump(t, 0.2, 0.68) * 14 + bump(t, 0.68, 0.9) * 18, sit: win(t, 0.75, 1.8), lean: -win(t, 0.75, 1.8) * 10 } };
    },
    wave(t, s, a) { if (t > 0.95 && !s.again) { s.again = true; wave(a.x); } return { uni: { head: -bump(t, 0.2, 1.6) * 6, mouth: t > 0.3 && t < 1.4 ? 'smile' : null, lift: bump(t, 0.3, 0.6) * 10 } }; },
    wind(t, s, a) {
      s.leaves.forEach((n, i) => { const k = clamp((t - i * 0.1) / 1.5), lx = a.x + (360 - k * 720 + (i % 3) * 14) * a.dir * a.s, ly = a.y - (40 + (i * 37) % 190) * a.s + Math.sin(k * 9 + i) * 16;
        n.setAttribute('cx', r1(lx)); n.setAttribute('cy', r1(ly)); n.setAttribute('transform', `rotate(${r1(k * 540 + i * 40)} ${r1(lx)} ${r1(ly)})`); n.setAttribute('opacity', (k > 0 && k < 1 ? 1 : 0).toString()); });
      return { uni: { lean: -win(t, 0.2, 1.8) * 5, mane: win(t, 0.1, 1.9) * Math.sin(t * 30) * 4, tail: win(t, 0.1, 1.9) * 20, eyes: win(t, 0.3, 1.6) * 0.6 } };
    },
    raincloud(t, s, a) {
      const on = win(t, 0, 2.1, 0.2);
      s.g.setAttribute('transform', `translate(${r1(a.x + 40 * a.s * a.dir)} ${r1(a.y - 250 * a.s)}) scale(${(on * a.s).toFixed(3)})`);
      s.drops.forEach((d, i) => { const k = ((t * 1.6 + i * 0.27) % 1); d.setAttribute('transform', `translate(${-18 + i * 12} ${r1(14 + k * 60)})`); d.setAttribute('opacity', (on * (1 - k)).toFixed(2)); });
      if (t > 2.1 && !s.sun) { s.sun = true; burst(a.x + 40 * a.s * a.dir, a.y - 250 * a.s, 10, ['#f6cf8a', '#fbf3e4', '#a9d6c9']); }
      return { uni: { head: win(t, 0.3, 2) * 7, eyes: win(t, 0.4, 2) * 0.55, lift: bump(t, 2.1, 2.45) * 14, mouth: t > 2.1 && t < 2.8 ? 'open' : null } };
    },
    strawberry(t, s) {
      const roll = ease(clamp(t / 0.9)), eat = clamp((t - 1) / 0.7), x = s.from + (s.to - s.from) * roll;
      s.g.setAttribute('transform', `translate(${r1(x)} ${r1(s.y - 22 * s.s)}) rotate(${r1((1 - roll) * 360)}) scale(${(1.3 * s.s * (1 - eat)).toFixed(3)})`);
      return { uni: { head: win(t, 0.85, 1.75) * 34 + (t > 1 && t < 1.7 ? Math.sin(t * 28) * 3 : 0), lean: win(t, 0.85, 1.75) * 6, mouth: t > 1.8 && t < 2.4 ? 'smile' : null, eyes: bump(t, 1.8, 2.4) } };
    },
    piggyback(t, s, a) {
      const on = ease(clamp((t - 0.25) / 0.35)) * (1 - ease(clamp((t - 2.3) / 0.35)));
      return { uni: { mouth: t > 0.8 && t < 2 ? 'open' : null }, pal: { ride: on, hopUp: bump(t, 0.25, 0.6) + bump(t, 2.3, 2.65) } };
    },
    dance(t, s) {
      s.g.setAttribute('opacity', win(t, 0.1, 2.2).toFixed(2)); s.g.setAttribute('transform', `translate(0 ${r1(-t * 14)})`);
      const flip = (t > 0.3 && t < 0.9) || (t > 1.5 && t < 2.1);
      return { uni: { flip, lift: (bump(t, 0.2, 0.4) + bump(t, 0.85, 1.05) + bump(t, 1.45, 1.65) + bump(t, 2.05, 2.25)) * 14, mouth: 'smile' }, pal: { lift: bump(t, 0.5, 0.75) * 12 + bump(t, 1.7, 1.95) * 12 } };
    }
  };
  /* Tap reactions: short and readable, each a different gesture. */
  const REACT = {
    giggle: { d: 0.9, pose: t => ({ lift: (bump(t, 0, 0.3) + bump(t, 0.32, 0.6)) * 11, eyes: win(t, 0, 0.85), mouth: 'open' }) },
    hmm: { d: 1.1, pose: t => ({ head: -win(t, 0, 1, 0.2) * 13, ear: Math.sin(t * 18) * 10 * win(t, 0.2, 0.7), mouth: 'flat' }) },
    cheer: { d: 0.8, pose: t => ({ lift: bump(t, 0, 0.62) * 44, sy: 1 + bump(t, 0, 0.62) * 0.06, mouth: 'open', eyes: bump(t, 0.1, 0.5) }) },
    sneeze: { d: 1.1, pose: t => ({ head: -bump(t, 0, 0.45) * 10 + bump(t, 0.45, 0.75) * 18, eyes: win(t, 0.25, 0.8), mouth: t > 0.45 && t < 0.75 ? 'o' : null, lean: -bump(t, 0.45, 0.8) * 4 }) },
    yawn: { d: 1.4, pose: t => ({ head: -win(t, 0.05, 1.2, 0.3) * 10, eyes: win(t, 0.2, 1.3, 0.3), mouth: t > 0.15 && t < 1.15 ? 'yawn' : null, lift: -win(t, 0.1, 1.2, 0.3) * 3 }) }
  };

  function clearGag() { if (!gag) return; drop([...gag.nodes]); gag = null; }
  return {
    /** Starts a comic beat; false under reduced motion (the host then plays only a giggle). */
    start(id) {
      if (reduced || !POSE[id]) return false;
      clearGag();
      const a = anchor('uni'), before = new Set(nodes), s = SETUP[id]?.({}, a) ?? {};
      gag = { id, t: 0, d: gagById(id)?.d ?? 2.4, s, nodes: new Set() };
      for (const n of nodes) if (!before.has(n)) gag.nodes.add(n);
      count++;
      return true;
    },
    /** A tap on Paillette ('giggle'…) or on Momo ('momo'). */
    react(kind) {
      if (reduced) return true;
      if (kind === 'momo') { momo = { t: 0, d: 1.3 }; return true; }
      if (!REACT[kind]) return false;
      react = { kind, t: 0, d: REACT[kind].d }; return true;
    },
    /** Advances on the scene clock; returns {uni, pal} pose offsets for this frame. */
    update(dt) {
      const out = { uni: {}, pal: {} };
      if (gag) {
        gag.t += dt;
        const before = new Set(nodes), p = POSE[gag.id](gag.t, gag.s, anchor('uni'));
        for (const n of nodes) if (!before.has(n)) gag.nodes.add(n);
        Object.assign(out.uni, p.uni); Object.assign(out.pal, p.pal || {});
        if (gag.t >= gag.d) clearGag();
      }
      if (react) {
        react.t += dt; const p = REACT[react.kind].pose(react.t);
        for (const [k, v] of Object.entries(p)) out.uni[k] = typeof v === 'number' && typeof out.uni[k] === 'number' ? out.uni[k] + v : (v ?? out.uni[k]);
        if (react.t >= react.d) react = null;
      }
      if (momo) {
        momo.t += dt; const t = momo.t;
        out.pal.head = (out.pal.head || 0) - bump(t, 0, 0.25) * 18 - bump(t, 0.25, 0.5) * 14;
        out.pal.sit = Math.max(out.pal.sit || 0, win(t, 0.45, 1.25));
        if (t >= momo.d) momo = null;
      }
      return out;
    },
    clear() { clearGag(); react = null; momo = null; drop([...nodes]); },
    state() { return { gag: gag?.id ?? null, reaction: react?.kind ?? (momo ? 'momo' : null), nodes: nodes.size, played: count }; }
  };
}
