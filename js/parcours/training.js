/* « La roue des trésors » (owner, 4–5 Dec; first called « Entraînement »): free practice lists next to « Ma chambre »,
 * open from the start and independent of the 100 missions. The exercises are those of the live game (the voice says a
 * letter, a sound or a word; the child picks one of three doors), played inside the parcours: its painted scene, doors
 * and feedback, with the parcours' own step formats (F1 « listen, find it written », F4 « read, touch the picture », F5
 * « read, touch the voice that says it »).
 *
 * Owner, 5 Dec: a round is the online game's adventure (js/prototype/app.js, model.js AdventureSession): twenty
 * questions, Paillette walks one step at every right answer, ten crystals a world and then the portal to the next
 * world, a refuge at five; a mistake takes her back to the refuge or to the world's start, and the questions from there
 * are asked again. Every finished round earns one spin of the family wheel (when the parents turned it on). The world
 * can be chosen and changed during the round (the online game's world picker and its saved choice).
 *
 * The lists come from content/parcours/training.json (tools/parcours/training_build.py, checked with segment.py).
 * Everything is said by Guillaume; letters and syllables inside a full sentence (« Trouve la lettre, M ! »).
 * A round never changes the path: no mastery evidence, no mission, revision, stone or chest; its answers go to the
 * parents' tracker under « entrainement:<list> » only (the id kept from the first name, so earlier counts stay).
 *
 * buildTraining() and createRound() are pure and deterministic (tools/parcours/training.test.mjs).
 * The card rules of the main game hold on every question: never two cards with the same sound, never two « e »
 * family cards, no two close sounds side by side (p/b, f/v, i/u…), a wrong card is never a letter or sound of the
 * target's word, and a wrong word is never inside the target (or the target inside it). */
import { rng, shuffle } from './rng.js';

export const TRAINING_URL = 'content/parcours/training.json';
/** The section's name (owner, 5 Dec), on the home button, its screen, the parents' tracker and the labels. */
export const TRAINING_NAME = 'La roue des trésors';
/** One stop: a round walks one step per right answer (the online adventure), never between groups of questions. */
export const TRAINING_STOPS = ['warm'];
export const HISTORY_KEY = 'licorne.entrainement.v1';

// sounds a five-year-old may confuse (revision.js): never on two doors of the same question
const CLOSE = [['a', 'A~'], ['o', 'O~'], ['o', 'u'], ['y', 'u'], ['y', 'i'], ['e', 'E'], ['e', '@'], ['E', '@'], ['2', '@'], ['e', '2'], ['E', '2'],
  ['E~', 'A~'], ['O~', 'A~'], ['f', 'v'], ['s', 'z'], ['s', 'S'], ['S', 'Z'], ['Z', 'z'], ['m', 'n'], ['p', 'b'], ['t', 'd'], ['k', 'g'], ['l', 'R']];
export const close = (a, b) => a === b || CLOSE.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
const NASAL_PH = { on: 'O~', an: 'A~', in: 'E~' };
const nfc = s => String(s || '').normalize('NFC').toLowerCase();
const phs = x => String(x || '').split(' ').filter(Boolean);

let loading = null;
/** The lists (fetched once). */
export function loadTraining(url = TRAINING_URL) {
  if (!loading) loading = fetch(url, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); }).catch(e => { loading = null; throw e; });
  return loading;
}
export const listOf = (data, id) => data?.lists?.find(l => l.id === id) || null;

