/* Recorded voice only. No device speech, ever. A clip is played only when it was recorded from the current text
 * (voicecheck.js); missing or out-of-date clips are listed for recording and, in the adults' test mode only, shown as
 * captions. A clip that cannot be played (network, decoding, sound blocked) is reported to the game, which never goes
 * on silently: guesses made without sound are not evidence, and two failures in a row open the « pas de son » screen.
 * Optional lines (content.voiceOptional) not recorded yet are replaced by their fallback, or skipped: never a failure. */
import { say, hush, registerClips, preload, sfx, ready, loadClip, audio, unlock } from '../audio.js?v=review-16';
import { usableClips, coverageOf, optionalLines } from './voicecheck.js';

let known = new Set();
let files = new Map();
/** Automated checks only (?debug&voiced, see initVoice): planned clips treated as recorded, said as silence. */
let pretend = new Set();
let guardFiles = files;
let staleKeys = new Set();
let captions = {};
let optional = {};
let onCaption = () => {};
let onFailure = () => {};
let testMode = false;
let info = { manifest: false, texts: false, stale: 0 };

async function json(url) {
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) throw new Error(url + ' ' + r.status);
  return r.json();
}

/** `pretend` (automated checks only: app.js passes it with ?debug&voiced, never otherwise): every planned clip without
 * a usable recording counts as recorded and is said as silence, except the keys listed (kept missing: a locked
 * mission on purpose). The browser suites then play the child's own flow (guard on, no captions, real failures still
 * reported) while the recordings wait for the next ElevenLabs quota. */
export async function initVoice(content, { showCaption, failure, pretend: fixture = null } = {}) {
  captions = content.captions || {};
  optional = optionalLines(content);
  onCaption = showCaption || onCaption;
  onFailure = failure || onFailure;
  const main = await ready.catch(() => ({})) || {};
  let parcours = {}, texts = {};
  try { parcours = await json('audio/parcours/manifest.json'); info.manifest = true; } catch (e) { /* no generated clips yet */ }
  // without the recorded texts nothing generated can be trusted: those clips stay locked (the parent is told)
  try { texts = await json('audio/parcours/texts.json'); info.texts = true; } catch (e) { texts = {}; }
  const usable = usableClips(content, { main: { ...main }, parcours, texts });
  files = usable.files; staleKeys = usable.stale;
  pretend = new Set();
  if (fixture) {
    fixture.forEach(key => files.delete(key));   // kept missing, even when it is recorded today
    for (const key of Object.keys(captions)) if (!files.has(key) && !fixture.includes(key)) pretend.add(key);
  }
  guardFiles = pretend.size ? new Map([...files, ...[...pretend].map(k => [k, null])]) : files;
  known = new Set(guardFiles.keys());
  info.stale = staleKeys.size; info.pretend = pretend.size;
  await registerClips(Object.fromEntries([...files].filter(([k]) => k in parcours)));
}
export const setTestMode = on => { testMode = !!on; };
export const has = key => !key || typeof key !== 'string' || known.has(key);
export const voiceInfo = () => ({ ...info, known: known.size });
/** Recorded files (keys -> 'audio/…' paths) for prefetching. */
export const clipFiles = keys => [...new Set([...keys].filter(k => files.has(k)).map(k => 'audio/' + files.get(k)))];
/** What the voice guard counts as usable (the recordings; in the debug fixture, also the planned clips). */
export const usableFiles = () => guardFiles;
export function coverage(keys) {
  return coverageOf([...keys].flat(3), guardFiles, staleKeys);
}

let vtok = 0, fast = false, talking = false, streak = 0;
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

/** Consecutive clips that could not be played (0 after any clip that played). */
export const failures = () => streak;
export const resetFailures = () => { streak = 0; };
function failed(key, reason) { streak++; try { onFailure({ key, reason, streak }); } catch (e) { /* the game decides */ } }

/** Plays clip keys and pauses (numbers, ms) in order. Resolves true when everything was said, false when it was
 * cut short (stop() or a newer speak()). Missing clips: in test mode the adult sees the line as a caption for as
 * long as it would take to say it; otherwise they count as a sound failure. `secret` lines (answer options) never
 * get captions. */
export async function speak(parts, { secret = false } = {}) {
  const my = ++vtok;
  hush();
  if (fast) { onCaption(''); return true; }
  talking = true;
  // a spoken text may be several clips (text, recorded sound, text…): arrays are flattened
  const list = parts.flat(3).filter(p => p !== null && p !== undefined && p !== 0);
  preload(list.filter(p => typeof p === 'string' && files.has(p)));
  for (let part of list) {
    if (my !== vtok) return false;
    if (typeof part === 'number') { await sleep(part); continue; }
    // an optional line not recorded yet: its fallback is said instead, or nothing (never a sound failure)
    if (!known.has(part) && Object.prototype.hasOwnProperty.call(optional, part)) {
      if (optional[part] && known.has(optional[part])) part = optional[part];
      else if (!testMode) continue;
    }
    if (known.has(part)) {
      onCaption('');
      // debug fixture: a planned clip is silence for as long as it would take to say (no sound, so no streak change)
      if (pretend.has(part)) { await sleep(estimate(part) * 1000); continue; }
      const clip = await loadClip(part);
      if (my !== vtok) return false;
      if (!clip) { failed(part, 'load'); continue; }
      await say([part]);
      if (my !== vtok) return false;
      // iOS: an interrupted or suspended context plays nothing although the clip "ended"
      const state = audio()?.state;
      if (state && state !== 'running') failed(part, 'blocked'); else streak = 0;
      continue;
    }
    if (!testMode) { failed(part, 'missing'); continue; }
    onCaption(secret ? '🔇 (voix à générer)' : '🔇 « ' + (captions[part] || part) + ' »');
    await sleep(estimate(part) * 1000);
  }
  if (my !== vtok) return false;
  onCaption('');
  talking = false;
  return true;
}
export const stop = () => { vtok++; talking = false; hush(); sleepers.forEach(f => f()); onCaption(''); };
export const warm = keys => preload(keys.filter(k => files.has(k)));
/** After a tap (a user gesture, needed on iOS): wakes the sound up and checks that these clips load and that the
 * sound is running, without playing them. Resolves true when the item can be heard again. */
export async function canPlay(keys) {
  unlock();
  const ctx = audio();
  if (!ctx) return false;
  if (ctx.state !== 'running') { try { await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* still blocked */ } }
  const list = [...keys].filter(k => typeof k === 'string' && files.has(k));
  const clips = await Promise.all(list.map(k => loadClip(k)));
  return ctx.state === 'running' && clips.every(Boolean);
}
export { sfx };
