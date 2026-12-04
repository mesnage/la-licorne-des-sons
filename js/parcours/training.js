/* « Entraînement » (owner's request, 4 Dec): free practice lists next to « Ma chambre », open from the start and
 * independent of the 100 missions. The exercises are those of the live game (the voice says a letter, a sound or a
 * word; the child picks one of three doors), played inside the parcours: its painted scene, doors, HUD and feedback,
 * with the parcours' own step formats (F1 « listen, find it written », F4 « read, touch the picture », F5 « read, touch
 * the voice that says it »).
 *
 * The lists come from content/parcours/training.json (tools/parcours/training_build.py, checked with segment.py).
 * Everything is said by Guillaume; letters and syllables inside a full sentence (« Trouve la lettre, M ! »).
 * A training session never changes the path: no mastery evidence, no mission, revision, stone or chest; its answers
 * go to the parents' tracker under « entrainement:<list> » only, and it earns crystals but no spin of the wheel.
 *
 * buildTraining() is pure and deterministic for (list, seed, history) (tools/parcours/training.test.mjs).
 * The card rules of the main game hold on every question: never two cards with the same sound, never two « e »
 * family cards, no two close sounds side by side (p/b, f/v, i/u…), a wrong card is never a letter or sound of the
 * target's word, and a wrong word is never inside the target (or the target inside it). */
import { rng, shuffle } from './rng.js';
import { illustration } from '../illustrations.js';

export const TRAINING_URL = 'content/parcours/training.json';
/** Three small groups of questions (HUD stops), so a session has two short walks, like a revision. */
export const TRAINING_STOPS = ['warm', 'read', 'mystery'];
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

