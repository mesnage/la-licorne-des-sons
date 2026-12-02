/* Two revision exercises per mission (owner's request, 2 Dec): a mission done is a yellow stone; once its two short
 * revisions are done it turns green, and a chest (plush + costume) opens only when its five missions are green.
 *
 * R1 « sons et lettres »: the mission's letter heard and found on the doors, a listening game (worlds 1-2 and contrast
 * missions), an earlier letter (spaced review) and, from the dictation's day, one word built with the stones.
 * R2 « lecture »: words with the mission's sound read (picture or voices), an invented word, « vrai mot ? » and a
 * sentence once those formats are taught; before reading (missions 1-3), blending and syllable claps.
 * Only what is taught up to and including the mission (its bank, its letters, its formats: FORMAT_FROM), only existing
 * items and recordings (every clip is one the mission itself may play: missionNeeds), the same scoring and feedback.
 * Pure and deterministic for (mission, revision, seed), like the missions (tools/parcours/revision.test.mjs). */
import { rng, shuffle } from './rng.js';
import { bank, cardsUpTo, f1, f4, f5, f6, f8, f8p, f9, fwChoice, oralSteps, intros, byPieces, SCORED, allowed, endsFoil, weakFoil, fmtKey } from './session.js';
import { region } from './layout.js';

export const REVISIONS = 2;
/** Scored items a revision aims at (≈ 2 minutes); never fewer than MIN when the mission's material allows it. */
export const REV_ITEMS = 6, REV_MIN = 5;
/** The one stop each revision shows in the HUD. */
export const REV_STOP = { 1: 'new', 2: 'read' };

const lower = s => String(s || '').toLowerCase();
const isName = w => /^\p{Lu}/u.test(w.t || '');
const fwWord = w => (w.skills || []).some(k => k.startsWith('FW:'));
const mission = (content, day) => content.missions[day - 1];

/** The correspondences a mission is about: its new letter first, then the most recently taught letters its words and
 * dictation use (a review, a book or a contrast picks its own this way); at least two when two are taught. */
export function focusCards(content, day) {
  const m = mission(content, day), cards = cardsUpTo(content, day);
  const bySkill = new Map(cards.map(c => [c.skill, c]));
  const out = [];
  const own = m.new && cards.find(c => c.skill === m.new || c.g === m.new);
  if (own) out.push(own);
  const used = new Map();
  for (const w of [...(m.words || []), ...(m.build || [])]) for (const t of w.tiles || []) { const c = bySkill.get(t.k); if (c) used.set(c.g, c); }
  [...used.values()].sort((a, b) => b.day - a.day || (a.g < b.g ? -1 : 1)).forEach(c => { if (!out.includes(c)) out.push(c); });
  [...cards].sort((a, b) => b.day - a.day).forEach(c => { if (out.length < 2 && !out.includes(c)) out.push(c); });
  return out.slice(0, 3);
}
const hasFocus = (w, focus) => (w.tiles || []).some(t => focus.some(c => c.skill === t.k));

/** Listening games (worlds 1-2, contrast missions): the mission's own first, then the two missions before. */
function listening(content, day, b, R, kinds = ['premier son', 'dernier son', 'rime', 'paires']) {
  const m = mission(content, day);
  const fromGame = g => (g && kinds.includes(g.kind) ? oralSteps(g, b, R).filter(s => s.fmt === 'F2').map(s => { const x = { ...s }; delete x.block; return x; }) : []);
  const own = shuffle([...fromGame(m.oral), ...fromGame(m.oral2)], R);
  const earlier = [];
  for (let d = day - 1; d >= Math.max(1, day - 3) && earlier.length < 4; d--) earlier.push(...fromGame(mission(content, d).oral));
  return { own, earlier: shuffle(earlier, R) };
}
/** Two yes / no items with different answers when possible (never « oui », « oui »). */
function takeYesNo(list, n) {
  const out = [];
  for (const s of list) {
    if (out.length >= n) break;
    if (out.some(x => x.item?.t === s.item?.t && x.kind === s.kind)) continue;
    if (out.length && out.length % 2 === 1 && s.answer === out[out.length - 1].answer && list.some(x => !out.includes(x) && x.answer !== s.answer && x.item?.t !== out[out.length - 1].item?.t)) continue;
    out.push(s);
  }
  return out;
}

/** At most two items of one format in a row when another format can come between (the order is otherwise kept). */
function spread(steps) {
  const left = [...steps], out = [];
  while (left.length) {
    const k = out.length >= 2 && fmtKey(out[out.length - 1]) === fmtKey(out[out.length - 2]) ? fmtKey(out[out.length - 1]) : null;
    const i = Math.max(0, left.findIndex(s => fmtKey(s) !== k));
    out.push(...left.splice(i, 1));
  }
  return out;
}
/** Doors first, then the panel (tiles, claps): the answers change place at most once (UX W4). */
const doorsFirst = steps => [...steps.filter(s => region(s) === 'top'), ...steps.filter(s => region(s) !== 'top')];

