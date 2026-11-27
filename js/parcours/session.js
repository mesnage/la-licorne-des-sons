/* Mission builder: turns one authored mission + the learner's evidence into an ordered list of steps.
 * Pure and deterministic for a given seed, so a mission can be rebuilt exactly after a reload.
 * Runtime NEVER invents linguistic content: every word, invented word and sentence comes from the content file. */
import { rng, shuffle, pick } from './rng.js';
import { reviewWeight } from './mastery.js';

export const STOPS = ['warm', 'new', 'read', 'build', 'mystery', 'story'];
export const STOP_LABELS = { warm: 'Réveil', new: 'Nouveau son', read: 'Lecture', build: 'Construction', mystery: 'Mots de licorne', story: 'Histoire' };
export const STOP_ICONS = { warm: '☀️', new: '✨', read: '📖', build: '🧱', mystery: '🦄', story: '🌙' };
const SCORED = new Set(['F1', 'F2', 'F4', 'F5', 'F6', 'F7', 'F8', 'F8P', 'F9', 'STORY']);
// confusable graphemes, offered first as foils so the choice is informative
const CONF = { a: ['o', 'an'], i: ['é', 'u'], o: ['ou', 'a', 'on'], u: ['ou', 'i'], 'é': ['è', 'i', 'e'], ou: ['u', 'o', 'on'],
  l: ['r', 'n'], r: ['l'], m: ['n'], n: ['m', 'gn'], f: ['v', 's'], v: ['f'], s: ['ch', 'z'], ch: ['j', 's'], j: ['ch'],
  p: ['b', 't'], b: ['d', 'p'], t: ['d', 'p'], d: ['b', 't'], c: ['g', 'qu'], g: ['c'], on: ['an', 'ou'], an: ['on', 'in'],
  in: ['an', 'un'], en: ['on', 'in'], oi: ['ou', 'au'], au: ['ou', 'eu'], eau: ['eu', 'ou'], eu: ['ou', 'u'], ai: ['é', 'oi'],
  'è': ['é'], 'ê': ['é'], e: ['é', 'eu'], gn: ['n'], qu: ['g'], ph: ['p', 'v'], un: ['on'], ain: ['an'], oin: ['oi'] };

export function index(content) {
  if (content._index) return content._index;
  const byDay = new Map(content.missions.map(m => [m.day, m]));
  const cards = Object.values(content.graphemes).filter(c => c.s);
  content._index = { byDay, cards };
  return content._index;
}

/** Real words and invented words a child can decode at `day` (inclusive), most recent first. */
export function bank(content, day) {
  const { byDay } = index(content);
  const words = [], pseudo = [];
  for (let d = day; d >= 1; d--) {
    const m = byDay.get(d);
    if (!m) continue;
    m.words.forEach(w => words.push({ ...w, day: d }));
    m.pseudo.forEach(w => pseudo.push({ ...w, day: d }));
  }
  return { words, pseudo };
}

function cardsUpTo(content, day) {
  return index(content).cards.filter(c => c.day <= day);
}

function tileDistance(a, b) {
  const x = a.tiles.map(t => t.g), y = b.tiles.map(t => t.g);
  const dp = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]);
  for (let j = 1; j <= y.length; j++) dp[0][j] = j;
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++)
    dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  return dp[x.length][y.length];
}

const lower = s => s.toLowerCase();
function uniqueBy(list, key) { const seen = new Set(); return list.filter(x => { const k = key(x); if (seen.has(k)) return false; seen.add(k); return true; }); }

/* ---------- formats ---------- */
function f1(content, card, day, R, extra = {}) {
  const pool = cardsUpTo(content, day).filter(c => c.g !== card.g && c.s !== card.s);
  const preferred = (CONF[card.g] || []).map(g => pool.find(c => c.g === g)).filter(Boolean);
  const n = day < 3 ? 2 : 3;
  let foils = uniqueBy([...shuffle(preferred, R), ...shuffle(pool, R)], c => c.s).slice(0, n - 1);
  // the very first missions have too few letters: plain shapes complete the choice (never an untaught letter)
  if (foils.length < 2) foils = [...foils, ...['○', '△'].map(g => ({ g, s: null }))].slice(0, 2);
  const options = shuffle([card, ...foils], R).map(c => ({ id: c.g, label: c.g, audio: c.s }));
  return { fmt: 'F1', prompt: 'f1', sound: card.s, options, answer: card.g, skills: [card.skill], ...extra };
}

/** Picture foils that look like the target word (same first grapheme, then similar length), so that only full
 * decoding finds the answer and the first letter alone is not enough. */
