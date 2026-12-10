/* global Path2D */
/* A small gouache kit: every body part is painted once on a 2D canvas with a
 * light side, a shade side, a soft rim and paper tooth, then handed to Pixi as a
 * sprite. The cast keeps its flat storybook shapes but sits in the painted light. */
import { Container, Sprite, Texture } from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { const v = clamp(t, 0, 1); return v * v * (3 - 2 * v); };
export const ease = (from, to, dt, speed) => from + (to - from) * (1 - Math.exp(-dt * speed));

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const hexOf = c => '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hexOf(A.map((v, i) => v + (B[i] - v) * t)); };
export const tone = (hex, k) => hexOf(rgb(hex).map(v => v * k));
// Light warms towards the sun, shade cools towards the violet of the valley.
export const lit = hex => mix(tone(hex, 1.09), '#fff4d2', .22);
export const shaded = hex => mix(tone(hex, .80), '#6a5a8c', .20);

let seed = 20261207;
export function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
export const between = (a, b) => a + rnd() * (b - a);

export function createKit(quality = 2) {
  const owned = [];
  /* Paint inside a box given in the rig's own coordinates. The sprite comes back
   * placed at `pivot`, so rotating it turns the part around its joint. */
  function part(box, pivot, draw, q = quality) {
    const [x0, y0, x1, y1] = box;
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil((x1 - x0) * q); canvas.height = Math.ceil((y1 - y0) * q);
    const c = canvas.getContext('2d');
    c.setTransform(q, 0, 0, q, -x0 * q, -y0 * q);
    c.lineJoin = c.lineCap = 'round';
    draw(c);
    const texture = Texture.from(canvas);
    owned.push(texture);
    const sprite = new Sprite(texture);
    sprite.anchor.set((pivot[0] - x0) / (x1 - x0), (pivot[1] - y0) / (y1 - y0));
    sprite.scale.set(1 / q);
    sprite.position.set(pivot[0], pivot[1]);
    return sprite;
  }
  function texture(w, h, draw, q = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(w * q); canvas.height = Math.ceil(h * q);
    const c = canvas.getContext('2d');
    c.scale(q, q); c.lineJoin = c.lineCap = 'round';
    draw(c);
    const t = Texture.from({ resource: canvas, resolution: q });
    owned.push(t);
    return t;
  }
  return { part, texture, destroy() { for (const t of owned) t.destroy(true); owned.length = 0; } };
}

export function group(x, y, ...children) {
  const g = new Container();
  g.pivot.set(x, y); g.position.set(x, y);
  for (const child of children) if (child) g.addChild(child);
  return g;
}

const path = d => typeof d === 'string' ? new Path2D(d) : d;
export function ellipse(cx, cy, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, rot, 0, TAU); return p; }

/* One washed shape: sun side top right, shade bottom left, a darker soft edge. */
export function wash(c, d, hex, box, o = {}) {
  const shape = path(d), [x0, y0, x1, y1] = box;
  const g = c.createLinearGradient(x1, y0, x0 + (x1 - x0) * .25, y1);
  g.addColorStop(0, o.flat ? hex : lit(hex)); g.addColorStop(.42, hex); g.addColorStop(1, o.flat ? tone(hex, .93) : shaded(hex));
  c.fillStyle = g; c.fill(shape);
  if (o.edge !== 0) {
    c.save(); c.clip(shape);
    c.strokeStyle = shaded(hex); c.globalAlpha = o.edge ?? .34; c.lineWidth = o.width ?? 3; c.stroke(shape);
    c.restore();
  }
}
/* Paper tooth and a few dry-brush flecks, clipped to the shape. */
export function tooth(c, d, box, amount = 1, dark = '#5b4a6e') {
  const shape = path(d), [x0, y0, x1, y1] = box, n = Math.round((x1 - x0) * (y1 - y0) / 34 * amount);
  c.save(); c.clip(shape);
  for (let i = 0; i < n; i++) {
    const x = between(x0, x1), y = between(y0, y1), r = between(.35, 1.1);
    c.globalAlpha = between(.03, .09); c.fillStyle = i % 3 ? '#fffaf0' : dark;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  c.restore();
}
/* A soft glow or shadow inside a shape (belly shade, cheek, sunlit back). */
export function bloom(c, d, cx, cy, r, hex, alpha = .5, squash = 1) {
  c.save(); if (d) c.clip(path(d));
  c.translate(cx, cy); c.scale(1, squash);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, hex); g.addColorStop(1, hex + '00');
  c.globalAlpha = alpha; c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
}
export function stroke(c, d, hex, width, alpha = 1) {
  c.save(); c.globalAlpha = alpha; c.strokeStyle = hex; c.lineWidth = width; c.stroke(path(d)); c.restore();
}
export function fill(c, d, hex, alpha = 1) {
  c.save(); c.globalAlpha = alpha; c.fillStyle = hex; c.fill(path(d)); c.restore();
}

/* A large friendly eye: dark iris, two catch-lights. Lids are separate sprites. */
export function eye(c, x, y, rx, ry, ink = '#2f2a2a') {
  fill(c, ellipse(x, y, rx, ry), ink);
  bloom(c, ellipse(x, y, rx, ry), x - rx * .1, y + ry * .45, rx * 1.1, '#7a5a4a', .55);
  fill(c, ellipse(x + rx * .30, y - ry * .42, rx * .36, rx * .36), '#ffffff');
  fill(c, ellipse(x - rx * .32, y + ry * .40, rx * .17, rx * .17), '#ffffff', .8);
}

/* Damped spring for secondary motion (tails, manes, necks, squash). */
export function spring(value = 0) {
  const s = { value, velocity: 0,
    step(target, dt, stiffness = 60, damping = 9) {
      const steps = Math.max(1, Math.ceil(dt / .012)), h = dt / steps;
      for (let i = 0; i < steps; i++) {
        s.velocity += ((target - s.value) * stiffness - s.velocity * damping) * h;
        s.value += s.velocity * h;
      }
      return s.value;
    } };
  return s;
}