/* ---------- the card rules ---------- */
/** Two words sound alike: the same sounds, or one sound apart where the two sounds are close (« papa » / « baba »). */
export function wordsClose(a, b) {
  if (a.hk && a.hk === b.hk) return true;
  const x = phs(a.ph), y = phs(b.ph);
  if (x.length !== y.length) return false;
  const diff = x.map((p, i) => [p, y[i]]).filter(([p, q]) => p !== q);
  return diff.length === 1 && close(diff[0][0], diff[0][1]);
}
/** One word inside the other, written or heard (« mot » in « moto », « lit » in « lilas »). */
export function wordsNested(a, b) {
  const s = nfc(a.t), t = nfc(b.t), p = ' ' + a.ph + ' ', q = ' ' + b.ph + ' ';
  return s.includes(t) || t.includes(s) || p.includes(q) || q.includes(p);
}
/** May `f` stand beside every card of `set` for this list kind? */
function fits(kind, f, set, target) {
  for (const s of set) {
    if (kind === 'word') {
      if (nfc(f.t) === nfc(s.t) || wordsClose(f, s) || wordsNested(f, s)) return false;
      continue;
    }
    if (f.g === s.g || f.fam === s.fam) return false;
    if (kind === 'syllable') {
      if ((f.c === s.c && close(f.v, s.v)) || (f.v === s.v && close(f.c, s.c))) return false;
      if (f.g.includes(s.g) || s.g.includes(f.g)) return false;
    } else if (kind === 'letter' && close(f.fam, s.fam)) return false;
  }
  if (kind === 'letter' || kind === 'nasal') {
    // never two « e » family cards; a wrong card is never a letter or a sound of the example word
    if (f.ef && set.some(s => s.ef)) return false;
    const word = nfc(target.word), ph = phs(target.wph);
    if (word.includes(nfc(f.g)) || ph.includes(NASAL_PH[f.fam] || f.fam)) return false;
  }
  return true;
}
/** Problems of a built question (empty when it follows the rules): used by the tests on every list and seed. */
export function questionProblems(list, step) {
  const out = [];
  const items = step.options.map(o => list.items.find(it => (it.id ?? it.t) === o.item));
  if (items.some(x => !x)) return ['option outside the list'];
  if (new Set(step.options.map(o => o.id)).size !== step.options.length) out.push('two options alike');
  if (step.options.filter(o => o.id === step.answer).length !== 1) out.push('answer missing');
  const target = items[step.options.findIndex(o => o.id === step.answer)];
  const kind = list.kind === 'word' ? 'word' : list.kind;
  items.forEach((f, i) => { if (f !== target && !fits(kind, f, items.filter((x, j) => j !== i), target)) out.push('rule broken by ' + (f.g || f.t)); });
  return out;
}

/* ---------- what she can read (science / teacher r2: every list stays open, but a round draws first the items she can
 * read at the mission she has reached; `day` = the mission that teaches the item's last correspondence) ---------- */
const NEVER = 999;
/** Can she read this item after `reached` missions? (letters, syllables, nasal spellings: the correspondence is taught;
 * words: every correspondence is taught, segment.py available_day) */
export const readable = (it, reached = Infinity) => (it.day ?? 0) <= reached;
/** The list's state at `reached`: readable items, « Bientôt : après la mission N » when too few, never a lock. */
export function listState(data, listId, reached = Infinity) {
  const list = listOf(data, listId);
  if (!list) return null;
  const ready = list.items.filter(it => readable(it, reached)).length, below = data.soonBelow || 6;
  const days = list.items.map(it => it.day ?? 0).sort((a, b) => a - b);
  const at = days[Math.min(below, days.length) - 1];
  return { ready, total: list.items.length, soon: ready < below && at < NEVER ? at : null };
}
/** « Pour toi aujourd'hui »: the list with the most items that became readable during her last ten missions (enough of
 * them readable to fill most of a round); none before the first missions. */
export function listForToday(data, reached) {
  if (!Number.isFinite(reached) || reached < 1) return null;
  // the list that holds her newest correspondence (the latest mission's sound) wins; then the one with most items of it
  let best = null, key = [-1, -1];
  for (const l of data.lists) {
    const st = listState(data, l.id, reached);
    if (st.ready < (data.soonBelow || 6)) continue;
    const days = l.items.map(it => it.day ?? 0).filter(d => d <= reached), newest = Math.max(...days);
    const k = [newest, days.filter(d => d === newest).length];
    if (k[0] > key[0] || (k[0] === key[0] && k[1] > key[1])) { best = l.id; key = k; }
  }
  return key[0] > 0 && key[0] > reached - 15 ? best : null;
}