function lookalikes(target, candidates, R, n = 2) {
  const first = target?.tiles?.[0]?.g, len = target?.tiles?.length ?? 3;
  const ranked = shuffle(candidates, R).map(w => ({ w, k: (w.tiles[0]?.g === first ? 0 : 2) + Math.min(2, Math.abs(w.tiles.length - len)) + R() * 0.5 }))
    .sort((a, b) => a.k - b.k).map(x => x.w);
  return uniqueBy(ranked, w => w.pic).slice(0, n);
}

function f4(word, b, R) {
  const chosen = lookalikes(word, b.words.filter(w => w.pic && lower(w.t) !== lower(word.t) && w.pic !== word.pic), R);
  if (chosen.length < 2) return null;
  const options = shuffle([word, ...chosen], R).map(w => ({ id: lower(w.t), pic: w.pic, audio: w.a }));
  return { fmt: 'F4', prompt: 'f4', word, options, answer: lower(word.t), skills: word.skills };
}

function nearItems(target, pool, R, n = 2) {
  const others = uniqueBy(pool.filter(w => lower(w.t) !== lower(target.t)), w => lower(w.t));
  const scored = shuffle(others, R).map(w => ({ w, d: tileDistance(target, w) })).sort((a, b) => a.d - b.d);
  return scored.slice(0, n).map(x => x.w);
}

function f5(word, b, R, fmt = 'F5') {
  const pool = fmt === 'F7' ? b.pseudo : [...b.words, ...b.pseudo];
  const foils = nearItems(word, pool, R);
  if (foils.length < 2) return null;
  const options = shuffle([word, ...foils], R).map((w, i) => ({ id: lower(w.t), audio: w.a, label: '', aria: 'Voix ' + (i + 1) }));
  return { fmt, prompt: fmt === 'F7' ? 'f7' : 'f5', word, options, answer: lower(word.t), skills: word.skills };
}

function f6(build, R) {
  const tiles = shuffle([...build.tiles.map(t => ({ g: t.g, s: t.s })), ...build.distractors.map(g => ({ g, s: build.dsounds?.[g] || null }))], R)
    .map((t, i) => ({ ...t, id: i }));
  return { fmt: 'F6', prompt: 'f6', word: { t: build.t, a: build.a }, tiles, answer: build.tiles.map(t => t.g), skills: ['ENCODE'] };
}

function oralSteps(oral, b, R) {
  if (!oral) return [];
  const steps = [];
  const yn = [{ id: 'oui', label: '👍', audio: 'PI:oui' }, { id: 'non', label: '👎', audio: 'PI:non' }];
  const base = { fmt: 'F2', kind: oral.kind, skills: ['PA'] };
  if (oral.kind === 'premier son' || oral.kind === 'dernier son') {
    if (!oral.sound) return [];
    oral.items.forEach((it, i) => steps.push({ ...base, prompt: 'f2_son', sound: oral.sound, item: it, options: yn, answer: i < 2 ? 'oui' : 'non' }));
  } else if (oral.kind === 'syllabes') {
    oral.items.forEach(it => steps.push({ ...base, prompt: 'f2_syll', item: it, options: [1, 2, 3, 4].map(n => ({ id: String(n), label: '👏'.repeat(n), audio: 'PI:num' + n })), answer: String(it.n) }));
  } else if (oral.kind === 'rime') {
    const [ref, yes, no] = oral.items;
    steps.push({ ...base, prompt: 'f2_rime', ref, item: yes, options: yn, answer: 'oui' });
    steps.push({ ...base, prompt: 'f2_rime', ref, item: no, options: yn, answer: 'non' });
  } else if (oral.kind === 'paires') {
    const same = [{ id: 'pareil', label: '=', audio: 'PI:pareil' }, { id: 'different', label: '≠', audio: 'PI:different' }];
    oral.items.forEach(it => steps.push({ ...base, prompt: 'f2_paire', pair: it.pair, item: it, options: same, answer: 'different' }));
    const c = oral.items[0];
    if (c) steps.splice(Math.floor(R() * (steps.length + 1)), 0, { ...base, prompt: 'f2_paire', pair: [c.pair[0], c.pair[0]], item: c, options: same, answer: 'pareil' });
  } else if (oral.kind === 'phrase') {
    oral.items.forEach(it => {
      const opts = [...new Set([it.n - 1, it.n, it.n + 1].filter(n => n >= 1 && n <= 6))];
      steps.push({ ...base, prompt: 'f2_phrase', item: it, options: opts.map(n => ({ id: String(n), label: String(n), audio: 'PI:num' + n })), answer: String(it.n) });
    });
  } else if (oral.kind === 'fusion') {
    oral.items.forEach(it => {
      if (!it.pic) return;
      const foils = uniqueBy(shuffle(b.words.filter(w => w.pic && w.pic !== it.pic), R), w => w.pic).slice(0, 2);
      const options = shuffle([{ id: 'ok', pic: it.pic, audio: it.a }, ...foils.map(w => ({ id: lower(w.t), pic: w.pic, audio: w.a }))], R);
      steps.push({ ...base, prompt: 'f2_fusion', parts: it.parts, item: it, options, answer: 'ok' });
    });
  } else if (oral.kind === 'un ou plusieurs') {
    oral.items.forEach(it => {
      const many = /^(des|les)\s/.test(it.t);
      const noun = it.t.split(' ').pop().replace(/s$/, '');
      const pic = b.words.find(w => lower(w.t) === noun)?.pic || '🐱';
      steps.push({ ...base, prompt: 'f2_plus', item: it, options: [{ id: 'un', label: pic, audio: 'PI:un' }, { id: 'plusieurs', label: pic + pic + pic, audio: 'PI:plusieurs' }], answer: many ? 'plusieurs' : 'un' });
    });
  }
  return steps;
}

