/* Interface pictures of the 100-mission path (UX r1 plan, item 6): one drawn set instead of system emoji, which look
 * different on every device. Same 64×64 grid and flat fills as js/illustrations.js (whose chapter-* icons are
 * reused where they exist); no filters, no gradients, so they are cheap to draw anywhere. */
import { illustration } from '../illustrations.js';

const P = {
  pause: '<rect x="16" y="12" width="12" height="40" rx="6" fill="#5b3f73"/><rect x="36" y="12" width="12" height="40" rx="6" fill="#5b3f73"/>',
  play: '<path d="M22 12.5c0-3 3.2-4.9 5.8-3.4l26 16.6c2.4 1.5 2.4 5 0 6.6l-26 16.6C25.2 50.4 22 48.5 22 45.5Z" fill="currentColor"/>',
  back: '<path d="M38 12 18 32l20 20" fill="none" stroke="#5b3f73" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
  next: '<path d="M26 12l20 20-20 20" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
  bulb: '<path d="M32 6c-11 0-19 8-19 18 0 7 4 11 7 14 2 2 3 4 3 7h18c0-3 1-5 3-7 3-3 7-7 7-14 0-10-8-18-19-18Z" fill="#ffd866" stroke="#e0a630" stroke-width="3"/><path d="M26 24q6 6 12 0" fill="none" stroke="#fff6cf" stroke-width="3" stroke-linecap="round"/><rect x="23" y="47" width="18" height="6" rx="3" fill="#9c8fb0"/><rect x="25" y="54" width="14" height="5" rx="2.5" fill="#7c6f92"/>',
  house: '<path d="M10 30 32 10l22 20" fill="#ee9aab" stroke="#c96b80" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 28h32v26H16Z" fill="#fff4e2" stroke="#c96b80" stroke-width="4" stroke-linejoin="round"/><path d="M27 54V40a5 5 0 0 1 10 0v14" fill="#c99868"/><rect x="40" y="34" width="6" height="6" rx="1.5" fill="#9fd0e6"/>',
  worlds: '<path d="M6 14l16-6 20 6 16-6v42l-16 6-20-6-16 6Z" fill="#fff4dc" stroke="#b58f5a" stroke-width="3.5" stroke-linejoin="round"/><path d="M22 8v42M42 14v42" stroke="#e2cfa5" stroke-width="3"/><path d="M13 40q8-14 17-8t17-12" fill="none" stroke="#e58a9b" stroke-width="3.5" stroke-dasharray="1 6" stroke-linecap="round"/><path d="m48 14 2 4 4 .6-3 3 .7 4.4-3.7-2-3.7 2 .7-4.4-3-3 4-.6Z" fill="#f2c14e"/>',
  books: '<rect x="8" y="40" width="46" height="12" rx="3" fill="#8cc0e8" stroke="#4f88b8" stroke-width="3"/><rect x="12" y="27" width="42" height="12" rx="3" fill="#f3a7b9" stroke="#c96b80" stroke-width="3"/><rect x="6" y="14" width="44" height="12" rx="3" fill="#ffd56b" stroke="#d9a43a" stroke-width="3"/><path d="M14 20h18M18 33h18M16 46h18" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  moon: '<path d="M40 7C20 7 9 24 12 39c3 14 16 22 30 19 6-1 10-4 13-8C35 53 22 35 33 18c2-4 5-8 7-11Z" fill="#ffe08a" stroke="#d9b04a" stroke-width="3" stroke-linejoin="round"/><path d="m50 13 1.6 3.4 3.4.4-2.6 2.4.7 3.6-3.1-1.8-3.1 1.8.7-3.6-2.6-2.4 3.4-.4Z" fill="#fff3c4"/>',
  lock: '<path d="M21 28v-7a11 11 0 0 1 22 0v7" fill="none" stroke="#a7977c" stroke-width="6" stroke-linecap="round"/><rect x="13" y="27" width="38" height="29" rx="8" fill="#d8c7a3" stroke="#a7977c" stroke-width="3"/><circle cx="32" cy="40" r="4.5" fill="#8d7c60"/><path d="M32 42v6" stroke="#8d7c60" stroke-width="4" stroke-linecap="round"/>',
  chest: '<path d="M8 28c0-10 6-16 24-16s24 6 24 16Z" fill="#c98d55" stroke="#8a5a2f" stroke-width="3" stroke-linejoin="round"/><rect x="8" y="28" width="48" height="26" rx="4" fill="#d99a5e" stroke="#8a5a2f" stroke-width="3"/><path d="M8 28h48" stroke="#8a5a2f" stroke-width="3"/><path d="M20 13v41M44 13v41" stroke="#f2c14e" stroke-width="5"/><rect x="26" y="25" width="12" height="13" rx="3" fill="#ffd866" stroke="#b88a2a" stroke-width="2.5"/><circle cx="32" cy="31" r="2" fill="#8a5a2f"/>',
  check: '<path d="M14 33l12 12 24-26" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
  star: '<path d="m32 5 8.2 16.8 18.5 2.7-13.4 13 3.2 18.4L32 47.2 15.5 55.9l3.2-18.4-13.4-13 18.5-2.7Z" fill="#ffd25e" stroke="#e0a630" stroke-width="3" stroke-linejoin="round"/>',
  gem: '<path d="M10 24 21 10h22l11 14-22 31Z" fill="#c9a2ef" stroke="#7d55a8" stroke-width="3" stroke-linejoin="round"/><path d="M10 24h44M21 10l11 45 11-45M21 10l-1 14m24-14 1 14" fill="none" stroke="#7d55a8" stroke-width="2"/><path d="M23 13 16 22h10Z" fill="#efe0ff"/>',
  // the six stops of a mission (HUD), in full colour
  sun: '<g stroke="#f2a93b" stroke-width="5" stroke-linecap="round"><path d="M32 4v8M32 52v8M4 32h8M52 32h8M12 12l6 6M46 46l6 6M12 52l6-6M46 18l6-6"/></g><circle cx="32" cy="32" r="14" fill="#ffd25e" stroke="#e0a630" stroke-width="3"/>',
  sparkle: '<path d="M30 6c2 13 6 18 20 21-14 3-18 8-20 21-2-13-6-18-20-21 14-3 18-8 20-21Z" fill="#f59ab8" stroke="#d76891" stroke-width="3" stroke-linejoin="round"/><path d="M50 40c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9Z" fill="#ffd25e"/>',
  blocks: '<rect x="7" y="33" width="24" height="24" rx="4" fill="#f7b27a" stroke="#cf7f43" stroke-width="3"/><rect x="33" y="33" width="24" height="24" rx="4" fill="#8cc0e8" stroke="#4f88b8" stroke-width="3"/><rect x="20" y="8" width="24" height="24" rx="4" fill="#f59ab8" stroke="#d76891" stroke-width="3"/><path d="M27 26l5-12 5 12m-8-4h6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  horn: '<path d="M18 58 40 6l6 52Z" fill="#ffd866" stroke="#d9a43a" stroke-width="3" stroke-linejoin="round"/><path d="m22 50 21-6M26 40l16-6M30 30l11-5M34 20l6-3" stroke="#e8a3c5" stroke-width="4" stroke-linecap="round"/><path d="M52 12c1 4 2 5 6 6-4 1-5 2-6 6-1-4-2-5-6-6 4-1 5-2 6-6Z" fill="#9fd8e8"/>',
  night: '<path d="M38 8C20 9 10 25 13 39c3 13 16 21 29 18 6-1 10-4 13-8C35 51 24 34 33 19c1-4 3-8 5-11Z" fill="#c3b0f0" stroke="#8a72c7" stroke-width="3" stroke-linejoin="round"/><path d="m48 14 2 4.3 4.6.6-3.4 3.2.9 4.6-4.1-2.3-4.1 2.3.9-4.6-3.4-3.2 4.6-.6Z" fill="#ffd25e"/>',
  // what kind of mission a stone is (the child sees a picture, the parent reads the card)
  pebbles: '<ellipse cx="22" cy="40" rx="15" ry="11" fill="#c9bfae" stroke="#9a8f7c" stroke-width="3"/><ellipse cx="42" cy="34" rx="15" ry="12" fill="#e3d9c6" stroke="#9a8f7c" stroke-width="3"/><path d="M36 29q5-3 10 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  pair: '<circle cx="22" cy="32" r="15" fill="#f59ab8" stroke="#d76891" stroke-width="3"/><circle cx="42" cy="32" r="15" fill="#8cc0e8" stroke="#4f88b8" stroke-width="3" opacity=".92"/>',
  shooting: '<path d="M6 48 30 30M10 58l22-16M4 38l20-14" stroke="#f2c14e" stroke-width="4" stroke-linecap="round" opacity=".7"/><path d="m44 8 5.3 10.8 11.9 1.7-8.6 8.4 2 11.9L44 35.2l-10.6 5.6 2-11.9-8.6-8.4 11.9-1.7Z" fill="#ffd25e" stroke="#e0a630" stroke-width="3" stroke-linejoin="round"/>',
  wind: '<path d="M6 24h34a8 8 0 1 0-8-8M6 36h44a8 8 0 1 1-8 8M6 48h20" fill="none" stroke="#7fb9c9" stroke-width="5" stroke-linecap="round"/>',
  book: '<path d="M10 10h38a6 6 0 0 1 6 6v38H16a6 6 0 0 1-6-6Z" fill="#f2c14e" stroke="#b88a2a" stroke-width="3" stroke-linejoin="round"/><path d="M16 48h38v6H16a3 3 0 0 1 0-6Z" fill="#fff6dc" stroke="#b88a2a" stroke-width="3" stroke-linejoin="round"/><path d="m33 17 3.4 6.9 7.6 1.1-5.5 5.4 1.3 7.6-6.8-3.6-6.8 3.6 1.3-7.6-5.5-5.4 7.6-1.1Z" fill="#fff3c4"/>'
};

/** An inline SVG picture (aria-hidden: the button that holds it carries the label). */
export function icon(name, cls = '') {
  if (!P[name]) return illustration(name, 'p-ico ' + cls);
  return `<svg class="p-ico ${cls}" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${P[name]}</svg>`;
}

/** The picture of each stop of a mission (HUD). */
export const STOP_PICTURES = { warm: 'sun', new: 'sparkle', read: 'chapter-words', build: 'blocks', mystery: 'horn', story: 'night' };
/** The picture on a stone of the path for each kind of mission (NEW missions show their letter once done). */
export const KIND_PICTURES = { PRACTICE: 'pebbles', CONTRAST: 'pair', FUNC: 'chapter-sentences', SENTENCE: 'chapter-sentences', TRANSFER: 'shooting',
  FLUENCY: 'wind', CHECKPOINT: 'star', CHECK: 'star', BOOK: 'book', NEW: 'sparkle' };