/* ---------- one question ---------- */
function letterFoils(list, target, R, reached) {
  const kind = list.kind;
  // letters she knows first on the other doors (a known letter beside the new one), the others after
  const pool = shuffle(list.items.filter(x => x.g !== target.g), R).sort((a, b) => readable(b, reached) - readable(a, reached));
  if (kind === 'nasal') {
    // one spelling of each other sound family (on | an, en | in, ain, ein, un), like the live game
    const out = [];
    for (const fam of shuffle([...new Set(list.items.map(x => x.fam))].filter(f => f !== target.fam), R)) {
      const f = pool.find(x => x.fam === fam && fits(kind, x, [target, ...out], target));
      if (f) out.push(f);
    }
    return out.slice(0, 2);
  }
  if (kind === 'syllable') {
    // one with the same consonant, one with the same vowel: both letters must be read
    const out = [];
    const same = [x => x.c === target.c, x => x.v === target.v, () => true];
    for (const want of shuffle(same.slice(0, 2), R).concat(same[2], same[2])) {
      if (out.length >= 2) break;
      const f = pool.find(x => want(x) && fits(kind, x, [target, ...out], target));
      if (f) out.push(f);
    }
    return out;
  }
  const out = [];
  for (const f of pool) { if (out.length >= 2) break; if (!out.some(o => o.g === f.g) && fits(kind, f, [target, ...out], target)) out.push(f); }
  return out;
}
/** Two written words (or pictures, or voices) for a word question: the closest in look that follow the rules. */
function wordFoils(list, target, R, { pics = false, reached = Infinity } = {}) {
  const first = phs(target.ph)[0], last = phs(target.ph).at(-1), n = phs(target.ph).length;
  // words she can read first: an unread word on a door is only a shape (she finds the right one by elimination)
  const pool = list.items.filter(w => w !== target && (!pics || (w.pic && w.pic !== target.pic)))
    .map(w => ({ w, k: (phs(w.ph)[0] === first ? 0 : 1) + (phs(w.ph).at(-1) === last ? -0.4 : 0) + Math.abs(phs(w.ph).length - n) * 0.3 + R() * 0.8 + (readable(w, reached) ? 0 : 3) }))
    .sort((a, b) => a.k - b.k).map(x => x.w);
  const out = [];
  for (const w of pool) { if (out.length >= 2) break; if (fits('word', w, [target, ...out], target) && (!pics || !out.some(o => o.pic === w.pic))) out.push(w); }
  return out;
}
const itemId = it => it.id ?? it.t;

function letterStep(list, target, R, reached) {
  const foils = letterFoils(list, target, R, reached);
  if (foils.length < 2) return null;
  const options = shuffle([target, ...foils], R).map(x => ({ id: x.g, label: x.label, audio: null, item: itemId(x) }));
  return { fmt: 'F1', prompt: 'tr', sound: target.sound, options, answer: target.g, skills: [] };
}
function wordStep(data, list, target, R, fmt, reached) {
  // a word she cannot read yet is a « listen and find » question (F1): she hears it, then finds its written shape
  if (target.listen || !target.tiles || !readable(target, reached)) fmt = 'F1';
  if (fmt === 'F4' && !target.pic) fmt = 'F5';
  const foils = wordFoils(list, target, R, { pics: fmt === 'F4', reached });
  if (foils.length < 2) return fmt === 'F1' ? null : wordStep(data, list, target, R, 'F1', reached);
  const word = { t: target.t, a: target.a, tiles: target.tiles || [], ph: target.ph };
  const all = shuffle([target, ...foils], R);
  if (fmt === 'F1') return { fmt, prompt: 'tr', sound: [data.mot, 200, target.a], options: all.map(w => ({ id: nfc(w.t), label: w.t, audio: null, item: itemId(w) })), answer: nfc(target.t), skills: [] };
  if (fmt === 'F4') return { fmt, prompt: 'f4', word, options: all.map(w => ({ id: nfc(w.t), pic: w.pic, audio: w.a, item: itemId(w) })), answer: nfc(target.t), skills: [] };
  return { fmt: 'F5', prompt: 'f5', word, options: all.map((w, i) => ({ id: nfc(w.t), audio: w.a, label: '', aria: 'Voix ' + (i + 1), item: itemId(w) })), answer: nfc(target.t), skills: [] };
}