function f8(sentence, R) {
  if (!sentence.variants || sentence.variants.length < 2) return null;
  const options = shuffle([{ id: 'ok', audio: sentence.a }, ...sentence.variants.slice(0, 2).map((v, i) => ({ id: 'v' + i, audio: v.a }))], R)
    .map((o, i) => ({ ...o, label: '', aria: 'Voix ' + (i + 1) }));
  return { fmt: 'F8', prompt: 'f8', sentence, options, answer: 'ok', skills: ['SENT'] };
}

/** Read a sentence, then touch the picture of its key word (decoding inside connected text). */
function f8p(sentence, b, R) {
  if (!sentence.pic) return null;
  const inSentence = new Set(sentence.tokens.map(lower));
  const key = b.words.find(w => lower(w.t) === sentence.picWord);
  const foils = lookalikes(key, b.words.filter(w => w.pic && w.pic !== sentence.pic && !inSentence.has(lower(w.t))), R);
  if (foils.length < 2) return null;
  const options = shuffle([{ id: 'ok', pic: sentence.pic, audio: null }, ...foils.map(w => ({ id: lower(w.t), pic: w.pic, audio: w.a }))], R);
  return { fmt: 'F8P', prompt: 'f8p', sentence, options, answer: 'ok', skills: ['SENT'] };
}

/* ---------- warm-up from the learner's evidence ---------- */
export function warmup(content, day, learner, R, n = 8) {
  const b = bank(content, day - 1);
  if (!b.words.length) return [];
  const skills = Object.entries(learner.skills || {}).filter(([k]) => (content.skills[k] ?? 999) < day);
  const since = k => (learner.sessions || 0) - (learner.skills[k]?.lastSession ?? 0);
  const ranked = skills.map(([k, s]) => ({ k, w: reviewWeight(s, since(k)) + R() * 0.5 })).sort((a, b) => b.w - a.w).map(x => x.k);
  const cards = cardsUpTo(content, day - 1);
  // without evidence yet (new profile, test-out, placement), review the most recent correspondences
  [...cards].sort((a, b) => b.day - a.day).forEach(c => { if (!ranked.includes(c.skill)) ranked.push(c.skill); });
  const steps = [];
  const used = new Set();
  const take = list => list.find(x => !used.has(lower(x.t)));
  // retrieval first: half letter->sound on the weakest known correspondences, then word->picture,
  // and at most two "read, then choose the voice" items (the slowest format)
  for (const k of ranked) {
    if (steps.length >= Math.ceil(n / 2)) break;
    const card = cards.find(c => c.skill === k);
    if (card) steps.push(f1(content, card, day - 1, R, { stop: 'warm' }));
  }
  const recent = shuffle(b.words.filter(w => w.tiles.length >= 2 && !w.skills.some(s => s.startsWith('FW:'))), R);
  const weakFirst = ranked.length ? [...recent.filter(w => w.skills.some(s => ranked.slice(0, 3).includes(s))), ...recent] : recent;
  for (const w of weakFirst.filter(x => x.pic)) {
    if (steps.length >= n - 2) break;
    if (used.has(lower(w.t))) continue;
    const s = f4(w, b, R);
    if (s) { used.add(lower(w.t)); steps.push({ ...s, stop: 'warm' }); }
  }
  let voices = 0;
  for (const w of weakFirst) {
    if (steps.length >= n || voices >= 2) break;
    if (used.has(lower(w.t))) continue;
    const s = f5(w, b, R);
    if (s) { used.add(lower(w.t)); voices++; steps.push({ ...s, stop: 'warm' }); }
  }
  const spare = shuffle(cards, R);
  for (let i = 0; steps.length < n && spare.length; i++) steps.push(f1(content, spare[i % spare.length], day - 1, R, { stop: 'warm' }));
  // mix the kinds so the warm-up does not run in blocks
  return shuffle(steps, R).slice(0, n);
}

