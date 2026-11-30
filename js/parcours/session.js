/* Mission builder: turns one authored mission + the learner's evidence into an ordered list of steps.
 * Pure and deterministic for a given seed, so a mission can be rebuilt exactly after a reload.
 * Runtime NEVER invents linguistic content: every word, invented word and sentence comes from the content file. */
import { rng, shuffle, pick } from './rng.js';
import { reviewWeight } from './mastery.js';

export const STOPS = ['warm', 'new', 'read', 'build', 'mystery', 'story'];
export const STOP_LABELS = { warm: 'Réveil', new: 'Nouveau son', read: 'Lecture', build: 'Construction', mystery: 'Mots de licorne', story: 'Histoire' };
export const STOP_ICONS = { warm: '☀️', new: '✨', read: '📖', build: '🧱', mystery: '🦄', story: '🌙' };
const SCORED = new Set(['F1', 'F2', 'F4', 'F5', 'F6', 'F7', 'F8', 'F8P', 'F9', 'STORY', 'VOCABR']);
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
/** What an item or card says (phoneme key from the build): two things with the same key sound the same. */
const sound = x => x?.hk ?? x?.ph ?? (Array.isArray(x?.s) ? x.s.join('+') : x?.s);

function f1(content, card, day, R, extra = {}) {
  const pool = cardsUpTo(content, day).filter(c => c.g !== card.g && sound(c) !== sound(card));
  const preferred = (CONF[card.g] || []).map(g => pool.find(c => c.g === g)).filter(Boolean);
  const n = day < 3 ? 2 : 3;
  let foils = uniqueBy([...shuffle(preferred, R), ...shuffle(pool, R)], sound).slice(0, n - 1);
  // the very first missions have too few letters: other letters complete the choice. Finding « a » among « m » and
  // « t » is a fair first game; circles and triangles were not (« why is there a triangle? »). Never a look-alike.
  if (foils.length < 2) foils = [...foils, ...shuffle(['m', 't', 'p', 'v', 's'], R).map(g => ({ g, s: null }))].slice(0, 2);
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

/** Word -> picture. The build's picture foils (picFoils) are used only when they make the child read the whole word
 * (`need`: 'fl' = a first-and-last-letter guess fails; 'new' = skipping the new sound fails too); otherwise null, and
 * the caller uses another format. */
function f4(word, b, R, need = ['fl']) {
  let chosen;
  if (word.picFoils?.length >= 2) {
    if (!need.every(k => word.picDiag?.[k])) return null;
    chosen = word.picFoils.map(f => ({ t: f.t, pic: f.pic, a: null }));
  } else {
    chosen = lookalikes(word, b.words.filter(w => w.pic && lower(w.t) !== lower(word.t) && w.pic !== word.pic), R);
  }
  if (chosen.length < 2) return null;
  const options = shuffle([word, ...chosen], R).map(w => ({ id: lower(w.t), pic: w.pic, audio: w.a }));
  return { fmt: 'F4', prompt: 'f4', word, options, answer: lower(word.t), skills: word.skills };
}

/** Closest items by spelling, never one that sounds like the target or like another option. */
function nearItems(target, pool, R, n = 2) {
  const heard = new Set([sound(target)]);
  const others = uniqueBy(pool.filter(w => lower(w.t) !== lower(target.t)), w => lower(w.t));
  const scored = shuffle(others, R).map(w => ({ w, d: tileDistance(target, w) })).sort((a, b) => a.d - b.d);
  const out = [];
  for (const { w } of scored) {
    if (out.length >= n) break;
    if (heard.has(sound(w))) continue;
    heard.add(sound(w)); out.push(w);
  }
  return out;
}

function f5(word, b, R, fmt = 'F5') {
  const pool = fmt === 'F7' ? b.pseudo : [...b.words, ...b.pseudo];
  // the build's foils first: one differs only at the new sound, one starts and ends like the word (foils.py)
  const foils = word.foils?.length >= 2 ? word.foils.slice(0, 2) : nearItems(word, pool, R);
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
  const yn = [{ id: 'oui', label: '👍', caption: 'oui', audio: 'PI:oui' }, { id: 'non', label: '👎', caption: 'non', audio: 'PI:non' }];
  const base = { fmt: 'F2', kind: oral.kind, skills: ['PA'] };
  if (oral.kind === 'premier son' || oral.kind === 'dernier son') {
    if (!oral.sound) return [];
    const prompt = oral.kind === 'premier son' ? 'f2_debut' : 'f2_fin';
    // two words with the sound and two without, in a new order each time (never « oui, oui, non »)
    oral.items.forEach((it, i) => steps.push({ ...base, prompt, sound: oral.sound, target: oral.display || oral.target, item: it, options: yn, answer: (it.yes ?? i < 2) ? 'oui' : 'non' }));
  } else if (oral.kind === 'syllabes') {
    oral.items.forEach(it => steps.push({ ...base, prompt: 'f2_syll', item: it, options: [1, 2, 3, 4].map(n => ({ id: String(n), label: '👏'.repeat(n), caption: String(n), audio: 'PI:num' + n })), answer: String(it.n) }));
  } else if (oral.kind === 'rime') {
    const [ref, yes, no] = oral.items;
    steps.push({ ...base, prompt: 'f2_rime', ref, item: yes, options: yn, answer: 'oui' });
    steps.push({ ...base, prompt: 'f2_rime', ref, item: no, options: yn, answer: 'non' });
    if (R() < 0.5) steps.reverse();
  } else if (oral.kind === 'paires') {
    const same = [{ id: 'pareil', label: '🔵🔵', caption: 'pareil', audio: 'PI:pareil' }, { id: 'different', label: '🔵🔺', caption: 'pas pareil', audio: 'PI:different' }];
    oral.items.forEach(it => steps.push({ ...base, prompt: 'f2_paire', pair: it.pair, item: it, options: same, answer: it.same ? 'pareil' : 'different' }));
    // a control pair (the same word twice) when every pair differs, so « pas pareil » is never always right
    const c = oral.items.find(x => !x.same);
    if (c && oral.items.every(x => !x.same)) steps.splice(Math.floor(R() * (steps.length + 1)), 0, { ...base, prompt: 'f2_paire', pair: [c.pair[0], c.pair[0]], item: c, options: same, answer: 'pareil' });
  } else if (oral.kind === 'phrase') {
    oral.items.forEach(it => {
      const opts = [...new Set([it.n - 1, it.n, it.n + 1].filter(n => n >= 1 && n <= 6))];
      steps.push({ ...base, prompt: 'f2_phrase', item: it, options: opts.map(n => ({ id: String(n), label: '●'.repeat(n), caption: String(n), audio: 'PI:num' + n })), answer: String(it.n) });
    });
  } else if (oral.kind === 'fusion') {
    oral.items.forEach(it => {
      if (!it.pic) return;
      // foils start with the same sound (build); the picture of the answer is never shown above the choices
      const foils = it.foils?.length >= 2 ? it.foils : uniqueBy(shuffle(b.words.filter(w => w.pic && w.pic !== it.pic), R), w => w.pic).slice(0, 2);
      const options = shuffle([{ id: 'ok', pic: it.pic, audio: it.a }, ...foils.map(w => ({ id: lower(w.t), pic: w.pic, audio: w.a }))], R);
      steps.push({ ...base, prompt: 'f2_fusion', parts: it.parts, item: { ...it, pic: null }, options, answer: 'ok' });
    });
  } else if (oral.kind === 'un ou plusieurs') {
    oral.items.forEach(it => {
      const many = /^(des|les)\s/.test(it.t);
      const noun = it.t.split(' ').pop().replace(/s$/, '');
      const pic = it.pic || b.words.find(w => lower(w.t) === noun)?.pic;
      if (!pic) return;            // never a stand-in picture
      steps.push({ ...base, prompt: 'f2_plus', item: { ...it, pic: null }, options: [{ id: 'un', label: pic, caption: 'un seul', audio: 'PI:un' }, { id: 'plusieurs', label: pic + pic + pic, caption: 'plusieurs', audio: 'PI:plusieurs' }], answer: many ? 'plusieurs' : 'un' });
    });
  }
  // yes/no and same/different games: a new order every time, so the answer pattern cannot be learnt
  return ['premier son', 'dernier son', 'paires', 'un ou plusieurs'].includes(oral.kind) ? shuffle(steps, R) : steps;
}

function f8(sentence, R) {
  if (!sentence.variants || sentence.variants.length < 2) return null;
  const options = shuffle([{ id: 'ok', audio: sentence.a, hk: sentence.hk }, ...sentence.variants.slice(0, 2).map((v, i) => ({ id: 'v' + i, audio: v.a, hk: v.hk }))], R)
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
/** « Tu te souviens du mot du jour ? »: yesterday's word among two earlier ones, by picture. */
function vocabRecall(content, day, R) {
  const prev = content.missions[day - 2]?.vocab;
  if (!prev?.pic || !prev.wa) return null;
  const other = v => v?.pic && v.pic !== prev.pic;
  let others = uniqueBy(shuffle(content.missions.slice(0, day - 2).map(m => m.vocab).filter(other), R), v => v.pic)
    .map(v => ({ id: v.w, pic: v.pic, audio: v.wa }));
  // days 2 and 3 have fewer than two earlier words: pictures of words still to come complete the choice (silent: their
  // clips are not needed yet, and a picture choice never plays its options)
  if (others.length < 2) others = [...others, ...content.missions.slice(day).map(m => m.vocab).filter(other).map(v => ({ id: v.w, pic: v.pic, audio: null }))];
  others = uniqueBy(others, o => o.pic).slice(0, 2);
  if (others.length < 2) return null;
  const options = shuffle([{ id: 'ok', pic: prev.pic, audio: prev.wa }, ...others], R);
  return { fmt: 'VOCABR', prompt: 'vocab_recall', vocab: prev, options, answer: 'ok', skills: ['VOCAB'] };
}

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
  // mix the kinds so the warm-up does not run in blocks; yesterday's word of the day opens the warm-up
  const recall = vocabRecall(content, day, R);
  return [...(recall ? [recall] : []), ...shuffle(steps, R).slice(0, recall ? n - 1 : n)];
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
    push('story', { fmt: 'STORY', prompt: 'story', narr: m.narr, q: m.q, options: shuffle(m.options, R).map(o => ({ id: o.ok ? 'ok' : o.t, label: o.t, pic: o.pic || null, audio: o.a })), answer: 'ok', skills: ['ORAL'] });
    if (m.vocab) push('story', { fmt: 'VOCAB', prompt: 'vocab', vocab: m.vocab, skills: [] });   // recalled tomorrow
    return finish(steps, m, seed);
  }
  // 1. warm-up (oral games until there is something to review)
  if (day >= 3) warmup(content, day, learner, R, 8).forEach(s => push('warm', s));
  else if (day === 2) push('warm', vocabRecall(content, day, R));   // yesterday's word of the day comes back from day 2

  // 2. new sound: « Un nouveau son ! » only when the mission teaches a new correspondence; otherwise the
  // explanation and listening games stay in the wake-up stop (PED W4d, GD W9)
  const lesson = m.kind === 'NEW' ? 'new' : 'warm';
  const card = Object.values(content.graphemes).find(c => c.skill === m.new || c.g === m.new);
  const explain = [];
  if (card && (m.kind === 'NEW' || m.kind === 'CONTRAST')) {
    if (testOut) for (let i = 0; i < 5; i++) explain.push(f1(content, card, day, R, { testout: true }));
    explain.push({ fmt: 'MODEL', prompt: null, card, model: m.model, skipIfTestOut: testOut, skills: [] });
  } else if (m.model) {
    explain.push({ fmt: 'MODEL', prompt: null, card: null, model: m.model, skills: [] });
  }
  const listen = oralSteps(m.oral, b, R), blending = oralSteps(m.blend, b, R), letters = [];
  if (card && m.kind === 'NEW') for (let i = 0; i < 3; i++) letters.push(f1(content, card, day, R));
  else if (day >= 3 && m.kind !== 'BOOK') cardsUpTo(content, day).slice(-2).forEach(c => letters.push(f1(content, c, day, R)));
  // a new sound: explanation, listening games, blending, its letter. Otherwise these follow the retrieval warm-up in
  // the same stop, with the explanation right before its listening game: letter and blending items (doors) first, so
  // the answers change place at most once in the stop (UX W4 req 4, tools/parcours/layout.test.mjs)
  (lesson === 'new' ? [...explain, ...listen, ...blending, ...letters] : [...letters, ...blending, ...explain, ...listen]).forEach(s => push(lesson, s));

  // 3. blend and read
  const readable = m.words.filter(w => !w.skills.some(s => s.startsWith('FW:')) || m.kind === 'FUNC');
  const blend = readable.filter(w => w.tiles.length >= 2).slice(0, 2);
  blend.forEach(w => push('read', { fmt: 'F3', prompt: 'f3', word: w, skills: [] }));
  const reads = readable.filter(w => !blend.includes(w)).slice(0, 7);
  // a word with the new sound is checked by picture only if one picture differs from it just at that sound
  const need = w => (m.kind === 'NEW' && w.gpc ? ['fl', 'new'] : ['fl']);
  (reads.length ? reads : readable).forEach((w, i) => push('read', (w.pic && i % 2 === 0 ? f4(w, b, R, need(w)) : null) || f5(w, b, R)));

  // 4. build (dictation)
  m.build.forEach(x => push('build', f6(x, R)));

  // 5. invented words
  m.pseudo.forEach(p => push('mystery', f5(p, b, R, 'F7')));
  // real or invented? Lexical decision on two fresh words: a real word every five-year-old knows (never a syllable,
  // a name or a rare word) and an invented word, neither met earlier in this session (PED W3, LS W1)
  if (day >= 29 && m.pseudo.length && m.words.length) {
    const met = new Set(steps.flatMap(s => [s.word?.t, s.item?.t, ...(s.options || []).map(o => o.id)]).filter(Boolean).map(lower));
    const fresh = list => list.filter(w => !met.has(lower(w.t)) && w.tiles.length >= 2);
    const realW = pick(fresh(b.words.filter(w => w.known && w.day < day)), R) || pick(fresh(b.words.filter(w => w.known)), R);
    const fake = pick(fresh(b.pseudo.filter(w => w.day < day)), R);
    if (realW && fake) {
      shuffle([{ w: realW, a: 'vrai' }, { w: fake, a: 'licorne' }], R)
        .forEach(x => push('mystery', { fmt: 'F9', prompt: 'f9', word: x.w, options: [{ id: 'vrai', label: '📖', audio: 'PI:vrai' }, { id: 'licorne', label: '🦄', audio: 'PI:licorne' }], answer: x.a, skills: x.w.skills }));
    }
  }

  // 6. story
  if (m.kind === 'BOOK') push('story', { fmt: 'BOOK', prompt: null, pages: m.story, skills: [] });
  else {
    // from world 2, one sentence is checked with pictures (comprehension of the key word), the others with voices
    const withPic = day >= 15 ? m.story.slice(0, 3).find(s => s.pic) : null;
    m.story.slice(0, 3).forEach(s => push('story', (s === withPic && f8p(s, b, R)) || f8(s, R) || { fmt: 'READ', prompt: 'f8', sentence: s, skills: [] }));
  }
  push('story', { fmt: 'STORY', prompt: 'story', narr: m.narr, q: m.q, options: shuffle(m.options, R).map(o => ({ id: o.ok ? 'ok' : o.t, label: o.t, pic: o.pic || null, audio: o.a })), answer: 'ok', skills: ['ORAL'] });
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

/* ---------- revision workshops (« ateliers »): ten items on what the adventure has already taught ---------- */
export const WORKSHOPS = [
  { id: 'lettres', title: 'Les lettres', icon: 'chapter-letters', after: 1, text: 'Retrouver les lettres et leurs sons' },
  // listening games need no reading: open from the very first day
  { id: 'sons', title: 'Les sons', icon: 'chapter-sounds', after: 0, text: 'Écouter : début, fin, rimes, syllabes' },
  { id: 'mots', title: 'Les mots', icon: 'chapter-words', after: 4, text: 'Lire et construire des mots' },
  { id: 'phrases', title: 'Les phrases', icon: 'chapter-sentences', after: 6, text: 'Lire des petites phrases' }
];
export function workshopOpen(w, learner) { return Object.keys(learner.done || {}).length >= w.after; }

export function buildWorkshop(content, id, learner = {}, { seed = 1 } = {}) {
  const R = rng(seed), n = 10;
  const reached = Math.max(1, ...Object.keys(learner.done || {}).map(Number), 0);
  const b = bank(content, reached);
  const missions = content.missions.filter(m => m.day <= reached);
  const weak = Object.entries(learner.skills || {}).map(([k, s]) => ({ k, w: reviewWeight(s, 1) + R() * 0.5 })).sort((x, y) => y.w - x.w).map(x => x.k);
  const weakFirst = list => [...list.filter(w => w.skills.some(k => weak.slice(0, 4).includes(k))), ...list];
  const steps = [], used = new Set();
  const add = s => { if (s && steps.length < n) steps.push(s); };
  if (id === 'lettres') {
    const cards = cardsUpTo(content, reached);
    const order = [...weak.map(k => cards.find(c => c.skill === k)).filter(Boolean), ...shuffle(cards, R)];
    for (let i = 0; steps.length < n && order.length; i++) add(f1(content, order[i % order.length], reached, R));
  } else if (id === 'sons') {
    // listening games are a little ahead of reading: the next few missions' games are fine too
    const pool = shuffle(content.missions.filter(m => m.day <= Math.max(12, reached + 5)).flatMap(m => oralSteps(m.oral, bank(content, Math.max(12, reached + 5)), R)), R);
    // a mix of kinds, never the same word twice
    const kinds = [...new Set(pool.map(s => s.kind))];
    for (let i = 0; steps.length < n && pool.length; i++) {
      const k = kinds[i % kinds.length], s = pool.find(x => x.kind === k && !used.has(x.item?.t + k)) || pool.find(x => !used.has(x.item?.t + x.kind));
      if (!s) break;
      used.add(s.item?.t + s.kind); add(s);
    }
  } else if (id === 'mots') {
    const words = shuffle(b.words.filter(w => w.tiles.length >= 2 && !w.skills.some(k => k.startsWith('FW:'))), R);
    const builds = shuffle(missions.flatMap(m => m.build || []), R);
    for (const w of weakFirst(words)) {
      if (steps.length >= n) break;
      if (used.has(lower(w.t))) continue;
      const kind = steps.length % 3;
      const s = kind === 0 && w.pic ? f4(w, b, R) : kind === 2 && builds.length ? f6(builds.shift(), R) : f5(w, b, R);
      if (s) { used.add(lower(w.t)); add(s); }
    }
  } else if (id === 'phrases') {
    const sentences = shuffle(missions.filter(m => m.kind !== 'BOOK').flatMap(m => m.story), R);
    for (const s of sentences) add((s.pic && f8p(s, b, R)) || f8(s, R));
    for (const w of shuffle(b.words.filter(x => x.pic), R)) add(f4(w, b, R));
  }
  return { day: 0, seed, kind: 'WORKSHOP', workshop: id,
    steps: intros(steps).map((s, i) => ({ ...s, stop: 'read', id: `A${id}-${i}`, scored: SCORED.has(s.fmt) })) };
}

/** Answer check. `value` is an option id, or for F6 the list of placed tile graphemes. */
export function check(step, value) {
  if (step.fmt === 'F6') return Array.isArray(value) && value.join('|') === step.answer.join('|');
  return value === step.answer;
}
