/* Paillette 100 jours without a connection. One app, one worker (UX r5 plan, item 3): parcours.html registers the very
 * same address as index.html (js/pwa.js), sw.js on scope ./, so going from one page to the other never replaces the
 * worker nor empties the other's caches. The worker keeps the parcours' list (js/parcours/offline-files.js: page, code,
 * content, pictures; a missing file is skipped instead of failing) next to the game's, and every voice once it has
 * been fetched. This module registers that worker for parcours.html (or finds it already there), fetches the voices of the missions to come ahead of
 * time (the worker keeps them), and tells the parents' area where things stand.
 * Automated browsers (navigator.webdriver) stay without a worker unless the address has ?pwa=1, like the main game. */

const listeners = new Set();
const state = { worker: 'unknown', progress: null, missing: 0 };
export const offlineState = () => ({ ...state });
export function onOfflineChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function set(patch) {
  Object.assign(state, patch);
  listeners.forEach(fn => { try { fn(offlineState()); } catch (e) { /* a listener's problem stays there */ } });
}

let registered = null;
/** The game's one worker address, the same as js/pwa.js registers for index.html. */
export const WORKER_URL = 'sw.js';
export function registerOffline() {
  if (registered) return registered;
  const sw = navigator.serviceWorker;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  if (!sw || (location.protocol !== 'https:' && !local)) { set({ worker: 'unsupported' }); return (registered = Promise.resolve(null)); }
  if (navigator.webdriver && !/[?&]pwa=1(&|$)/.test(location.search)) { set({ worker: 'off' }); return (registered = Promise.resolve(null)); }
  sw.addEventListener('message', e => {
    if (e.data?.type === 'licorne:offline') set({ progress: { done: e.data.done, total: e.data.total }, missing: e.data.missing || 0 });
    if (e.data?.type === 'licorne:version') set({ missing: e.data.missing || 0 });
  });
  sw.addEventListener('controllerchange', () => set({ worker: 'ready', progress: null }));
  registered = sw.register(WORKER_URL, { updateViaCache: 'none' }).then(reg => {
    reg.active?.postMessage('licorne:version');
    // once a day at most the worker revalidates its list and fetches a file it had to skip
    setTimeout(() => { if (navigator.onLine) sw.controller?.postMessage('licorne:refresh'); }, 15000);
    const watch = w => {
      if (!w) return;
      const changed = () => {
        if (w.state === 'activated') set({ worker: 'ready', progress: null });
        if (w.state === 'redundant' && !reg.active) set({ worker: 'error' });
      };
      w.addEventListener('statechange', changed); changed();
    };
    if (reg.installing) { set({ worker: 'installing' }); watch(reg.installing); }
    else if (reg.active) set({ worker: sw.controller ? 'ready' : 'installing' });
    reg.addEventListener('updatefound', () => { if (!reg.active) set({ worker: 'installing' }); watch(reg.installing); });
    return reg;
  }).catch(() => { set({ worker: 'error' }); return null; });
  return registered;
}

const absolute = url => new URL(url, location.href).href;
const inflight = new Map();
/** Fetches one file through the worker, which keeps it; a file already kept is not fetched again. */
function keepOne(url) {
  if (inflight.has(url)) return inflight.get(url);
  const job = (async () => {
    try { if (await caches.match(absolute(url))) return true; } catch (e) { /* no cache storage */ }
    if (navigator.onLine === false) return false;
    try { const r = await fetch(absolute(url)); if (!r.ok) return false; await r.arrayBuffer(); return true; } catch (e) { return false; }
  })();
  inflight.set(url, job);
  job.then(ok => { if (!ok) inflight.delete(url); });  // a failure is retried next time
  return job;
}

/** Keeps these files (voices) on the device, two at a time. Without a worker in control nothing would be kept:
 * then nothing is fetched. Resolves {done, failed, total, skipped}. */
export async function keepVoices(urls, { onProgress = () => {}, cancelled = () => false, width = 2 } = {}) {
  const list = [...new Set(urls)];
  if (!navigator.serviceWorker?.controller || typeof caches === 'undefined') return { done: 0, failed: 0, total: list.length, skipped: true };
  let done = 0, failed = 0, next = 0;
  const worker = async () => {
    while (next < list.length && !cancelled()) {
      const url = list[next++];
      if (await keepOne(url)) done++; else failed++;
      onProgress({ done, failed, total: list.length });
    }
  };
  await Promise.all(Array.from({ length: Math.min(width, list.length) }, worker));
  return { done, failed, total: list.length, skipped: false };
}

/** How many of these files are kept on the device. */
export async function countKept(urls) {
  if (typeof caches === 'undefined') return 0;
  let n = 0;
  for (const url of new Set(urls)) { try { if (await caches.match(absolute(url))) n++; } catch (e) { return n; } }
  return n;
}

/** Asks the browser not to delete the progress when space runs low (no prompt in Safari and Chrome). */
export async function persistStorage() {
  try { if (navigator.storage?.persist) return await navigator.storage.persist(); } catch (e) { /* not available */ }
  return false;
}
export async function storageState() {
  const out = { persisted: null, usage: null, quota: null };
  try {
    if (navigator.storage?.persisted) out.persisted = await navigator.storage.persisted();
    if (navigator.storage?.estimate) { const e = await navigator.storage.estimate(); out.usage = e.usage ?? null; out.quota = e.quota ?? null; }
  } catch (e) { /* not available */ }
  return out;
}
export const installed = () => !!(window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true);
export const apple = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* Chrome, Edge and Android offer their own install window; iPhone and iPad need the Share button. */
let offer = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; });
export const canPrompt = () => !!offer;
export async function promptInstall() {
  if (!offer) return false;
  const asked = offer; offer = null;
  try { asked.prompt(); await asked.userChoice; } catch (e) { return false; }
  return installed();
}