/* ---------- the mission ---------- */
export function buildMission(content, day, learner = {}, { seed = 1, testOut = false } = {}) {
  const { byDay } = index(content);
  const m = byDay.get(day);
  if (!m) throw new Error('Mission inconnue ' + day);
  const R = rng(seed * 1000 + day);
  const b = bank(content, day);
  const steps = [];
  const push = (stop, s) => { if (s) steps.push({ ...s, stop }); };

  if (m.kind === 'CHECK') {
    // a short review of the whole path warms the child up before the adult listens
    warmup(content, day, { ...learner, skills: learner.skills || {} }, R, 10).forEach(s => push('warm', s));
    push('story', { fmt: 'HELDOUT', prompt: 'grown' });
    push('story', { fmt: 'STORY', prompt: 'story', narr: m.narr, q: m.q, options: shuffle(m.options, R).map(o => ({ id: o.ok ? 'ok' : o.t, label: o.t, audio: o.a })), answer: 'ok', skills: ['ORAL'] });
    return finish(steps, m, seed);
  }
  // 1. warm-up (oral games until there is something to review)
  if (day >= 3) warmup(content, day, learner, R, 8).forEach(s => push('warm', s));

  // 2. new sound
  const card = Object.values(content.graphemes).find(c => c.skill === m.new || c.g === m.new);
  if (card && (m.kind === 'NEW' || m.kind === 'CONTRAST')) {
    if (testOut) for (let i = 0; i < 5; i++) push('new', f1(content, card, day, R, { testout: true }));
    push('new', { fmt: 'MODEL', prompt: null, card, model: m.model, skipIfTestOut: testOut, skills: [] });
  } else if (m.model) {
    push('new', { fmt: 'MODEL', prompt: null, card: null, model: m.model, skills: [] });
  }
  oralSteps(m.oral, b, R).forEach(s => push('new', s));
  if (card && m.kind === 'NEW') for (let i = 0; i < 3; i++) push('new', f1(content, card, day, R));
  else if (day >= 3 && m.kind !== 'BOOK') cardsUpTo(content, day).slice(-2).forEach(c => push('new', f1(content, c, day, R)));

  // 3. blend and read
  const readable = m.words.filter(w => !w.skills.some(s => s.startsWith('FW:')) || m.kind === 'FUNC');
  const blend = readable.filter(w => w.tiles.length >= 2).slice(0, 2);
  blend.forEach(w => push('read', { fmt: 'F3', prompt: 'f3', word: w, skills: [] }));
  const reads = readable.filter(w => !blend.includes(w)).slice(0, 7);
  (reads.length ? reads : readable).forEach((w, i) => push('read', (w.pic && i % 2 === 0 ? f4(w, b, R) : null) || f5(w, b, R)));

  // 4. build (dictation)
  m.build.forEach(x => push('build', f6(x, R)));

  // 5. invented words
  m.pseudo.forEach(p => push('mystery', f5(p, b, R, 'F7')));
  if (day >= 29 && m.pseudo.length && m.words.length) {
    const realW = pick(m.words.filter(w => w.tiles.length >= 2), R) || m.words[0];
    shuffle([{ w: realW, a: 'vrai' }, { w: m.pseudo[m.pseudo.length - 1], a: 'licorne' }], R)
      .forEach(x => push('mystery', { fmt: 'F9', prompt: 'f9', word: x.w, options: [{ id: 'vrai', label: '📖', audio: 'PI:vrai' }, { id: 'licorne', label: '🦄', audio: 'PI:licorne' }], answer: x.a, skills: x.w.skills }));
  }

  // 6. story
  if (m.kind === 'BOOK') push('story', { fmt: 'BOOK', prompt: null, pages: m.story, skills: [] });
  else {
    // from world 2, one sentence is checked with pictures (comprehension of the key word), the others with voices
    const withPic = day >= 15 ? m.story.slice(0, 3).find(s => s.pic) : null;
    m.story.slice(0, 3).forEach(s => push('story', (s === withPic && f8p(s, b, R)) || f8(s, R) || { fmt: 'READ', prompt: 'f8', sentence: s, skills: [] }));
  }
  push('story', { fmt: 'STORY', prompt: 'story', narr: m.narr, q: m.q, options: shuffle(m.options, R).map(o => ({ id: o.ok ? 'ok' : o.t, label: o.t, audio: o.a })), answer: 'ok', skills: ['ORAL'] });
  if (m.vocab) push('story', { fmt: 'VOCAB', prompt: 'vocab', vocab: m.vocab, skills: [] });
  return finish(steps, m, seed);
}