/* ---------- R1: sounds and letters ---------- */
function soundsAndLetters(content, day, R) {
  const m = mission(content, day), b = bank(content, day), focus = focusCards(content, day);
  const scored = [], extra = [];
  // 1. the mission's letter(s): heard, found among the doors (the first focus twice when it is the only one)
  scored.push(f1(content, focus[0], day, R));
  scored.push(f1(content, focus[1] || focus[0], day, R));
  // 2. a listening game: first / last sound, rhyme, pairs (worlds 1-2 and the contrast missions only, as in the missions)
  const oral = day <= 30 || m.kind === 'CONTRAST';
  const games = oral ? listening(content, day, b, R) : { own: [], earlier: [] };
  const heard = takeYesNo([...games.own, ...games.earlier], 2);
  scored.push(...heard);
  // 3. spaced review: an earlier letter (one of the last ten missions, one older), never one of today's focus
  const before = cardsUpTo(content, day - 1).filter(c => !focus.includes(c));
  const recent = shuffle(before.filter(c => c.day >= day - 10), R), older = shuffle(before.filter(c => c.day < day - 10), R);
  const spaced = [older[0], recent[0], older[1], recent[1]].filter(Boolean);
  const nSpaced = heard.length || allowed('F6', day) ? 1 : 2;
  spaced.slice(0, nSpaced).forEach(c => scored.push(f1(content, c, day, R)));
  // 4. sound -> letters: one word with the mission's sound built with the stones (from the dictation's day); without a
  // listening game (worlds 3-7) a second one, an earlier word (spaced): never four letter questions in a row
  if (allowed('F6', day)) {
    const builds = [...(m.build || []), ...content.missions.slice(0, day - 1).reverse().flatMap(x => x.build || [])];
    const x = builds.find(y => hasFocus(y, focus.slice(0, 1))) || builds.find(y => hasFocus(y, focus)) || builds[0];
    if (x) extra.push(f6(x, R));
    if (!heard.length) {
      const old = shuffle(content.missions.slice(0, Math.max(0, day - 3)).flatMap(y => y.build || []).filter(y => lower(y.t) !== lower(x?.t) && (y.tiles || []).length <= 4), R);
      if (old[0]) extra.push(f6(old[0], R));
    }
  }
  // fill: more of the listening games, then the other spaced letters, then the focus letters again
  // (three items of one listening game at most: never four alike in a row)
  const fill = [...takeYesNo([...games.own, ...games.earlier].filter(s => !heard.includes(s) && !heard.some(h => h.item?.t === s.item?.t && h.kind === s.kind)), 1),
    ...spaced.slice(nSpaced).map(c => f1(content, c, day, R)), ...focus.map(c => f1(content, c, day, R))];
  // never more than three letter questions in a row (TEMPLATE.run)
  const target = heard.length ? REV_ITEMS - extra.length : Math.min(3, REV_ITEMS - extra.length);
  for (const s of fill) { if (scored.length >= target) break; scored.push(s); }
  // syllable claps (days 1-2, four cards) and the dictation stay in the panel, after the doors
  if (scored.length + extra.length < REV_MIN) listening(content, day, b, R, ['syllabes']).own.slice(0, REV_MIN - scored.length - extra.length).forEach(s => extra.push(s));
  return doorsFirst([...spread(scored), ...extra]).map(s => (s.fmt === 'F2' ? { ...s, ynHelp: day <= 2 } : s));
}

/* ---------- R2: reading ---------- */
function preReading(content, day, b, R) {
  const m = mission(content, day), out = [];
  const lead = (m.words || []).find(w => (w.tiles || []).length >= 2 && !fwWord(w));
  if (lead) out.push({ fmt: 'F3', prompt: 'f3', word: lead, skills: [] });
  const fusion = oralSteps(m.blend, b, R).filter(s => s.fmt === 'F2');
  const claps = [m.oral, m.oral2].filter(g => g?.kind === 'syllabes').flatMap(g => shuffle(oralSteps(g, b, R), R));
  const earlier = [];
  for (let d = day - 1; d >= 1; d--) earlier.push(...oralSteps(mission(content, d).oral, b, R).filter(s => s.fmt === 'F2' && region(s) === 'top'));
  const take = Math.max(0, REV_MIN - fusion.length - Math.min(claps.length, 3));
  const doors = takeYesNo(shuffle(earlier, R), take);
  // claps (cards in the panel) first, then the doors: the answers change place once
  out.push(...claps.slice(0, 3), ...spread([...fusion, ...doors]));
  return out.map(s => (s.fmt === 'F2' ? { ...s, ynHelp: day <= 2 } : s));
}

