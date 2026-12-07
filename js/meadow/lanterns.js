/* The stop's lantern post: one small lantern per item of the stop, lit one by one as the child answers.
 * Six flat-colour nodes whatever the number of lanterns (lit and unlit glass are each one path), so it stays light
 * on phones. Used by the walking view (preview.js) and by the crossroads question view (crossroads.js).
 */
export const MAX_LANTERNS = 10;
const r1 = n => Math.round(n * 10) / 10;
/** Lantern positions on a post whose foot is at (0,0): alternating hooks, bottom first; the post's height. */
export function lanternLayout(total) {
  const n = Math.max(0, Math.min(MAX_LANTERNS, Math.floor(Number(total) || 0)));
  const gap = n > 1 ? Math.min(24, 120 / (n - 1)) : 0, bulbs = [];
  for (let i = 0; i < n; i++) bulbs.push({ x: i % 2 ? 17 : -17, y: -52 - i * gap });
  const top = n ? bulbs[n - 1].y - 26 : -60;
  return { n, bulbs, top };
}
const bulbPath = (list, r = 8) => list.map(b => `M${r1(b.x - r)} ${r1(b.y)}a${r} ${r * 1.1} 0 1 0 ${2 * r} 0a${r} ${r * 1.1} 0 1 0 ${-2 * r} 0Z`).join('');
const starPath = (x, y, q) => { let d = ''; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - 1.571, rr = i % 2 ? q * 0.46 : q; d += `${i ? 'L' : 'M'}${r1(x + Math.cos(a) * rr)} ${r1(y + Math.sin(a) * rr)}`; } return d + 'Z'; };

/**
 * `parent` is an SVG group; `pole` the post colour. light(n) lights lanterns up to n with a flash and a burst of
 * sparks (`burst(x, y)` in the parent's coordinates). The group can be moved and scaled with place().
 */
export function createLanterns({ el, parent, pole = '#8a6a52', reduced = false, burst = () => {} }) {
  const g = el('g', { 'data-lanterns': '', opacity: 0 }, parent);
  const post = el('path', { fill: 'none', stroke: pole, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  const glow = el('path', { fill: '#fff3b8', opacity: 0.45 }, g);
  const off = el('path', { fill: '#efe6d4', stroke: '#b9a88a', 'stroke-width': 2 }, g);
  const on = el('path', { fill: '#ffd76a', stroke: '#e0a93c', 'stroke-width': 2 }, g);
  const crown = el('path', { fill: '#efe6d4', stroke: '#b9a88a', 'stroke-width': 2 }, g);
  const flash = el('circle', { r: 0, fill: '#fffbe0', opacity: 0 }, g);
  let layout = lanternLayout(0), lit = 0, at = { x: 0, y: 0, s: 1 }, flashT = -1, flashAt = null, clock = 0, queue = [];
  function draw() {
    const { bulbs, top, n } = layout;
    g.setAttribute('opacity', n ? 1 : 0);
    if (!n) return;
    let d = `M0 2V${r1(top)}`;
    bulbs.forEach(b => { d += `M0 ${r1(b.y - 13)}Q${r1(b.x * 0.6)} ${r1(b.y - 17)} ${r1(b.x)} ${r1(b.y - 9)}`; });
    d += `M-10 2H10`;
    post.setAttribute('d', d);
    off.setAttribute('d', bulbPath(bulbs.slice(lit)) || 'M0 0');
    on.setAttribute('d', bulbPath(bulbs.slice(0, lit)) || 'M0 0');
    glow.setAttribute('d', bulbPath(bulbs.slice(0, lit), 15) || 'M0 0');
    const full = lit >= n;
    crown.setAttribute('d', starPath(0, top - 4, 10));
    crown.setAttribute('fill', full ? '#ffd76a' : '#efe6d4'); crown.setAttribute('stroke', full ? '#e0a93c' : '#b9a88a');
  }
  function place() { g.setAttribute('transform', `translate(${r1(at.x)} ${r1(at.y)}) scale(${at.s.toFixed(3)})`); }
  function sparkle(i) {
    const b = layout.bulbs[i]; if (!b) return;
    flashAt = b; flashT = 0;
    if (!reduced) burst(at.x + b.x * at.s, at.y + b.y * at.s, 8);
  }
  return {
    group: g,
    /** A fresh post for a stop with `total` items (keeps what is already lit when the total only grows). */
    setup(total, keepLit = 0) { layout = lanternLayout(total); lit = Math.min(layout.n, keepLit); queue = []; flashT = -1; flash.setAttribute('opacity', 0); draw(); },
    place(x, y, s = 1) { at = { x, y, s }; place(); },
    /** Lights lanterns up to n, one at a time (about 0.25 s apart); returns how many will be newly lit. */
    light(n) {
      const want = Math.max(0, Math.min(layout.n, n)), pending = queue.length ? queue[queue.length - 1] : lit;
      for (let k = pending + 1; k <= want; k++) queue.push(k);
      if (want < lit) { lit = want; queue = []; draw(); }
      return Math.max(0, want - pending);
    },
    update(dt) {
      clock += dt;
      if (queue.length && (flashT < 0 || flashT > 0.25 || reduced)) { lit = queue.shift(); draw(); sparkle(lit - 1); }
      if (flashT >= 0 && flashAt) {
        flashT += dt; const k = Math.min(1, flashT / 0.5);
        flash.setAttribute('cx', flashAt.x); flash.setAttribute('cy', flashAt.y);
        flash.setAttribute('r', r1(reduced ? 14 : 8 + k * 22)); flash.setAttribute('opacity', (reduced ? (k < 1 ? 0.6 : 0) : 0.8 * (1 - k)).toFixed(2));
        if (k >= 1) { flashT = -1; flash.setAttribute('opacity', 0); }
      }
      // lit glass breathes a little (one attribute on one node)
      if (lit && !reduced) glow.setAttribute('opacity', (0.38 + 0.12 * Math.sin(clock * 2.4)).toFixed(2));
    },
    /** Where lantern i hangs, in the parent's coordinates. */
    bulb(i) { const b = layout.bulbs[Math.max(0, Math.min(i, layout.n - 1))]; return b ? { x: at.x + b.x * at.s, y: at.y + b.y * at.s } : null; },
    get lit() { return queue.length ? queue[queue.length - 1] : lit; },
    get shown() { return lit; },
    get total() { return layout.n; },
    nodes: () => g.querySelectorAll('*').length + 1,
    remove() { g.remove(); }
  };
}
