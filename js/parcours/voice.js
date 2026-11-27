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
  const list = [...new Set(keys.filter(k => typeof k === 'string'))];
  return { total: list.length, missing: list.filter(k => !known.has(k)) };
}

/** Plays a sequence of clip keys and pauses (numbers, ms). `secret` lines (answer options) never get captions. */
export async function speak(parts, { secret = false } = {}) {
  const list = parts.filter(p => p !== null && p !== undefined);
  const missing = list.filter(p => typeof p === 'string' && !known.has(p));
  if (missing.length && testMode) onCaption(secret ? '🔇 (voix à générer)' : '🔇 « ' + missing.map(k => captions[k] || k).join(' … ') + ' »');
  else onCaption('');
  await say(list.filter(p => typeof p === 'number' || known.has(p)));
}
export const stop = () => { hush(); onCaption(''); };
export const warm = keys => preload(keys.filter(k => known.has(k)));
export { sfx };