function reading(content, day, R) {
  const m = mission(content, day), b = bank(content, day), focus = focusCards(content, day);
  // before reading is taught (missions 1-3): a guided blend of the day's word, then blending by ear (the day's own
  // items), syllable claps and the earlier missions' listening games (all clips the mission itself may play)
  if (!allowed('F5', day)) return preReading(content, day, b, R);
  const heardNow = new Set();
  const words = [];
  // a word heard as a voice of an earlier item is never then read (the answer would come from memory)
  const asStep = (w, strict) => {
    if (heardNow.has(lower(w.t))) return null;
    const pic = w.pic && allowed('F4', day) ? f4(w, b, R, m.kind === 'NEW' && w.gpc ? ['fl', 'new'] : ['fl']) : null;
    if (pic) return pic;
    if (strict && day <= 30 && !endsFoil(w)) return null;
    const s = f5(w, b, R);
    if (!s || !s.options.every(o => o.id === s.answer || !weakFoil(w, { t: o.id }))) return null;
    s.options.forEach(o => heardNow.add(lower(o.id)));
    return s;
  };
  const readable = w => (w.tiles || []).length >= 2 && (!fwWord(w) || (m.kind === 'FUNC' && day > 30)) && !(w.syl && !(w.voiced && day <= 8));
  const own = (m.words || []).filter(readable);
  const earlier = b.words.filter(w => w.day < day && readable(w) && !isName(w));
  // the mission's words with its sound first, its other words, then earlier words with its sound (most recent first),
  // then older words (spaced review); never the same word twice
  const order = [...shuffle(own.filter(w => hasFocus(w, focus.slice(0, 1))), R), ...shuffle(own.filter(w => !hasFocus(w, focus.slice(0, 1))), R),
    ...shuffle(earlier.filter(w => hasFocus(w, focus) && w.day >= day - 10), R), ...shuffle(earlier.filter(w => w.day < day - 10 || !hasFocus(w, focus)), R)];
  const seen = new Set();
  const others = [];
  // a sentence once sentences are read (two in a sentence or fluency mission), with a picture or three voices
  if (allowed('F8', day)) {
    const n = ['SENTENCE', 'FLUENCY', 'BOOK'].includes(m.kind) ? 2 : 1;
    const pool = [...shuffle(m.story || [], R), ...content.missions.slice(14, day - 1).reverse().flatMap(x => (x.story || []).filter(s => s.pic || s.scene))];
    const chosen = [];
    for (const s of pool) {
      if (chosen.length >= n) break;
      const step = (allowed('F8P', day) && f8p(s, b, R, day)) || f8(s, R);
      if (step && !chosen.some(c => c.sentence.t === s.t)) chosen.push(step);
    }
    others.push(...chosen);
  }
  // et / est and the other little words of a FUNC mission: chosen in writing (the gap sentences)
  if (m.kind === 'FUNC' && (m.fw || []).length) shuffle(m.fw, R).slice(0, 2).forEach(x => others.push(fwChoice(x, R)));
  // an invented word read with voices (« mot de licorne ») once they are met
  if (allowed('F7', day) || m.pprompt) {
    const p = [...shuffle(m.pseudo || [], R), ...shuffle(b.pseudo.filter(x => x.day < day && x.day >= day - 10), R)][0];
    const s = p && f5(p, b, R, 'F7');
    if (s) { others.push(m.pprompt && (m.pseudo || []).includes(p) ? { ...s, prompt: m.pprompt } : s); s.options.forEach(o => heardNow.add(lower(o.id))); }
  }
  // « vrai mot ? » once the game is met: a word every child knows, or an invented word
  if (allowed('F9', day)) {
    const real = R() < 0.5;
    const pick = real ? shuffle(b.words.filter(w => w.known && (w.sylTiles || w.tiles).length >= 2 && !isName(w)), R)[0]
      : shuffle([...(m.pseudo || []), ...b.pseudo.filter(x => x.day < day)].filter(w => (w.sylTiles || w.tiles || []).length >= 2), R)[0];
    if (pick) others.push(f9(pick, real && !pick.pseudo));
  }
  // missions 4-7 have no sentence or invented word yet: four words and the day's blending by ear between them
  const early = !allowed('F8', day);
  const wanted = early ? 4 : Math.max(3, REV_ITEMS - others.length);
  // first the words a first-and-last-letter reader cannot guess; in the first missions (four words exist) the others too
  for (const strict of [true, false]) {
    for (const w of order) {
      if (words.length >= wanted) break;
      if (seen.has(lower(w.t))) continue;
      const s = asStep(w, strict);
      if (s) { seen.add(lower(w.t)); words.push(s); }
    }
  }
  // the invented / real word decided above is never also a word read with voices
  let out = [...words, ...others].filter((s, i, all) => s.fmt !== 'F9' || !all.some(x => x !== s && lower(x.word?.t) === lower(s.word?.t)));
  // missions 4-7 (a, i, l, r: a handful of words): the day's blending by ear completes the revision
  if (early || out.length < REV_MIN) out.push(...oralSteps(m.blend, b, R).filter(s => s.fmt === 'F2').slice(0, Math.max(REV_MIN, REV_ITEMS) - out.length));
  out = spread(out);
  // « mot de licorne ! » said right before « vrai mot ? » would give its answer away (session.js groupF9)
  const f7 = out.findIndex((s, i) => s.fmt === 'F7' && out[i + 1]?.fmt === 'F9');
  if (f7 >= 0) out.push(...out.splice(f7, 1));
  return doorsFirst(out).slice(0, REV_ITEMS + 1);
}

