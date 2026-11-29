/* Recorded voice only (Robin). No device speech, ever. Missing clips are listed for generation and, in test
 * mode only, shown to the adult as captions. */
import { say, hush, registerClips, preload, sfx, ready } from '../audio.js?v=review-16';

let known = new Set();
let captions = {};
let onCaption = () => {};
let testMode = false;

export async function initVoice(content, { showCaption } = {}) {
  captions = content.captions || {};
  onCaption = showCaption || onCaption;
  const base = await ready.catch(() => ({}));
  known = new Set(Object.keys(base || {}));
  try {
    const r = await fetch('audio/parcours/manifest.json', { cache: 'no-cache' });
    if (r.ok) {
      const extra = await r.json();
      await registerClips(extra);
      Object.keys(extra).forEach(k => known.add(k));
    }
  } catch (e) { /* no generated clips yet */ }
}
export const setTestMode = on => { testMode = !!on; };
export const has = key => !key || typeof key !== 'string' || known.has(key);
export function coverage(keys) {
  const list = [...new Set(keys.flat(3).filter(k => typeof k === 'string'))];
  return { total: list.length, missing: list.filter(k => !known.has(k)) };
}

let vtok = 0, fast = false, talking = false;
/** True while a line is being said (automated checks wait for the voice like a child would). */
export const isTalking = () => talking;
const sleepers = new Set();
/** Automated runs only (?fast): missing lines and pauses take no time. */
export const setFast = on => { fast = !!on; };
function sleep(ms) {
  if (fast || ms <= 0) return Promise.resolve();
  return new Promise(res => { const t = setTimeout(done, ms); function done() { clearTimeout(t); sleepers.delete(done); res(); } sleepers.add(done); });
}
/** Seconds a line would take to say (about 13 characters a second at rate .85). */
export const estimate = key => key.startsWith('P:') ? 0.8 : 0.4 + String(captions[key] ?? key.slice(key.indexOf(':') + 1)).length / 13;

/** Plays clip keys and pauses (numbers, ms) in order. Resolves true when everything was said, false when it was
 * cut short (stop() or a newer speak()). Missing clips: in test mode the adult sees the line as a caption for as
 * long as it would take to say it; otherwise they are skipped. `secret` lines (answer options) never get captions. */
export async function speak(parts, { secret = false } = {}) {
  const my = ++vtok;
  hush();
  if (fast) { onCaption(''); return true; }
  talking = true;
  // a spoken text may be several clips (text, recorded sound, text…): arrays are flattened
  const list = parts.flat(3).filter(p => p !== null && p !== undefined && p !== 0);
  preload(list.filter(p => typeof p === 'string' && known.has(p)));
  for (const part of list) {
    if (my !== vtok) return false;
    if (typeof part === 'number') { await sleep(part); continue; }
    if (known.has(part)) { onCaption(''); await say([part]); continue; }
    if (!testMode) continue;
    onCaption(secret ? '🔇 (voix à générer)' : '🔇 « ' + (captions[part] || part) + ' »');
    await sleep(estimate(part) * 1000);
  }
  if (my !== vtok) return false;
  onCaption('');
  talking = false;
  return true;
}
export const stop = () => { vtok++; talking = false; hush(); sleepers.forEach(f => f()); onCaption(''); };
export const warm = keys => preload(keys.filter(k => known.has(k)));
export { sfx };
