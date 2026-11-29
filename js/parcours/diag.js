/* The last errors of the page (kept on the device, shown in the parents' area to send with a bug report). */
const DIAG_KEY = 'licorne.parcours.diag';
export function diagnostics() {
  try { return JSON.parse(localStorage.getItem(DIAG_KEY) || '[]'); } catch (e) { return []; }
}
export function logDiag(msg, where = {}) {
  const entry = { at: new Date().toISOString(), screen: document.body?.dataset.pscreen || '', step: where.step || '', msg: String(msg).slice(0, 240) };
  try { localStorage.setItem(DIAG_KEY, JSON.stringify([...diagnostics(), entry].slice(-20))); } catch (e) { /* storage unavailable */ }
  return entry;
}