/* ---------- one question ---------- */
function letterFoils(list, target, R) {
  const kind = list.kind;
  const pool = shuffle(list.items.filter(x => x.g !== target.g), R);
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
function wordFoils(list, target, R, { pics = false } = {}) {
  const first = phs(target.ph)[0], last = phs(target.ph).at(-1), n = phs(target.ph).length;
  const pool = list.items.filter(w => w !== target && (!pics || (w.pic && w.pic !== target.pic)))
    .map(w => ({ w, k: (phs(w.ph)[0] === first ? 0 : 1) + (phs(w.ph).at(-1) === last ? -0.4 : 0) + Math.abs(phs(w.ph).length - n) * 0.3 + R() * 0.8 }))
    .sort((a, b) => a.k - b.k).map(x => x.w);
  const out = [];
  for (const w of pool) { if (out.length >= 2) break; if (fits('word', w, [target, ...out], target) && (!pics || !out.some(o => o.pic === w.pic))) out.push(w); }
  return out;
}
const itemId = it => it.id ?? it.t;

function letterStep(list, target, R) {
  const foils = letterFoils(list, target, R);
  if (foils.length < 2) return null;
  const options = shuffle([target, ...foils], R).map(x => ({ id: x.g, label: x.label, audio: null, item: itemId(x) }));
  return { fmt: 'F1', prompt: 'tr', sound: target.sound, options, answer: target.g, skills: [] };
}
function wordStep(data, list, target, R, fmt) {
  if (target.listen || !target.tiles) fmt = 'F1';
  if (fmt === 'F4' && !target.pic) fmt = 'F5';
  const foils = wordFoils(list, target, R, { pics: fmt === 'F4' });
  if (foils.length < 2) return fmt === 'F1' ? null : wordStep(data, list, target, R, 'F1');
  const word = { t: target.t, a: target.a, tiles: target.tiles || [], ph: target.ph };
  const all = shuffle([target, ...foils], R);
  if (fmt === 'F1') return { fmt, prompt: 'tr', sound: [data.mot, 200, target.a], options: all.map(w => ({ id: nfc(w.t), label: w.t, audio: null, item: itemId(w) })), answer: nfc(target.t), skills: [] };
  if (fmt === 'F4') return { fmt, prompt: 'f4', word, options: all.map(w => ({ id: nfc(w.t), pic: w.pic, audio: w.a, item: itemId(w) })), answer: nfc(target.t), skills: [] };
  return { fmt: 'F5', prompt: 'f5', word, options: all.map((w, i) => ({ id: nfc(w.t), audio: w.a, label: '', aria: 'Voix ' + (i + 1), item: itemId(w) })), answer: nfc(target.t), skills: [] };
}

/* ---------- a session ---------- */
/** The questions of one session: the items she met least often first (`seen`: item -> times), at most twice the same
 * letter (seven vowels for twelve questions), never the same letter twice in a row; formats alternate for words. */
export function buildTraining(data, listId, { seed = 1, seen = {} } = {}) {
  const list = listOf(data, listId);
  if (!list) return null;
  const R = rng(seed), n = Math.min(data.session || 12, list.items.length);
  const ranked = shuffle(list.items, R).sort((a, b) => (seen[itemId(a)] || 0) - (seen[itemId(b)] || 0));
  const groups = new Set(list.items.map(x => x.g ?? itemId(x))).size, most = Math.ceil(n / groups);
  const per = new Map(), chosen = [];
  for (const it of ranked) {
    if (chosen.length >= n) break;
    const g = it.g ?? itemId(it);
    if ((per.get(g) || 0) >= most) continue;
    per.set(g, (per.get(g) || 0) + 1); chosen.push(it);
  }
  // never the same letter on two questions in a row
  let order = shuffle(chosen, R);
  for (let tries = 0; tries < 20 && order.some((x, i) => i && x.g && x.g === order[i - 1].g); tries++) order = shuffle(chosen, R);
  const formats = shuffle(['F1', 'F4', 'F5'], R);
  const steps = [];
  order.forEach((it, i) => {
    const s = list.kind === 'word' ? wordStep(data, list, it, R, formats[i % 3]) : letterStep(list, it, R);
    if (s) steps.push(s);
  });
  // the first question of each format says how it works (the parcours' own instructions for F4 and F5)
  const met = new Set();
  const per3 = Math.ceil(steps.length / TRAINING_STOPS.length);
  return {
    day: 0, seed, kind: 'TRAINING', list: list.id, title: list.title, opening: data.opening,
    steps: steps.map((s, i) => { const intro = !met.has(s.prompt); met.add(s.prompt); return { ...s, intro, stop: TRAINING_STOPS[Math.min(TRAINING_STOPS.length - 1, Math.floor(i / per3))], id: `T${list.id}-${i}`, scored: true }; })
  };
}
/** Every clip a list may say (its items, the words of its doors, its lines): the voice guard of its tile. */
export function trainingKeys(data, listId) {
  const list = listOf(data, listId), keys = new Set([data.opening, data.mot]);
  const walk = v => { if (typeof v === 'string') { if (/^([PR][A-Z0-9]*|W|w|n|u|SY):/.test(v)) keys.add(v); } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => { if (!['id', 'g', 'label', 't', 'word', 'fam'].includes(k)) walk(x); }); };
  walk(list?.items || []);
  if (list?.kind !== 'word') keys.delete(data.mot);
  return keys;
}
/** The parents' tracker line of a list (« Entraînement · Voyelles »): never a mission's or a revision's. */
export function trainingTrack(data, session) {
  const list = listOf(data, session?.list);
  const group = data?.groups?.find(g => g.id === list?.group);
  const label = list && group && group.title !== list.title ? `${group.title} · ${list.title}` : list?.title || session?.list;
  return { id: 'entrainement:' + session?.list, info: { label: 'Entraînement · ' + label, category: 'path' } };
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
/** The round button's picture: a target with a star (drawn, flat fills like js/parcours/icons.js). */
export const TRAINING_ICON = '<svg class="p-ico" viewBox="0 0 64 64" aria-hidden="true" focusable="false">'
  + '<circle cx="32" cy="34" r="24" fill="#fff" stroke="#c96b80" stroke-width="3"/><circle cx="32" cy="34" r="17" fill="#f59ab8"/>'
  + '<circle cx="32" cy="34" r="10" fill="#fff"/><circle cx="32" cy="34" r="4.5" fill="#f59ab8"/>'
  + '<path d="m46 4 3.4 6.9 7.6 1.1-5.5 5.4 1.3 7.6-6.8-3.6-6.8 3.6 1.3-7.6-5.5-5.4 7.6-1.1Z" fill="#ffd25e" stroke="#e0a630" stroke-width="2.5" stroke-linejoin="round"/></svg>';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** The lists, grouped (Lettres, Sons simples, Lettres muettes, Voyelles nasales, Mots): one card each, a drawn
 * picture and a short title; a list whose voices are not recorded yet is greyed with a padlock (parents: note). */
export function renderTrainingScreen(box, data, { locked = () => false, onPick, lockIcon = '' }) {
  box.replaceChildren();
  // a group of several lists has its heading (Lettres, Mots); groups of one list (Sons simples, Lettres muettes,
  // Voyelles nasales) share one row of cards, whose own title already names them
  let singles = null;
  for (const g of data.groups) {
    let grid;
    if (g.lists.length > 1) {
      singles = null;
      const h = document.createElement('h2'); h.className = 'p-section tr-group'; h.textContent = g.title; box.append(h);
      grid = document.createElement('div'); grid.className = 'tr-lists'; grid.dataset.group = g.id; box.append(grid);
    } else {
      if (!singles) { singles = document.createElement('div'); singles.className = 'tr-lists tr-singles'; box.append(singles); }
      grid = singles;
    }
    for (const id of g.lists) {
      const l = listOf(data, id), off = locked(id);
      const stars = l.level ? `<span class="tr-level" aria-hidden="true">${'<i></i>'.repeat(l.level)}</span>` : '';
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tr-card' + (off ? ' locked' : ''); b.dataset.list = id; b.dataset.tone = l.tone || 'rose';
      b.innerHTML = `<span class="tr-ico">${illustration(l.icon, 'tr-icon')}</span><span class="tr-copy"><b>${esc(l.title)}</b><small>${esc(l.detail)}</small></span>${stars}${off ? `<span class="tr-lock">${lockIcon}</span>` : ''}`;
      b.setAttribute('aria-label', `${g.title !== l.title ? g.title + ' : ' : ''}${l.title}${off ? ' (voix à enregistrer)' : ''}`);
      if (off) b.setAttribute('aria-disabled', 'true');
      b.addEventListener('click', () => onPick(id, b, off));
      grid.append(b);
    }
  }
}