/* ---------- a session ---------- */
/** Every clip key of one item (its voice guard: an item whose clips are not all there yet is left out). */
export function itemKeys(it) {
  const keys = new Set();
  const walk = v => { if (typeof v === 'string') { if (/^([PR][A-Z0-9]*|W|w|n|u|SY):/.test(v)) keys.add(v); } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => { if (!['id', 'g', 'label', 't', 'word', 'fam', 'pic'].includes(k)) walk(x); }); };
  walk(it);
  return keys;
}
/** The questions of one session: first the items she can read at `reached` (the mission she has reached; Infinity in
 * the adults' test mode), the least met first (`seen`: item -> times); when they are too few the round is topped up with
 * « listen and find » questions on the items that come next on her path (h, k, z, never taught, come last). At most
 * twice the same letter (seven vowels for twelve questions), never the same letter twice in a row, never pipi or caca
 * first; formats alternate for words she can read. `usable(key)`: an item whose clips are missing is left out. */
export function buildTraining(data, listId, { seed = 1, seen = {}, reached = Infinity, usable = null } = {}) {
  const list0 = listOf(data, listId);
  if (!list0) return null;
  const list = usable ? { ...list0, items: list0.items.filter(it => [...itemKeys(it)].every(usable)) } : list0;
  if (!list.items.length) return null;
  const R = rng(seed), n = Math.min(data.session || 12, list.items.length);
  const times = it => seen[itemId(it)] || 0;
  // readable items first (least met first), then the coming ones in the order of the path (nearest first)
  const ranked = shuffle(list.items, R).sort((a, b) => {
    const ra = readable(a, reached), rb = readable(b, reached);
    if (ra !== rb) return rb - ra;
    return ra ? times(a) - times(b) : (a.day ?? 0) - (b.day ?? 0) || times(a) - times(b);
  });
  // a letter at most twice (a few readable consonants still fill a round); twenty questions on three readable nasal
  // spellings may take one up to four times, so half the round stays something she can read
  const groups = new Set(list.items.map(x => x.g ?? itemId(x))).size;
  const readGroups = new Set(list.items.filter(x => readable(x, reached)).map(x => x.g ?? itemId(x))).size;
  const most = Math.max(2, Math.ceil(n / groups), Math.min(4, Math.ceil(n / 2 / Math.max(1, readGroups))));
  const per = new Map(), chosen = [];
  for (const it of ranked) {
    if (chosen.length >= n) break;
    const g = it.g ?? itemId(it);
    if ((per.get(g) || 0) >= most) continue;
    per.set(g, (per.get(g) || 0) + 1); chosen.push(it);
  }
  // never the same letter on two questions in a row; readable items first, the « listen and find » top-ups at the end
  const notFirst = new Set(data.notFirst || []);
  const arrange = () => {
    const mine = shuffle(chosen.filter(x => readable(x, reached)), R), later = shuffle(chosen.filter(x => !readable(x, reached)), R);
    return [...mine, ...later];
  };
  const bad = o => o.some((x, i) => i && x.g && x.g === o[i - 1].g) || notFirst.has(o[0]?.t);
  let order = arrange();
  for (let tries = 0; tries < 30 && bad(order); tries++) order = arrange();
  // twenty questions on seven vowels: still the same letter twice in a row? swap in a later one of the same kind
  // (readable with readable, « listen and find » with its own), so the readable-first order holds
  for (let i = 1; i < order.length; i++) {
    if (!order[i].g || order[i].g !== order[i - 1].g) continue;
    const r = readable(order[i], reached);
    const j = order.findIndex((x, k) => k > i && readable(x, reached) === r && x.g !== order[i - 1].g && (k + 1 >= order.length || order[k + 1].g !== order[i].g) && (k - 1 === i || order[k - 1].g !== order[i].g));
    if (j > 0) [order[i], order[j]] = [order[j], order[i]];
  }
  if (notFirst.has(order[0]?.t)) { const j = order.findIndex(x => !notFirst.has(x.t)); if (j > 0) [order[0], order[j]] = [order[j], order[0]]; }
  const formats = shuffle(['F1', 'F4', 'F5'], R);
  const steps = [];
  order.forEach((it, i) => {
    const s = list.kind === 'word' ? wordStep(data, list, it, R, formats[i % 3], reached) : letterStep(list, it, R, reached);
    if (s) steps.push(readable(it, reached) ? s : { ...s, coming: true });
  });
  // the first question of each format says how it works (the parcours' own instructions for F4 and F5)
  const met = new Set();
  return {
    day: 0, seed, kind: 'TRAINING', list: list.id, title: list.title, opening: data.opening,
    steps: steps.map((s, i) => { const intro = !met.has(s.prompt); met.add(s.prompt); return { ...s, intro, stop: TRAINING_STOPS[0], id: `T${list.id}-${i}`, scored: true }; })
  };
}
/** Every clip a list may say (its items, the words of its doors, its lines). */
export function trainingKeys(data, listId) {
  const list = listOf(data, listId), keys = new Set([data.opening, data.mot]);
  for (const it of list?.items || []) for (const k of itemKeys(it)) keys.add(k);
  if (list?.kind !== 'word') keys.delete(data.mot);
  return keys;
}
/** The clips a list cannot open without (its opening line, « Trouve le mot… »), and how many of its items are fully
 * voiced: a list waits (padlock, parents' note) only when its own lines or most of its items are not recorded yet. */