/** The full spoken instruction only plays the first time a prompt appears in a session. */
function intros(steps) {
  const seen = new Set();
  return steps.map(s => { const k = s.prompt || s.fmt; const intro = !seen.has(k); seen.add(k); return { ...s, intro }; });
}

function finish(steps, m, seed) {
  return { day: m.day, seed, kind: m.kind, steps: intros(steps).map((s, i) => ({ ...s, id: `${m.day}-${i}`, scored: SCORED.has(s.fmt) && !s.testout ? true : !!s.testout })) };
}

/** Short remedial session on one weak skill: grapheme recognition, reading and building. */
export function buildRemedial(content, day, learner, skill, seed = 1) {
  const R = rng(seed * 7 + day);
  const b = bank(content, day - 1);
  const card = cardsUpTo(content, day - 1).find(c => c.skill === skill);
  const steps = [];
  if (card) for (let i = 0; i < 4; i++) steps.push({ ...f1(content, card, day - 1, R), stop: 'warm' });
  const words = shuffle(b.words.filter(w => w.skills.includes(skill) && w.tiles.length >= 2), R).slice(0, 6);
  words.forEach((w, i) => { const s = (w.pic && i % 2 ? f4(w, b, R) : null) || f5(w, b, R); if (s) steps.push({ ...s, stop: 'read' }); });
  const builds = content.missions.filter(m => m.day < day).flatMap(m => m.build).filter(x => x.tiles.some(t => t.k === skill)).slice(-3);
  builds.forEach(x => steps.push({ ...f6(x, R), stop: 'build' }));
  return { day, seed, kind: 'REMEDIAL', skill, steps: intros(steps).map((s, i) => ({ ...s, id: `R${day}-${i}`, scored: SCORED.has(s.fmt) })) };
}

/** Placement game: 3 sounds per block; the child starts at the first block that is not secure. */
export const PLACEMENT_BLOCKS = [{ start: 1, g: ['a', 'i', 'l'] }, { start: 8, g: ['r', 'o', 'm'] }, { start: 15, g: ['u', 'é', 's'] }, { start: 29, g: ['ch', 'ou', 'v'] }];
export function buildPlacement(content, seed = 1) {
  const R = rng(seed);
  const steps = [];
  PLACEMENT_BLOCKS.forEach((blk, bi) => {
    const last = Math.max(...blk.g.map(g => content.graphemes[g].day));
    blk.g.forEach(g => {
      const card = content.graphemes[g];
      steps.push(f1(content, card, Math.max(10, card.day + 4), R, { stop: 'warm', block: bi }));
    });
    // knowing the letters is not reading: two words of the block must be read too (only letters taught so far)
    const b = bank(content, last);
    // (word->picture when two look-alike pictures exist, otherwise read-then-choose-the-voice)
    const words = uniqueBy(shuffle(b.words.filter(w => w.tiles.length >= 2 && w.skills.some(k => blk.g.includes(content.graphemes[k]?.g ?? k))), R), w => lower(w.t))
      .sort((x, y) => (y.pic ? 1 : 0) - (x.pic ? 1 : 0));
    let added = 0;
    for (const w of words) {
      if (added === 2) break;
      const s = (w.pic && f4(w, b, R)) || f5(w, b, R);
      if (s) { steps.push({ ...s, stop: 'read', block: bi }); added++; }
    }
  });
  return { day: 0, seed, kind: 'PLACEMENT', steps: intros(steps).map((s, i) => ({ ...s, id: `P-${i}`, scored: true })) };
}
export function placementStart(results) {
  // results: [{block, ok}] first answers; a block is secure only when every letter AND every word is right
  for (let i = 0; i < PLACEMENT_BLOCKS.length; i++) {
    const r = results.filter(x => x.block === i);
    if (r.length < 3 || r.some(x => !x.ok)) return PLACEMENT_BLOCKS[i].start;
  }
  return 29;
}

/** Answer check. `value` is an option id, or for F6 the list of placed tile graphemes. */
export function check(step, value) {
  if (step.fmt === 'F6') return Array.isArray(value) && value.join('|') === step.answer.join('|');
  return value === step.answer;
}
