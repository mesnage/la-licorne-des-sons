/* The adults' gate, the same everywhere a grown-up must take over: the parents' area, « Lire avec un grand » at the end
 * of a mission and mission 99's adult check. A three-digit number written in words, typed on a keypad: a pre-reader
 * cannot read it, and random taps pass about once in a thousand (insights.test.mjs). After three wrong numbers every
 * gate rests for 30 seconds. */
import { gateChallenge } from './insights.js';

const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
/* B1 (alpha): the 30-second rest survives a reload (it was a module variable). Kept on this device only. */
const REST_KEY = 'licorne.parcours.gate-rest';
let rest = 0;
try { rest = Number(window.sessionStorage.getItem(REST_KEY)) || 0; } catch (e) { rest = 0; }
const resting = () => Date.now() < rest;
const rested = until => { rest = until; try { window.sessionStorage.setItem(REST_KEY, String(until)); } catch (e) { /* storage off: this page only */ } };

/** Builds the gate inside `host` (a dialog's box or the mission panel) and calls onPass after the right number.
 * `cancel` adds an « Annuler » button; `inline` uses the compact keypad (two rows) that fits the mission panel. */
export function adultGate(host, onPass, { cancel = null, inline = false } = {}) {
  host.querySelector(':scope > .gate-box')?.remove();
  const box = el('div', 'gate-box' + (inline ? ' p-gate-inline' : ''),
    '<p class="gate-q"></p><p class="gate-typed" aria-live="polite"></p><div class="gate-keys"></div><p class="gate-msg" role="status"></p>');
  const q = box.querySelector('.gate-q'), shown = box.querySelector('.gate-typed'), keys = box.querySelector('.gate-keys'), msg = box.querySelector('.gate-msg');
  let challenge = gateChallenge(), typed = '', wrong = 0;
  const ask = () => { q.textContent = `Pour les grands : tapez le nombre « ${challenge.words} ».`; typed = ''; shown.textContent = '_ _ _'; };
  ask();
  msg.textContent = resting() ? 'Trop d’essais : attendez un peu.' : '';
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].forEach(dgt => {
    const k = el('button', 'p-next gate-key', dgt); k.type = 'button';
    k.addEventListener('click', () => {
      if (resting()) { msg.textContent = 'Trop d’essais : attendez un peu.'; return; }
      typed += dgt; shown.textContent = (typed + '___').slice(0, 3).split('').join(' ');
      if (typed.length < 3) return;
      if (typed === challenge.digits) { box.remove(); onPass(); return; }
      wrong++;
      if (wrong >= 3) { rested(Date.now() + 30000); wrong = 0; msg.textContent = 'Trop d’essais : attendez 30 secondes.'; }
      else msg.textContent = 'Ce n’est pas ce nombre. Essayez celui-ci :';
      box.classList.remove('p-nope'); void box.offsetWidth; box.classList.add('p-nope');
      challenge = gateChallenge(); ask();
    });
    keys.append(k);
  });
  if (cancel) {
    const c = el('button', 'p-next secondary gate-cancel', 'Annuler'); c.type = 'button';
    c.addEventListener('click', () => { box.remove(); cancel(); });
    box.append(c);
  }
  host.append(box);
  box.scrollIntoView?.({ block: 'nearest' });
  return box;
}