export function trainingVoiced(data, listId, usable) {
  const list = listOf(data, listId);
  if (!list) return false;
  const shared = [data.opening, ...(list.kind === 'word' ? [data.mot] : [])];
  if (!shared.every(usable)) return false;
  const ok = list.items.filter(it => [...itemKeys(it)].every(usable)).length;
  return ok >= Math.min(list.items.length, Math.max(data.session || 12, 12));
}
/** The parents' tracker line of a list (« La roue des trésors · Lettres · Voyelles »): never a mission's or a revision's.
 * Its id keeps the first name (« entrainement:<list> »), so the counts kept before the new name stay on the same line. */
export function trainingTrack(data, session) {
  const list = listOf(data, session?.list);
  const group = data?.groups?.find(g => g.id === list?.group);
  const gt = group?.title.replace(/^(Les|La|Le) /, '');
  const label = list && group && gt !== list.title ? `${gt[0].toUpperCase() + gt.slice(1)} · ${list.title}` : list?.title || session?.list;
  return { id: 'entrainement:' + session?.list, info: { label: TRAINING_NAME + ' · ' + label, category: 'path' } };
}

/* ---------- what she met (variety from one session to the next), kept apart from her path ---------- */
export function createHistory(storage, key = HISTORY_KEY) {
  const read = () => { try { const v = JSON.parse(storage?.getItem(key) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
  return {
    seen: list => ({ ...(read()[list] || {}) }),
    mark(list, ids) {
      const all = read(), m = all[list] = all[list] || {};
      ids.forEach(id => { m[id] = (m[id] || 0) + 1; });
      try { storage?.setItem(key, JSON.stringify(all)); } catch (e) { /* variety only */ }
    }
  };
}
/** Items of a built session (to mark them seen). */
export const sessionItems = session => session.steps.map(s => s.options.find(o => o.id === s.answer)?.item).filter(Boolean);

/* ---------- the screen ---------- */
/** The round button's picture (« La roue des trésors »): a pastel wheel with a crystal on its hub and its pointer
 * (drawn, flat fills like js/parcours/icons.js). */
export const TRAINING_ICON = '<svg class="p-ico" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="35" r="26" fill="#fff" stroke="#c96b80" stroke-width="3"/>'
  + ['#f59ab8', '#ffd25e', '#8cc0e8', '#a6dcb6', '#c9a2ef', '#f7b27a', '#f59ab8', '#8cc0e8'].map((c, i) => { const a = i * Math.PI / 4, b = (i + 1) * Math.PI / 4, p = t => `${(32 + 22.5 * Math.sin(t)).toFixed(1)} ${(35 - 22.5 * Math.cos(t)).toFixed(1)}`; return `<path d="M32 35L${p(a)}A22.5 22.5 0 0 1 ${p(b)}Z" fill="${c}"/>`; }).join('')
  + '<circle cx="32" cy="35" r="9.5" fill="#fff" stroke="#c96b80" stroke-width="2"/><path d="M32 28.5l5 6.5-5 7-5-7Z" fill="#b98ad6" stroke="#7d5a99" stroke-width="1.4" stroke-linejoin="round"/>'
  + '<path d="M32 3.5l6.5 9.5h-13Z" fill="#5b3f73"/></svg>';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** The picture of a list: its content itself in the white disc (design r2: « a é », « b m », « ma », « on », « cha » +
 * a pale « t »), or one, two, three small stacked books for the three levels of words (drawn, flat fills). */
export function listIcon(l) {
  if (l.books) {
    const n = l.books, colors = ['#f59ab8', '#7cc6a4', '#8fb8ea'];
    const books = Array.from({ length: n }, (_, i) => {
      const y = 46 - i * 13, x = 12 + (i % 2) * 4;
      return `<rect x="${x}" y="${y}" width="${36 - (i % 2) * 4}" height="11" rx="2.5" fill="${colors[i]}"/><rect x="${x + 3}" y="${y + 3}" width="${28 - (i % 2) * 4}" height="2.5" rx="1.2" fill="#fff" opacity=".85"/>`;
    }).join('');
    // the stack centred in its disc, whatever its height
    const top = 46 - (n - 1) * 13, mid = (top + 57) / 2;
    return `<svg class="tr-icon tr-books" viewBox="6 ${mid - 24} 48 48" aria-hidden="true" focusable="false">${books}</svg>`;
  }
  const long = ((l.glyph || '') + (l.mute || '')).replace(/ /g, '').length > 3;
  return `<span class="tr-glyph${long ? ' long' : ''}" aria-hidden="true">${esc(l.glyph || l.title.slice(0, 2))}${l.mute ? `<i>${esc(l.mute)}</i>` : ''}</span>`;
}
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9Z" fill="#ffd25e" stroke="#d99a1e" stroke-width="1.6" stroke-linejoin="round"/></svg>';
/** The lists under three headings (Les lettres, Les sons, Les mots): one card each, its content as its picture and a
 * short title. All lists stay open (owner): a star « Pour toi aujourd'hui » marks the one that goes with her last
 * missions, « Bientôt : après la mission N » tells the parents when a list becomes readable (`reached`: missions done;
 * Infinity in the adults' test mode). A list whose voices are not recorded yet is greyed with a padlock. */
export function renderTrainingScreen(box, data, { locked = () => false, onPick, lockIcon = '', reached = Infinity } = {}) {
  box.replaceChildren();
  const today = listForToday(data, reached);
  for (const g of data.groups) {
    const sec = document.createElement('section'); sec.className = 'tr-block'; sec.dataset.group = g.id;
    const h = document.createElement('h2'); h.className = 'p-section tr-group'; h.textContent = g.title;
    const grid = document.createElement('div'); grid.className = 'tr-lists'; grid.dataset.group = g.id; grid.dataset.n = g.lists.length;
    sec.append(h, grid); box.append(sec);
    for (const id of g.lists) {
      const l = listOf(data, id), off = locked(id), st = listState(data, id, reached), star = today === id && !off;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tr-card' + (off ? ' locked' : '') + (star ? ' today' : ''); b.dataset.list = id; b.dataset.tone = l.tone || 'rose';
      const soon = !off && st.soon ? `<small class="tr-soon">Bientôt : après la mission ${st.soon}</small>` : '';
      b.innerHTML = `<span class="tr-ico">${listIcon(l)}</span><span class="tr-copy"><b>${esc(l.title)}</b><small class="tr-detail">${esc(l.detail)}</small>${soon}</span>`
        + (star ? `<span class="tr-star">${STAR}<em>Pour toi aujourd’hui</em></span>` : '') + (off ? `<span class="tr-lock">${lockIcon}</span>` : '');
      if (l.note) b.title = l.note;
      b.setAttribute('aria-label', `${g.title} : ${l.title}${star ? ', pour toi aujourd’hui' : ''}${st.soon && !off ? `, bientôt : après la mission ${st.soon}` : ''}${off ? ' (voix à enregistrer)' : ''}`);
      if (off) b.setAttribute('aria-disabled', 'true');
      b.addEventListener('click', () => onPick(id, b, off));
      grid.append(b);
    }
  }
}

/* ---------- the online adventure (owner, 5 Dec): js/prototype/model.js AdventureSession, checkpointFor, gagFor ---------- */
/** Twenty questions, ten crystals a world, a refuge at five (the online game's phonics modes). */
export const ROUND = 20, PER_WORLD = 10, REFUGE = 5;
/** Where a mistake takes her back: the refuge (5, 15) or the start of the world (0, 10). */
export const checkpointFor = n => Math.floor(Math.max(0, Math.floor(n)) / REFUGE) * REFUGE;
/** One round as the online adventure plays it. `index` is both the question on screen and her crystals so far (she
 * walks one step per right answer). grade(ok) → a right answer {correct, firstTry, firstCompletion, last} (then next()),
 * or a mistake {correct: false, firstMistake, checkpoint, from} (then recover(): back to the checkpoint, its questions
 * asked again). A question replayed after a mistake never counts twice (`score`: right at the first try, once). */
export function createRound(total = ROUND) {
  const mistakes = new Set(), credited = new Set();
  let index = 0, phase = total > 0 ? 'question' : 'finished', back = null, score = 0;
  return {
    get index() { return index; }, get total() { return total; }, get phase() { return phase; }, get score() { return score; },
    get finished() { return phase === 'finished'; }, get checkpoint() { return back; },
    /** The world of the round she is in (0, 1) and her crystals in it (0–10). */
    get world() { return Math.min(Math.ceil(total / PER_WORLD) - 1, Math.floor(index / PER_WORLD)); },
    get inWorld() { return index >= total ? Math.min(PER_WORLD, total - Math.floor((total - 1) / PER_WORLD) * PER_WORLD) : index % PER_WORLD; },
    missed: i => mistakes.has(i),
    grade(ok) {
      if (phase !== 'question') return null;
      if (!ok) {
        const firstMistake = !mistakes.has(index);
        mistakes.add(index); back = checkpointFor(index); phase = 'returning';
        return { correct: false, firstMistake, checkpoint: back, from: index };
      }
      const firstCompletion = !credited.has(index), firstTry = !mistakes.has(index);
      if (firstCompletion && firstTry) score++;
      credited.add(index); phase = 'feedback';
      return { correct: true, firstTry, firstCompletion, last: index === total - 1 };
    },
    next() { if (phase !== 'feedback') return false; index++; phase = index >= total ? 'finished' : 'question'; return true; },
    recover() { if (phase !== 'returning') return false; index = back; back = null; phase = 'question'; return true; }
  };
}
/** The comic beat of a walk (online gagFor, with the parcours' beats of js/meadow/gags.js): a colored prout, the
 * rainbow, the habitat's own beat at the sixth crystal, the trampoline and the magic hat; null on the other walks. */
export function gagFor(crystal, habitat) {
  if (crystal % 10 === 6 && habitat) return { meadow: 'butterfly', forest: 'crown', jungle: 'crown', beach: 'splash', ice: 'bubble', clouds: 'bubble', moon: 'moonhop', prehistoric: 'boing', desert: 'butterfly', fairy: 'bubble', peluches: 'boing' }[habitat] || null;
  return [null, 'prout', null, 'rainbow', null, null, 'boing', null, 'hat', null][(crystal - 1 + 10) % 10] || null;
}
/** The painted world chosen in the picker (shared with the online game: licorne.world-choice.v1) and the worlds
 * completed (licorne.adventure.v1, which gives the next starting world when none was chosen), like the online game. */
export const WORLD_CHOICE_KEY = 'licorne.world-choice.v1', JOURNEY_KEY = 'licorne.adventure.v1';
export function createWorldMemory(storage, { worlds = 11, suffix = '' } = {}) {
  const get = k => { try { return JSON.parse(storage?.getItem(k + suffix) ?? 'null'); } catch (e) { return null; } };
  const set = (k, v) => { try { storage?.setItem(k + suffix, JSON.stringify(v)); } catch (e) { /* the choice is only a preference */ } };
  return {
    get chosen() { const v = get(WORLD_CHOICE_KEY); return Number.isInteger(v) && v >= 0 && v < worlds ? v : null; },
    get completed() { const v = get(JOURNEY_KEY); return Number.isSafeInteger(v?.worldsCompleted) && v.worldsCompleted >= 0 ? v.worldsCompleted : 0; },
    /** The world a round starts in: her choice, else the next one after the worlds already crossed. */
    get start() { return this.chosen ?? this.completed % worlds; },
    choose(id) { if (Number.isInteger(id) && id >= 0 && id < worlds) set(WORLD_CHOICE_KEY, id); },
    complete(n) { set(JOURNEY_KEY, { worldsCompleted: this.completed + Math.max(0, n | 0) }); }
  };
}