/**
 * Revision `n` (1 or 2) of mission `day`: {day, seed, kind: 'REVISION', rev, steps}. Steps carry ids `V<day>.<n>-<i>`,
 * one stop (REV_STOP), their instruction the first time a prompt appears, and the missions' scoring.
 */
export function buildRevision(content, day, n = 1, learner = {}, { seed = 1 } = {}) {
  if (!mission(content, day)) throw new Error('Mission inconnue ' + day);
  const rev = n === 2 ? 2 : 1;
  const R = rng((seed >>> 0) * 1009 + day * 17 + rev * 7919);
  const raw = rev === 1 ? soundsAndLetters(content, day, R) : reading(content, day, R);
  const steps = intros(raw.filter(Boolean).map(byPieces)).map((s, i) => {
    const x = { ...s, stop: REV_STOP[rev] };
    delete x.prio; delete x.alt; delete x.lead; delete x.block;
    return { ...x, id: `V${day}.${rev}-${i}`, scored: SCORED.has(x.fmt) };
  });
  return { day, seed, kind: 'REVISION', rev, steps };
}

/* ---------- yellow and green stones, and the chests ---------- */
/** Revisions done for mission `day` (0, 1 or 2). `profile.rev[day]` = {1: time, 2: time}. */
export const revCount = (p, day) => { const r = p?.rev?.[day]; return r ? (r[1] ? 1 : 0) + (r[2] ? 1 : 0) : 0; };
/** Green: the mission is done and both its revisions too. */
export const isGreen = (p, day) => !!p?.done?.[day] && revCount(p, day) >= REVISIONS;
/** The revision a tap on « Révision » plays: the first not done (the first again once both are done). */
export const nextRevision = (p, day) => (!p?.rev?.[day]?.[1] ? 1 : !p.rev[day][2] ? 2 : 1);

/** One chest every five missions: chest g holds plush g and costume g and belongs to missions 5g+1 … 5g+5. */
export const CHEST_SIZE = 5, CHESTS = 20;
export const chestOf = day => Math.floor((day - 1) / CHEST_SIZE);
export const chestDays = g => Array.from({ length: CHEST_SIZE }, (_, i) => g * CHEST_SIZE + i + 1);
/** The stone that shows chest g on the path (the fifth of its missions). */
export const chestDay = g => (g + 1) * CHEST_SIZE;
/** {g, greens (0-5), done (yellow or green), open}: a chest received earlier stays open, whatever its stones. */
export function chestState(p, g) {
  const days = chestDays(g);
  return { g, greens: days.filter(d => isGreen(p, d)).length, done: days.filter(d => p?.done?.[d]).length, open: (p?.chests || []).includes(g) };
}
/** The next chest to open (the lowest one not opened yet), or null when all twenty are open. */
export function nextChest(p) {
  for (let g = 0; g < CHESTS; g++) if (!(p?.chests || []).includes(g)) return chestState(p, g);
  return null;
}

/**
 * Records revision `n` of mission `day` as done (mutates the profile, inside store.update). Returns {before, after,
 * green (now), turned (became green now), chest (number opened now, or null)}. Replays change nothing.
 */
export function completeRevision(p, day, n, at = Date.now()) {
  p.rev = p.rev || {};
  const before = revCount(p, day), wasGreen = isGreen(p, day);
  const r = { ...(p.rev[day] || {}) };
  if (!r[n]) r[n] = at;
  p.rev[day] = r;
  const green = isGreen(p, day);
  return { before, after: revCount(p, day), green, turned: green && !wasGreen, chest: green && !wasGreen ? openChest(p, day) : null };
}
/** Opens the chest of mission `day` when its five missions are green and it was not received yet (mutates the profile;
 * after a revision, or after a mission whose revisions were played first in the adults' test mode). Returns its number. */
export function openChest(p, day) {
  const g = chestOf(day), st = chestState(p, g);
  if (g >= CHESTS || st.greens < CHEST_SIZE || st.open) return null;
  p.chests = [...(p.chests || []), g];
  return g;
}
