/* Round 2 (design r2 P1-1, alpha r2 bug 6): « la page du Grand Livre » never covers a door.
 *
 * The page (steps.js bookPage, app.js recap) keeps its CSS place when nothing is under it (phones held upright). When
 * it would cover a door (the door's sign and the painted door under it, down to --door-reach), the HUD or a button,
 * it moves to the biggest free spot of the screen, as close as possible to its usual place: under the doors on a
 * tablet, beside them on a sideways phone, smaller if it must. A page that cannot fit at MIN_W is hidden rather than
 * put over an answer. La Fontaine's band (banner) follows the same rule (moralBand).
 * `freeSpot` is pure (tools/parcours/gl-page.test.mjs); the rest reads the DOM.
 */

export const MIN_W = 120;
const STEP = 8;
/** Page height for a width: 4:3 picture + 8 px padding + 3 px border on each side, + the tilt (-1.5°). */
export const pageHeight = w => Math.round((w - 22) * 0.75 + 22 + w * 0.03);
const hits = (a, b) => !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);

/**
 * The largest page (width ≤ want.width) that fits in `view` ({left, top, right, bottom}) without touching any
 * obstacle (rects), placed as high as possible, then nearest to want's centre. null when even MIN_W does not fit.
 */
export function freeSpot(obstacles, view, want, { height = pageHeight, min = MIN_W } = {}) {
  const cx = (want.left + want.right) / 2;
  for (let w = Math.floor(want.right - want.left); w >= min; w -= STEP) {
    const h = height(w);
    let best = null;
    for (let top = view.top; top + h <= view.bottom; top += STEP) {
      for (let left = view.left; left + w <= view.right; left += STEP) {
        const r = { left, top, right: left + w, bottom: top + h };
        if (obstacles.some(o => hits(r, o))) continue;
        // as high as it can (Paillette stands low on the path), then nearest to its usual place
        const d = top * 4 + Math.abs(left + w / 2 - cx);
        if (!best || d < best.d) best = { ...r, width: w, height: h, d };
      }
    }
    if (best) { delete best.d; return best; }
  }
  return null;
}

const visible = n => { if (!n || n.hidden || n.closest('[hidden]')) return null; const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 ? r : null; };
const grow = (r, m, down = 0) => ({ left: r.left - m, top: r.top - m, right: r.right + m, bottom: r.bottom + m + down });

/** What the page must leave clear: each door (its sign and the door under it), the HUD and the mission's buttons. */
export function obstacles(doc = document) {
  const out = [];
  for (const d of doc.querySelectorAll('[data-road-door]')) {
    const r = visible(d); if (!r) continue;
    const reach = parseFloat(getComputedStyle(d).getPropertyValue('--door-reach')) || 0;
    out.push(grow(r, 12, reach));
  }
  if (!out.length) return out;   // no doors: the CSS place is right (answers are cards in the panel)
  for (const n of doc.querySelectorAll('#adventureHud, #btnPause, #btnReplay, #btnHelp, #pActions > *, #mNote')) { const r = visible(n); if (r) out.push(grow(r, 6)); }
  return out;
}

/**
 * Puts `box` (a .p-gl-page) where it covers nothing. Called when it shows, on resize, and every few frames while it is
 * on (the doors' signs follow the scene). Returns 'css' (its usual place), 'free' (moved / made smaller) or 'none'.
 */
export function placePage(box, doc = document) {
  if (!box?.isConnected) return 'none';
  const obs = obstacles(doc);
  const key = obs.map(o => [o.left, o.top, o.right, o.bottom].map(Math.round).join(',')).join(';') + '|' + innerWidth + 'x' + innerHeight;
  if (box.__placed === key) return box.__mode;
  box.__placed = key;
  // its usual (CSS) place, measured once per screen size without the fade's scale and without any transition
  const size = innerWidth + 'x' + innerHeight;
  if (box.__size !== size) {
    box.__size = size;
    const had = [...box.classList].filter(c => /^(p-gl-free|p-gl-nospace|on|gone)$/.test(c)), st = box.getAttribute('style');
    box.style.transition = 'none';
    box.classList.remove('p-gl-free', 'p-gl-nospace', 'gone'); box.classList.add('on');
    box.style.removeProperty('left'); box.style.removeProperty('top'); box.style.removeProperty('width');
    const r = box.getBoundingClientRect();
    box.__usual = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    box.classList.remove('on'); box.classList.add(...had);
    box.setAttribute('style', (st || '') + ';transition:none');
    void box.offsetWidth;   // back to where it was before the transition comes back: nothing animates
    if (st === null) box.removeAttribute('style'); else box.setAttribute('style', st);
  }
  const usual = box.__usual;
  const css = () => { box.classList.remove('p-gl-free', 'p-gl-nospace'); ['left', 'top', 'width'].forEach(k => box.style.removeProperty(k)); };
  if (!obs.some(o => hits(usual, o))) { css(); return (box.__mode = 'css'); }
  const hud = doc.querySelector('#adventureHud')?.getBoundingClientRect();
  const view = { left: 8, top: Math.max(8, Math.round(hud?.bottom || 0) + 6), right: innerWidth - 8, bottom: innerHeight - 8 };
  const spot = freeSpot(obs, view, usual);
  if (!spot) { css(); box.classList.add('p-gl-nospace'); return (box.__mode = 'none'); }
  box.classList.remove('p-gl-nospace'); box.classList.add('p-gl-free');
  Object.assign(box.style, { left: spot.left + 'px', top: spot.top + 'px', width: spot.width + 'px' });
  return (box.__mode = 'free');
}

/** Keeps `box` placed while it is shown: every frame for the first 1.5 s (the doors' signs arrive and settle), then
 * every third frame (the doors follow the scene's camera) and on resize. Cheap: a few rects; nothing is written when
 * nothing moved. Stops when the page is hidden or removed. */
export function keepPlaced(box, doc = document) {
  const view = doc.defaultView || window;
  let alive = true, frames = 0;
  const again = () => { if (!alive) return; if (!box.isConnected) { stopIt(); return; } placePage(box, doc); };
  const tick = () => { if (!alive) return; if (frames < 90 || frames % 3 === 0) again(); frames++; view.requestAnimationFrame(tick); };
  view.addEventListener('resize', again);
  function stopIt() { alive = false; view.removeEventListener('resize', again); }
  tick();
  return stopIt;
}
