/* The last errors of the page and the last sound failures (kept on the device, shown in the parents' area to send
 * with a bug report; nothing leaves the device by itself). */
const DIAG_KEY = 'licorne.parcours.diag';
const SOUND_KEY = 'licorne.parcours.sound';
function read(key) {
  try { const list = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(list) ? list : []; } catch (e) { return []; }
}
export function diagnostics() { return read(DIAG_KEY); }
export function logDiag(msg, where = {}) {
  const entry = { at: new Date().toISOString(), screen: document.body?.dataset.pscreen || '', step: where.step || '', msg: String(msg).slice(0, 240) };
  try { localStorage.setItem(DIAG_KEY, JSON.stringify([...diagnostics(), entry].slice(-20))); } catch (e) { /* storage unavailable */ }
  return entry;
}
/** Sound failures: {at, key, reason ('load' | 'blocked' | 'missing'), step}. */
export function soundLog() { return read(SOUND_KEY); }
export function logSound({ key, reason, step = '' }) {
  const entry = { at: new Date().toISOString(), key: String(key).slice(0, 60), reason, step };
  try { localStorage.setItem(SOUND_KEY, JSON.stringify([...soundLog(), entry].slice(-30))); } catch (e) { /* storage unavailable */ }
  return entry;
}
