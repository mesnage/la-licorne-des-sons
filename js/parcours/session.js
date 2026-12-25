/* Mission builder: turns one authored mission + the learner's evidence into an ordered list of steps.
 * Pure and deterministic for a given seed, so a mission can be rebuilt exactly after a reload.
 * Runtime NEVER invents linguistic content: every word, invented word and sentence comes from the content file. */
import { rng, shuffle } from './rng.js';
import { reviewWeight } from './mastery.js';
import { region } from './layout.js';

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

/** First mission where each exercise format may appear (review p1: never a new format on the day of a new letter;
 * review p2: at most one new thing a mission, review.test.mjs checks it). Day 1 brings the basic games (letters,
 * first sound, blending by syllables, syllable claps, story); F3 (blending a written word tile by tile) is the
 * teaching of each new letter itself. Review p3 (missions reordered, at most three new letters in five missions):
 * dictation 4, three voices 5 (F5; invented words, F7, are the same game from 10), sentences 8, last sound 10 (12 since p6), word
 * count 13, words by picture 14, same / not the same 17, scenes 20, « vrai mot ? » 30; review p4: rhymes 9 (before the
 * last sound, CSEN: syllable, rhyme, phoneme; a listening game, on the day of m, which brings no other format). Held glides are
 * blending with the same instruction (from 3, review p6); a sentence read alone (READ) is the fallback of F8. Review p6: reading
 * comes before spelling: three voices on day 4 (every mission from 4 reads three scored items), dictation on day 5. */
export const FORMAT_FROM = { F6: 5, F5: 4, F8: 8, READ: 8, F7: 10, F4: 14, F8P: 20, F9: 30, REREAD: 25 };   // review E1: « Je relis » from 25 (13 brings the word count)
const allowed = (fmt, day) => day >= (FORMAT_FROM[fmt] ?? 1);
/** Look-alike letters never offered side by side in missions 1-30 (no m/n or u/n contrast is taught there). */
const LOOKALIKE = [['m', 'n'], ['u', 'n'], ['b', 'd'], ['p', 'q']];
const lookalike = (a, b) => LOOKALIKE.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
/** Close sounds never offered side by side before the mission that contrasts them (review p2: e/é is modelled in
 * mission 20 before the first side-by-side choice). */
const APART_UNTIL = [['e', 'é', 20], ['u', 'ou', 23], ['f', 'v', 26]];
const keptApart = (a, b, day) => APART_UNTIL.some(([x, y, d]) => day < d && ((a === x && b === y) || (a === y && b === x)));
/** Review E1 (A1): from mission 63 the e without an accent also says è (belle, perle): the card « e » is never a wrong
 * answer for the sound è (è, ê, ai, ei) any more, nor the other way round. */
export const E_OPEN_FROM = 63;
const eOpen = c => [].concat(c?.s || []).join(' ').includes('e-open');
export const eClash = (a, b, day) => day >= E_OPEN_FROM && ((a?.g === 'e' && eOpen(b)) || (b?.g === 'e' && eOpen(a)));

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
  return { words, pseudo, day };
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

/* ---------- evidence: which sounds an item really tests ---------- */
/** Tile indexes of `word` spelled differently in `other` (letter alignment): where the two can be told apart. */
export function diffTiles(word, other) {
  const a = lower(word?.t || ''), b = lower(other?.t || '');
  const owner = [];
  (word?.tiles || []).forEach((t, i) => { for (let k = 0; k < t.g.length; k++) owner.push(i); });
  if (!a || !b || owner.length !== a.length) return null;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  const out = new Set();
  let i = a.length, j = b.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { if (a[i - 1] !== b[j - 1]) out.add(owner[i - 1]); i--; j--; }
    else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) { out.add(owner[i - 1]); i--; }
    else { out.add(owner[Math.min(Math.max(0, i - 1), owner.length - 1)]); j--; }   // an extra letter in `other`
  }
  return out;
}
/** The sounds a word item is evidence for: only those where the word and its foils differ (one answer about
 * « boulanger » never moves b, ou, l, an and er together). Nothing to align: the word's first sound. */
export function contrastSkills(word, foils) {
  const all = new Set();
  for (const f of foils) {
    const at = diffTiles(word, f);
    if (at) at.forEach(i => { const k = word.tiles[i]?.k; if (k && !k.startsWith('FW:')) all.add(k); });
  }
  if (!all.size) { const k = word.tiles?.find(t => t.k && !t.k.startsWith('FW:'))?.k; if (k) all.add(k); }
  return all.size ? [...all] : [...(word.skills || [])];   // a function word (« et ») is its own skill
}

/* ---------- formats ---------- */
/** What an item or card says (phoneme key from the build): two things with the same key sound the same. */
const sound = x => x?.hk ?? x?.ph ?? (Array.isArray(x?.s) ? x.s.join('+') : x?.s);

function f1(content, card, day, R, extra = {}) {
  // a stop (p, t…) is never heard alone: she hears « pa » and finds « pa » among other syllables (« la », « ma »)
  const syl = card.stop && card.syl;
  // review E1 (C17): from world 3 the syllable rotates its vowel (« bo » among « do », « po »), when every card has it
  const vowel = syl && day > 30 && card.sylAlt ? ['a', ...Object.keys(card.sylAlt)][Math.floor(R() * (1 + Object.keys(card.sylAlt).length))] : 'a';
  const sylOf = c => (vowel === 'a' ? c.syl : c.sylAlt?.[vowel]);
  // a stop never comes as a lone letter sound: stops only meet in syllable games
  let pool = cardsUpTo(content, day).filter(c => c.g !== card.g && sound(c) !== sound(card) && (syl ? sylOf(c) : !c.stop) && !eClash(c, card, day));
  if (day <= 30) pool = pool.filter(c => !lookalike(c.g, card.g) && !keptApart(c.g, card.g, day));
  // on the day a letter is taught its close sounds stay away (e/é, ch/s, f/v): they are contrasted later
  const intro = card.day === day && extra.stop !== 'warm';
  if (intro) pool = pool.filter(c => !(CONF[card.g] || []).includes(c.g) && !(CONF[c.g] || []).includes(card.g));
  const preferred = intro ? [] : (CONF[card.g] || []).map(g => pool.find(c => c.g === g)).filter(Boolean);
  const n = day < 3 ? 2 : 3;
  let foils = [];
  for (const c of uniqueBy([...shuffle(preferred, R), ...shuffle(pool, R)], sound)) {
    if (foils.length >= n - 1) break;
    // review p4: two wrong letters are never e and é (or u and ou, f and v) before their contrast either
    if (day <= 30 && foils.some(f => lookalike(f.g, c.g) || keptApart(f.g, c.g, day))) continue;
    foils.push(c);
  }
  // the very first missions have too few letters: a letter that looks and sounds nothing like them completes the
  // choice (never a stop such as p or t, never a look-alike)
  // review p3: s and ONE of f/v (f and v are never side by side before their contrast)
  if (foils.length < 2) foils = [...foils, ...shuffle(['s', R() < 0.5 ? 'v' : 'f'], R).filter(g => g !== card.g && !foils.some(f => f.g === g)).map(g => ({ g, s: null }))].slice(0, 2);
  const label = c => (syl ? c.g + vowel : c.g);
  const options = shuffle([card, ...foils], R).map(c => ({ id: c.g, label: label(c), audio: syl ? sylOf(c) : c.s }));
  return { fmt: 'F1', prompt: syl ? 'f1_syl' : 'f1', sound: syl ? sylOf(card) : card.s, options, answer: card.g, skills: [card.skill], ...extra };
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
  return { fmt: 'F4', prompt: 'f4', word, options, answer: lower(word.t), skills: contrastSkills(word, chosen) };
}

/** Review p5 (missions 1-30): a voice foil differs from its target by ONE sound (changed, added or left out), or says
 * the same two sounds in the other order (« il » / « li »): « ilal » for « cheval », « i » for « ra » could be rejected without
 * reading. validate.py one_sound() is the same rule for the build's foils. */
const phList = w => (w?.ph || '').split(' ').filter(Boolean);
export function oneSound(word, foil) {
  const a = phList(word), b = phList(foil);
  if (!a.length || !b.length || a.join(' ') === b.join(' ')) return false;
  // review p6: only a two-sound word may be heard in the other order (« il » / « li »); « lové » for « vélo » swaps two
  // syllables, two sounds away
  if (a.length === 2 && b.length === 2 && a[0] === b[1] && a[1] === b[0]) return true;
  const d = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] !== b[j - 1])); prev = t; }
  }
  return d[b.length] === 1;
}

/** Review E1 (B14): from world 3 a voice differs from the word by one sound, or by two when it starts with the same
 * letter and keeps its length (« dauphin » / « daufin », « doupin »): never « aucun » for « dauphin », « sansou » for
 * « dans », « oleille » for « vouleil », which a child rejects without reading. */
export function nearSound(word, foil) {
  const a = phList(word), b = phList(foil);
  if (!a.length || !b.length || a.join(' ') === b.join(' ')) return false;
  const d = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] !== b[j - 1])); prev = t; }
  }
  const dist = d[b.length], first = lower(word.t)[0] === lower(foil.t)[0];
  return dist === 1 || (dist === 2 && first && Math.abs(a.length - b.length) <= 1);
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

/** A foil she could reject without reading it: a fragment of the word (vache/« a », animal/« mal »), the word
 * inside it, or three letters longer or shorter (pantalon/« métal »). */
export function weakFoil(word, foil) {
  const a = lower(word.t).replace(/[^\p{L}]/gu, ''), f = lower(foil.t).replace(/[^\p{L}]/gu, '');
  if (a.includes('ou') && a.replace('ou', 'o') === f) return false;   // review p8: « po » for « pou » is the ou -> o misreading itself
  return f.length <= 2 && a.length >= 4 || a.includes(f) || f.includes(a) || Math.abs(a.length - f.length) >= 3;
}

/** Review p4: close sounds are never side by side before the mission that contrasts them (validate.py APART_UNTIL). */
// review p7: u / ou may stand side by side from the day of ou (M22: « fou » with the voice « fu »), the plan's contrast
const APART_SKILLS = [['e_schwa', 'é', 20], ['u', 'ou', 22], ['f', 'v', 26]];
const skillsOf = w => new Set((w.tiles || []).map(t => t.k));
export function apartClash(word, foil, day) {
  const a = skillsOf(word), b = skillsOf(foil);
  return APART_SKILLS.some(([x, y, until]) => day < until && ((a.has(x) && b.has(y) && !a.has(y)) || (a.has(y) && b.has(x) && !a.has(x))));
}
/** Review p4 (missions 1-30): a word read again on a later day never comes back with the same two voices (« momo »:
 * ami, mimo in M9 and M26). The foil that starts and ends like it is kept (a first-and-last-letter reader still
 * fails); the other is one of the three closest items by spelling, never weak, never a homophone, never a close
 * sound before its contrast. */
function freshPair(word, foils, pool, today) {
  const fl = f => { const q = phs(f), p = phs(word); return q[0] === p[0] && q.at(-1) === p.at(-1); };
  const keep = foils.find(fl) || foils[0];
  // never a voice this word had on a day it was read (every listing of 1-30, written by the build)
  const had = new Set((word.heardWith || []).map(lower));
  // the candidates are the words met up to the word's FIRST day: the same list for every later review of it
  const first = word.first ?? word.day;
  const len = x => lower(x.t).replace(/[^\p{L}]/gu, '').length;
  const others = uniqueBy(pool.filter(w => (w.day ?? 0) <= first && !weakFoil(word, w) && Math.abs(len(w) - len(word)) <= 1 && lower(w.t) !== lower(word.t) && oneSound(word, w)
    && !had.has(lower(w.t)) && !foils.some(f => lower(f.t) === lower(w.t)) && sound(w) !== sound(word) && !apartClash(word, w, today)), w => sound(w))
    .map(w => ({ w, d: tileDistance(word, w) })).sort((x, y) => x.d - y.d || (lower(x.w.t) < lower(y.w.t) ? -1 : 1)).slice(0, 8).map(x => x.w);
  // the pairs, in a fixed order: the kept foil with each candidate, then two candidates (one starting and ending like
  // the word when the kept foil did). The n-th day after the first takes the n-th pair, and a word whose pairs are
  // used up is not read again with voices: two days of 1-30 never show the same word with the same two voices
  const needFl = fl(keep);
  const pairs = [...others.filter(c => sound(c) !== sound(keep)).map(c => [keep, c]),
    ...others.flatMap((a, i) => others.slice(i + 1).filter(b => sound(a) !== sound(b) && (!needFl || fl(a) || fl(b))).map(b => [a, b]))];
  return pairs[today - first - 1] || null;
}

function f5(word, b, R, fmt = 'F5', today = null) {
  const pool = fmt === 'F7' ? b.pseudo : [...b.words, ...b.pseudo];
  // the build's foils first: one differs only at the new sound, one starts and ends like the word (foils.py); a weak
  // foil is replaced by the closest item by spelling that is not weak
  // review p5: in missions 1-30 every voice differs from the word by one sound (oneSound)
  const close = w => (b.day > 30 ? nearSound(word, w) : oneSound(word, w));
  const good = (word.foils || []).filter(f => !weakFoil(word, f) && close(f));
  const near = good.length >= 2 ? [] : nearItems(word, pool.filter(w => !weakFoil(word, w) && close(w) && !good.some(g => sound(g) === sound(w) || lower(g.t) === lower(w.t))), R, 2 - good.length);
  let foils = [...good, ...near].slice(0, 2);
  if (foils.length < 2) return null;
  if (fmt === 'F5' && today && today <= 30 && word.day != null && word.day < today) foils = freshPair(word, foils, pool, today);
  if (!foils) return null;
  const options = shuffle([word, ...foils], R).map((w, i) => ({ id: lower(w.t), audio: w.a, label: '', aria: 'Voix ' + (i + 1) }));
  return { fmt, prompt: fmt === 'F7' ? 'f7' : word.syl ? 'f5_syl' : 'f5', word, options, answer: lower(word.t), skills: contrastSkills(word, foils) };
}

/** Clips of stops said alone: a dictation stone never says them (review p2: a stop is only heard in a syllable). */
const STOP_ALONE = new Set(['p', 't', 'k', 'b', 'd', 'g'].map(x => 'P:robin:' + x));
const voiced = s => (STOP_ALONE.has(s) ? null : s);
function f6(build, R) {
  const tiles = shuffle([...build.tiles.map(t => ({ g: t.g, s: voiced(t.s) })), ...build.distractors.map(g => ({ g, s: voiced(build.dsounds?.[g] || null) }))], R)
    .map((t, i) => ({ ...t, id: i }));
  return { fmt: 'F6', prompt: 'f6', word: { t: build.t, a: build.a, ...(build.syl ? { syl: true } : {}) }, tiles, answer: build.tiles.map(t => t.g), skills: ['ENCODE'] };
}

/** A little word chosen in writing (et / est): the phrase is shown with a gap (« Momo ___ Lulu », review p4) and
 * heard; the written words are silent. */
function fwChoice(x, R) {
  const options = shuffle(x.options.map(g => ({ id: g, label: g, audio: null })), R);
  return { fmt: 'F1', fw: true, prompt: 'f1_fw', sound: x.a, ...(x.gap ? { gap: x.gap } : {}), options, answer: x.answer, skills: ['FW:' + x.answer] };
}

/** Review E1 (B12): « Écoute la phrase, range les mots » — sentence-level encoding with word stones (the main game's
 * sentence-ordering gesture, through the dictation's stones): she hears the sentence (its recording) and puts its
 * written words in order. Lowercase stones without punctuation (a capital or the full stop would give the first and
 * last place away), names keep their capital. A dictation step (F6) with `order`: same checking, same place. */
export const ORDER_FROM = 13;
export const ORDER_DAYS = new Set([13, 25, 32, 48, 68]);
const OPENERS = new Set(['le', 'la', 'les', 'un', 'une', 'des', 'il', 'ils', 'elle', 'elles', 'mon', 'ma', 'non', 'et', "c'est", 'qui', 'lundi', 'le soir']);
const orderWords = t => t.replace(/[.!?…,;:«»]/g, ' ').split(/\s+/).filter(Boolean).map(w => (/^\p{Lu}/u.test(w) && !OPENERS.has(w.toLowerCase()) && !/^[LlDd]'/.test(w) ? w : w.toLowerCase()));
export function orderStep(sentence, R) {
  const words = orderWords(sentence.t);
  if (words.length < 3 || words.length > 6) return null;
  let tiles = words.map((g, i) => ({ g, s: null, id: i }));
  // never already in order
  for (let k = 0; k < 20 && tiles.every((t, i) => t.g === words[i]); k++) tiles = shuffle(tiles, R);
  if (tiles.every((t, i) => t.g === words[i])) tiles = [...tiles.slice(1), tiles[0]];
  return { fmt: 'F6', order: true, prompt: 'f6_order', word: { t: sentence.t, a: sentence.a }, sentence, tiles: tiles.map((t, i) => ({ ...t, id: i })), answer: words, skills: ['SENT'] };
}

/** Review E1 (B10): « Je relis » — a short text read three times, never timed: she listens to the model reading (the
 * sentences' own recordings, each line lit while it is said), reads along with it line by line, then reads it alone
 * (the voice is locked until she says she has tried). A book's previous book is reread alone. Not scored. */
export const REREAD_PHASES = ['listen', 'together', 'alone'];
export function rereadStep(pages, phases = REREAD_PHASES, extra = {}) {
  const lines = (pages || []).filter(p => p?.t && p.a).map(p => ({ t: p.t, a: p.a }));
  return lines.length ? { fmt: 'REREAD', prompt: null, pages: lines, phases, skills: [], ...extra } : null;
}

function oralSteps(oral, b, R) {
  if (!oral) return [];
  const steps = [];
  const yn = [{ id: 'oui', label: '👍', caption: 'oui', audio: 'PI:oui' }, { id: 'non', label: '👎', caption: 'non', audio: 'PI:non' }];
  const base = { fmt: 'F2', kind: oral.kind, skills: ['PA'] };
  if (oral.kind === 'premier son' || oral.kind === 'dernier son') {
    if (!oral.sound) return [];
    const prompt = oral.like ? 'f2_comme' : oral.kind === 'premier son' ? 'f2_debut' : 'f2_fin';
    // words with the sound and words without, in a new order each time (never « oui, oui, non »); a stop asks its
    // own question in one sentence (« commence par pa, comme papa ? », review p2)
    // review p7: the first « finit par… » game is shown first with a spoken example (oral.demo), kept with it as one block
    const block = oral.demo ? { block: 'fin' } : {};
    oral.items.forEach((it, i) => steps.push({ ...base, ...block, prompt, sound: oral.sound, ...(oral.ask ? { ask: oral.ask } : {}), target: oral.display || oral.target, item: it, options: yn, answer: (it.yes ?? i < 2) ? 'oui' : 'non' }));
    const out = yesNoOrder(shuffle(steps, R), R, !!oral.ask || b.day <= 30);   // review p8: oui / non alternate in 1-30 (M26, M27)
    // the example and the first two words stay together; the other words may mix with the day's other games (never
    // four alike in a row)
    if (oral.demo) { out.forEach((x, i) => { if (i >= 2) delete x.block; }); out.unshift({ fmt: 'MODEL', prompt: null, card: null, model: { a: oral.demo.a, pics: oral.demo.pics }, skills: [], block: 'fin' }); }
    return out;
  } else if (oral.kind === 'syllabes') {
    oral.items.forEach(it => steps.push({ ...base, prompt: 'f2_syll', item: it, options: [1, 2, 3, 4].map(n => ({ id: String(n), label: '👏'.repeat(n), caption: String(n), audio: 'PI:num' + n })), answer: String(it.n) }));
  } else if (oral.kind === 'rime') {
    // the word heard first, then words that rhyme with it or not (review p2: four items, not a coin toss)
    const [ref, ...rest] = oral.items;
    // review p5: with its spoken example (oral.demo) the game is one block (`block`: kept together by arrange)
    const block = oral.demo ? { block: 'rime' } : {};
    rest.forEach((it, i) => steps.push({ ...base, ...block, prompt: 'f2_rime', ref, item: it, options: yn, answer: (it.yes ?? i === 0) ? 'oui' : 'non' }));
    // review p9: in 1-30 the rhyme answers alternate too (never « oui », « oui »: M8, M27 by seed)
    yesNoOrder(shuffle(steps, R), R, b.day <= 30).forEach((x, i) => { steps[i] = x; });
    if (oral.demo) steps.unshift({ fmt: 'MODEL', prompt: null, card: null, model: { a: oral.demo.a, pics: oral.demo.pics }, skills: [], block: 'rime' });
  } else if (oral.kind === 'paires') {
    const same = [{ id: 'pareil', label: '🔵🔵', caption: 'pareil', audio: 'PI:pareil' }, { id: 'different', label: '🔵🔺', caption: 'pas pareil', audio: 'PI:different' }];
    oral.items.forEach(it => steps.push({ ...base, prompt: 'f2_paire', pair: it.pair, item: it, options: same, answer: it.same ? 'pareil' : 'different' }));
    // a control pair (the same word twice) when every pair differs, so « pas pareil » is never always right
    const c = oral.items.find(x => !x.same);
    if (c && oral.items.every(x => !x.same)) steps.splice(Math.floor(R() * (steps.length + 1)), 0, { ...base, prompt: 'f2_paire', pair: [c.pair[0], c.pair[0]], item: c, options: same, answer: 'pareil' });
  } else if (oral.kind === 'phrase') {
    // Draw lengths before sentences so a large set of three-word phrases
    // doesn't make three an easy guess on every turn.
    const sizes = oral.pool && shuffle([...new Set(oral.pool.map(it => it.n))], R);
    const items = sizes ? oral.items.map((_, i) => {
      const pool = oral.pool.filter(it => it.n === sizes[i % sizes.length]);
      return pool[Math.floor(R() * pool.length)];
    }) : oral.items;
    items.forEach(it => {
      const opts = oral.pool && it.n <= 3 ? [1, 2, 3] : [...new Set([it.n - 1, it.n, it.n + 1].filter(n => n >= 1 && n <= 6))];
      steps.push({ ...base, prompt: 'f2_phrase', item: it, options: opts.map(n => ({ id: String(n), label: '●'.repeat(n), caption: String(n), audio: 'PI:num' + n })), answer: String(it.n) });
    });
  } else if (oral.kind === 'fusion') {
    oral.items.forEach(it => {
      if (!it.pic) return;
      // foils start with the same sound (build); the picture of the answer is never shown above the choices
      const foils = it.foils?.length >= 2 ? it.foils : uniqueBy(shuffle(b.words.filter(w => w.pic && w.pic !== it.pic), R), w => w.pic).slice(0, 2);
      const options = shuffle([{ id: 'ok', pic: it.pic, audio: it.a }, ...foils.map(w => ({ id: lower(w.t), pic: w.pic, audio: w.a }))], R);
      // review p3: one instruction for syllables and held glides (« Écoute ce mot. Colle les sons ensemble… »)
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
  return ['paires', 'un ou plusieurs'].includes(oral.kind) ? shuffle(steps, R) : steps;
}

/** Review p7: the first-syllable game of a stop in 1-30 (« commence par pa, comme papa ? », M29) alternates its answers
 * (oui, non, oui, non or non, oui, non, oui; it had oui, oui, oui, non, non); every other yes / no game never gives the same answer three
 * times in a row; the words keep a new order each time. */
export function yesNoOrder(steps, R, alternate = false) {
  const yes = steps.filter(s => s.answer === 'oui'), no = steps.filter(s => s.answer === 'non');
  if (alternate && Math.abs(yes.length - no.length) <= 1) {
    const [a, b] = yes.length > no.length || (yes.length === no.length && R() < 0.5) ? [yes, no] : [no, yes];
    return a.flatMap((s, i) => (b[i] ? [s, b[i]] : [s]));
  }
  for (let k = 0; k < 50; k++) {
    if (!steps.some((s, i) => i >= 2 && s.answer === steps[i - 1].answer && s.answer === steps[i - 2].answer)) return steps;
    steps = shuffle(steps, R);
  }
  return steps;
}

function f8(sentence, R) {
  if (!sentence.variants || sentence.variants.length < 2) return null;
  const options = shuffle([{ id: 'ok', audio: sentence.a, hk: sentence.hk }, ...sentence.variants.slice(0, 2).map((v, i) => ({ id: 'v' + i, audio: v.a, hk: v.hk }))], R)
    .map((o, i) => ({ ...o, label: '', aria: 'Voix ' + (i + 1) }));
  return { fmt: 'F8', prompt: 'f8', sentence, options, answer: 'ok', skills: ['SENT'] };
}

/** Review E1 (B9): the mission from which a sentence read with pictures is always a scene (content_scenes.py). */
export const SCENES_FROM = 31;
/** Read a sentence, then touch the picture of its key word (decoding inside connected text). */
function f8p(sentence, b, R, day = 999) {
  // an authored scene: the foils change one word of the sentence (who, or what happens), so the whole sentence is read
  if (sentence.scene) {
    const options = shuffle([{ id: 'ok', pic: sentence.scene.ok, audio: null }, ...sentence.scene.foils.map((pic, i) => ({ id: 'f' + i, pic, audio: null }))], R);
    return { fmt: 'F8P', prompt: 'f8p', sentence, options, answer: 'ok', skills: ['SENT'] };
  }
  // review E1 (B9): from world 3 a sentence without a scene is never shown with single-word pictures (one noun was
  // enough to answer: 98 of 98 items in missions 57-100): it is read with the voices or alone instead
  if (!sentence.pic || day <= 30 || day >= SCENES_FROM) return null;
  const inSentence = new Set(sentence.tokens.map(lower));
  const key = b.words.find(w => lower(w.t) === sentence.picWord);
  const foils = lookalikes(key, b.words.filter(w => w.pic && w.pic !== sentence.pic && !inSentence.has(lower(w.t))), R);
  if (foils.length < 2) return null;
  const options = shuffle([{ id: 'ok', pic: sentence.pic, audio: null }, ...foils.map(w => ({ id: lower(w.t), pic: w.pic, audio: w.a }))], R);
  return { fmt: 'F8P', prompt: 'f8p', sentence, options, answer: 'ok', skills: ['SENT'] };
}

/* ---------- warm-up from the learner's evidence ---------- */
const VAGUE_PICS = new Set(['briller', 'être élégant', 'pareil', 'rougir', 'être timide', 'chuchoter', "s'inquiéter"]);
/** « Tu te souviens du mot de la dernière fois ? »: a riddle on its meaning (review p2). The narrator gives the
 * definition, the three pictures are silent (no word to match by ear), the word is said once she has answered. */
function vocabRecall(content, day, R) {
  const prev = content.missions[day - 2]?.vocab;
  if (!prev?.pic || !prev.wa || !prev.ra) return null;
  // review E1 (B14): from world 3 a word of the day that a picture cannot show (« briller » ✨) is no wrong picture
  const other = v => v?.pic && v.pic !== prev.pic && !(day > 30 && VAGUE_PICS.has(v.w));
  let others = uniqueBy(shuffle(content.missions.slice(0, day - 2).map(m => m.vocab).filter(other), R), v => v.pic)
    .map(v => ({ id: v.w, pic: v.pic, audio: null }));
  // days 2 and 3 have fewer than two earlier words: plain pictures with no word complete the choice (never a word of
  // the day still to come)
  // (6 Dec: a fable's word of the day may use one of them, 🎈: it is left out)
  const later = new Set(content.missions.slice(day - 1).map(m => m.vocab?.pic));
  if (others.length < 2) others = [...others, ...shuffle(['🍎', '🚗', '🎈'], R).filter(x => x !== prev.pic && !later.has(x)).map(p => ({ id: 'x' + p, pic: p, audio: null }))];
  others = uniqueBy(others, o => o.pic).slice(0, 2);
  if (others.length < 2) return null;
  const options = shuffle([{ id: 'ok', pic: prev.pic, audio: null }, ...others], R);
  return { fmt: 'VOCABR', prompt: null, vocab: prev, options, answer: 'ok', skills: ['VOCAB'] };
}

/** Review without rote recognition (review p1: « mur » came back twelve times): a word is a picture item (F4) and a
 * sentence a scene item (F8P) at most once in any five missions. Learner-independent and deterministic, so every
 * mission knows what the four before it showed. `f4`: day -> the word(s) its wake-up may show by picture, the most
 * recent first, never one shown by picture in the four missions before; `recent`: day -> pictured words of the four
 * missions before (their own reading day showed them by picture); `scenes`: day -> earlier sentences it may read
 * again by scene. */
export function reviewPlan(content) {
  const ix = index(content);
  if (ix.review) return ix.review;
  const f4m = new Map(), recent = new Map(), early = new Map(), scenes = new Map(), lastPic = new Map(), lastScene = new Map(), shownEarly = new Set();
  const R = rng(4242);
  for (const m of content.missions) {
    const d = m.day, b = bank(content, d - 1);
    // review p2: in missions 1-30 (few pictured words) a word is reviewed by picture once, not three times (« mur »)
    const fresh = t => d - (lastPic.get(t) ?? -99) >= 5 && !(d <= 30 && shownEarly.has(t));
    recent.set(d, new Set([...lastPic].filter(([, x]) => d - x < 5).map(([t]) => t)));
    early.set(d, new Set(d <= 30 ? shownEarly : []));
    const today = new Set(m.words.map(w => lower(w.t)));
    const cands = b.words.filter(w => w.pic && w.tiles.length >= 2 && !w.skills.some(k => k.startsWith('FW:')) && !today.has(lower(w.t)) && fresh(lower(w.t)) && f4(w, b, R))
      .sort((x, y) => y.day - x.day);
    // review p4: a book of worlds 1-2 reads its own words (no « mur » by picture in the book of mission 14)
    const pick = d <= 30 && m.kind === 'BOOK' ? [] : uniqueBy(cands, w => lower(w.t)).slice(0, 2).map(w => lower(w.t));
    f4m.set(d, pick);
    if (allowed('F4', d)) pick.forEach(t => { lastPic.set(t, d); shownEarly.add(t); });
    // the day's own pictured words are read by picture that day
    // review p4: in missions 1-30 a word shown by picture on its own day is not shown again (chou M22 and M27)
    m.words.forEach(w => { if (w.pic && allowed('F4', d) && fresh(lower(w.t))) { lastPic.set(lower(w.t), d); if (d <= 30) shownEarly.add(lower(w.t)); } });
    // review p3: in missions 1-30 a sentence comes back only in its own world (no Momo in the jungle)
    // review E1 (B9): from world 3 only scenes are read again (single-word pictures are gone)
    const old = content.missions.filter(x => x.day < d && x.day > 14 && (d > 30 || x.world === m.world)).flatMap(x => x.story).filter(x => (x.scene || (x.pic && d < SCENES_FROM)) && d - (lastScene.get(x.t) ?? -99) >= 5);
    const again = d > TEMPLATE.earlyUntil && m.kind !== 'BOOK' ? old.slice(-4).reverse() : [];
    scenes.set(d, again.map(x => x.t));
    again.forEach(x => lastScene.set(x.t, d));
    m.story.forEach(x => { if ((x.scene || x.pic) && allowed('F8P', d)) lastScene.set(x.t, d); });
  }
  ix.review = { f4: f4m, recent, early, scenes };
  return ix.review;
}

/** `avoid`: words the mission reads later (a scored word comes once per mission). */
export function warmup(content, day, learner, R, n = 8, avoid = []) {
  const b = bank(content, day - 1);
  if (!b.words.length) return [];
  const skills = Object.entries(learner.skills || {}).filter(([k]) => (content.skills[k] ?? 999) < day);
  const since = k => (learner.sessions || 0) - (learner.skills[k]?.lastSession ?? 0);
  const ranked = skills.map(([k, s]) => ({ k, w: reviewWeight(s, since(k)) + R() * 0.5 })).sort((a, b) => b.w - a.w).map(x => x.k);
  const cards = cardsUpTo(content, day - 1);
  // without evidence yet (new profile, test-out, placement), review the most recent correspondences
  [...cards].sort((a, b) => b.day - a.day).forEach(c => { if (!ranked.includes(c.skill)) ranked.push(c.skill); });
  const steps = [];
  const used = new Set(avoid.map(lower));
  // retrieval first: half letter->sound on the weakest known correspondences, then word->picture,
  // and at most one "read, then choose the voice" item (the slowest format)
  for (const k of ranked) {
    if (steps.length >= Math.ceil(n / 2)) break;
    const card = cards.find(c => c.skill === k);
    if (card) steps.push(f1(content, card, day - 1, R, { stop: 'warm' }));
  }
  const recent = shuffle(b.words.filter(w => w.tiles.length >= 2 && !w.skills.some(s => s.startsWith('FW:'))), R);
  const weakFirst = ranked.length ? [...recent.filter(w => w.skills.some(s => ranked.slice(0, 3).includes(s))), ...recent] : recent;
  // word -> picture: the review plan's word (recent, never a picture item of the last four missions)
  for (const t of allowed('F4', day) ? reviewPlan(content).f4.get(day) || [] : []) {
    if (steps.length >= n - 2) break;
    const w = b.words.find(x => lower(x.t) === t);
    if (!w || used.has(t)) continue;
    const s = f4(w, b, R);
    if (s) { used.add(t); steps.push({ ...s, stop: 'warm' }); }
  }
  let voices = 0;
  const today = content.missions[day - 1], ofToday = today && storyWords(today);
  for (const w of allowed('F5', day) ? weakFirst : []) {
    if (steps.length >= n || voices >= 1) break;
    if (used.has(lower(w.t)) || (day <= 30 && (!endsFoil(w) || !reviewable(w) || w.syl))) continue;   // review p5: a word, never « ro »
    if (day <= 30 && ofToday && !ofToday(w)) continue;   // review p6: a word of today's story or opening (« fou » in M25 was a filler)
    const s = f5(w, b, R, 'F5', day);
    if (s) { used.add(lower(w.t)); voices++; steps.push({ ...s, stop: 'warm' }); }
  }
  const spare = shuffle(cards, R);
  for (let i = 0; steps.length < n && spare.length; i++) steps.push(f1(content, spare[i % spare.length], day - 1, R, { stop: 'warm' }));
  // before pictures exist (world 1), yesterday's listening games replace every third letter: never a wake-up of
  // letters only
  let games = [];
  if (steps.length >= 3 && steps.every(s => s.fmt === 'F1')) {
    games = wakeGames(content, day, b, R);
    for (let i = 2, g = 0; i < steps.length && g < games.length; i += 3) steps[i] = { ...games[g++], stop: 'warm', ynHelp: false };
  }
  // mix the kinds so the warm-up does not run in blocks; yesterday's word of the day opens the warm-up
  const recall = vocabRecall(content, day, R);
  return balancePairs([...(recall ? [recall] : []), ...shuffle(steps, R).slice(0, recall ? n - 1 : n)], games);
}

/** Review p10: a wake-up with two pairs or more has a « pareil » and a « pas pareil » (M19, M25: two « pas pareil » on
 * some seeds, so tapping the same answer twice was right): the last pair takes an unused pair of the other answer. */
export function balancePairs(steps, games) {
  const pairs = steps.filter(s => s.fmt === 'F2' && s.kind === 'paires');
  if (pairs.length < 2 || new Set(pairs.map(s => s.answer)).size > 1) return steps;
  const used = new Set(pairs.map(s => s.pair.join('|')));
  const other = games.find(g => g.kind === 'paires' && g.answer !== pairs[0].answer && !used.has(g.pair.join('|')));
  if (other) steps[steps.indexOf(pairs[pairs.length - 1])] = { ...other, stop: 'warm', ynHelp: false };
  return steps;
}

/** Listening games of the wake-up. Review p5: from the mission before yesterday in 1-30, never an item heard yesterday
 * (M5 asked lapin and lait again, exactly as M4: memory, not listening); never a rhyme (a block with its model) */
function wakeGames(content, day, b, R) {
  const from = day <= 30 ? day - 2 : day - 1;
  // review p6: a counted sentence is not counted again two days later in 1-30 (« Nina a un message. » M25 -> M27)
  const keep = s => s.kind !== 'fusion' && s.kind !== 'rime' && !(day <= 30 && s.kind === 'phrase') && region(s) === 'top';
  let games = oralSteps(content.missions[from - 1]?.oral, b, R).filter(keep);
  // the mission before had none (a rhyme block, a book): the one before it
  if (day <= 30 && !games.length) games = oralSteps(content.missions[from - 2]?.oral, b, R).filter(keep);
  if (day > 30) return games;
  const y = content.missions[day - 2] || {};
  const heard = new Set([y.oral, y.oral2, y.blend].flatMap(g => (g?.items || []).flatMap(it => [it.t, ...(it.foils || []).map(f => f.t)])).filter(Boolean).map(lower));
  return games.filter(s => !heard.has(lower(s.item?.t || '')));
}

/* ---------- the mission ---------- */
/** Items where she listens to three spoken options before choosing (the slowest format). */
export const LISTEN3 = new Set(['F5', 'F7', 'F8', 'STORY']);
/** The lean mission template: scored items (16–20 in worlds 1–2, at most 22 after), at most three listen-to-three
 * items (the story question included), « vrai mot ? » once or twice per mission from world 3, never more than three items of one format in a row. Listening-only games
 * (F2) only in worlds 1–2 and in contrast missions. Checked over 100 missions × 20 seeds (template.test.mjs). */
export const TEMPLATE = { scored: 22, scoredEarly: 20, minEarly: 16, earlyUntil: 28, listen: 3, run: 3, warm: 6 };
export const scoredCap = day => (day <= TEMPLATE.earlyUntil ? TEMPLATE.scoredEarly : TEMPLATE.scored);
/** Listen-to-three items a mission may keep: the invented-word missions of worlds 1-2 read three « mots de licorne »
 * (review p2), so they keep one more. */
// review p3: missions 5-30 read more (at least four scored reading items from mission 8, CSEN « entraînement intensif
// au décodage »): their three-voice items replace letter questions, so they keep two more
export const listenCap = m => {
  const base = m.day <= 30 && m.day >= FORMAT_FROM.F5 ? TEMPLATE.listen + 2 : TEMPLATE.listen;
  // review p9: the unicorn-word days of 1-30 read three invented words with voices AND three real items (M10: « il », a
  // filler, became a third invented word): two more listening items
  // Fables F1: a mission that reads a fable's own line (js/parcours/fables.js, `fable`) keeps one more: the line is
  // added to the day's reading, it does not take the place of the day's word with voices
  // Round 2 (teacher r2 § 6, missions ≤ 7 min): no more extra listening item; the fable's line is read alone and
  // checked by ear (READ) when the mission has no listening item left (fit: it gives way first), so the day's words
  // keep their voices
  const fable = 0;
  return (m.kind === 'TRANSFER' && m.day <= 30 ? base + 2 : base) + fable;
};
const F9_OPTIONS = [{ id: 'vrai', label: '📖', audio: 'PI:vrai' }, { id: 'licorne', label: '🦄', audio: 'PI:licorne' }];
/** Real or invented? A whole-word decision: evidence for word reading (LEX), never for one sound. */
const f9 = (w, real) => ({ fmt: 'F9', prompt: 'f9', word: w, options: F9_OPTIONS, answer: real ? 'vrai' : 'licorne', skills: ['LEX'] });

/** « Vrai mot ? » answers of a mission (true = real word): from world 3 one or two per mission (≤ 10 % of the scored
 * items), random, but never more than three equal answers in a row over the whole path (each mission continues the
 * previous one's plan). */
/** How many « vrai mot ? » items a mission has: three the day the game is met (review p3), then one or two. */
const f9Count = d => (d === FORMAT_FROM.F9 ? 3 : 1 + (d % 2));
export function f9Plan(content, seed, day) {
  const { byDay } = index(content);
  const seq = [];
  for (let d = FORMAT_FROM.F9; d <= day; d++) {
    if (byDay.get(d)?.kind === 'CHECK') continue;   // no « vrai mot ? » in the grown-up's check
    // review p10: a mission with authored items (`f9`, M30) gives the same answers on every seed
    if (byDay.get(d)?.f9) { seq.push(...byDay.get(d).f9.map(x => !!x.real)); continue; }
    const R = rng(seed * 7919 + d * 31);
    for (let i = 0; i < f9Count(d); i++) {
      let real = R() < 0.5;
      if (seq.length >= 3 && seq.slice(-3).every(x => x === real)) real = !real;
      seq.push(real);
    }
  }
  return day < FORMAT_FROM.F9 ? [] : seq.slice(-(byDay.get(day)?.f9?.length || f9Count(day)));
}

export function buildMission(content, day, learner = {}, { seed = 1, testOut = false } = {}) {
  const { byDay } = index(content);
  const m = byDay.get(day);
  if (!m) throw new Error('Mission inconnue ' + day);
  const R = rng(seed * 1000 + day);
  const b = bank(content, day);
  const steps = [];
  // `prio`: what is kept first when the mission is over its budget (higher = kept)
  const push = (stop, s, prio = 5) => { if (s) steps.push({ prio, ...s, stop }); };
  const early = day <= TEMPLATE.earlyUntil;

  if (m.kind === 'CHECK') {
    // a short review of the whole path warms the child up before the adult listens
    warmup(content, day, { ...learner, skills: learner.skills || {} }, R, 10).forEach(s => push('warm', s));
    push('story', { fmt: 'HELDOUT', prompt: 'grown' });
    push('story', storyStep(m, R));
    if (m.vocab) push('story', { fmt: 'VOCAB', prompt: 'vocab', vocab: m.vocab, skills: [] });   // recalled tomorrow
    return finish(steps, m, seed);
  }
  // 1. warm-up: retrieval of what is fragile or due (yesterday's word first)
  const WARM_PRIO = { VOCABR: 7, F1: 6, F4: 4, F5: 2 };
  // the story opens the mission: its hook, then what today's games are for (review p1: the story frames the drills)
  if (m.hookAudio) push(day === 1 ? 'new' : 'warm', { fmt: 'HOOK', prompt: null, hook: { t: m.hook, a: m.hookAudio }, frame: m.frame, skills: [] }, 11);
  // review p2: the first missions with a wake-up keep it short (yesterday's word and three letters or games)
  const warmN = day <= 4 ? 4 : TEMPLATE.warm;
  if (day >= 3) warmup(content, day, learner, R, warmN, [...m.words.map(w => w.t), ...notAround(content, day, b)]).forEach(s => push('warm', s, WARM_PRIO[s.fmt] ?? 3));
  else if (day === 2) push('warm', vocabRecall(content, day, R), 7);   // yesterday's word of the day comes back from day 2

  // 2. new sound: « Un nouveau son ! » only when the mission teaches a new correspondence; otherwise the
  // explanation and listening games stay in the wake-up stop (PED W4d, GD W9)
  const lesson = m.kind === 'NEW' ? 'new' : 'warm';
  const card = Object.values(content.graphemes).find(c => c.skill === m.new || c.g === m.new);
  const explain = [];
  if (card && (m.kind === 'NEW' || m.kind === 'CONTRAST')) {
    if (testOut) for (let i = 0; i < 5; i++) explain.push({ prio: 10, ...f1(content, card, day, R, { testout: true }) });
    explain.push({ fmt: 'MODEL', prompt: null, card, model: m.model, skipIfTestOut: testOut, skills: [] });
  } else if (m.model) {
    explain.push({ fmt: 'MODEL', prompt: null, card: null, model: m.model, skills: [] });
  }
  // listening-only games (no reading) belong to worlds 1–2 and to the minimal pairs of contrast missions
  const oral = day <= 30 || m.kind === 'CONTRAST';
  const ynHelp = day <= 2;   // « pouce levé, c'est oui » is said in the first two missions only
  // review p2: blending (2-3 items) is the key skill, kept before a second listening game; a second game takes the
  // place of one of the two letter questions of a new letter
  const listen = oral ? [...oralSteps(m.oral, b, R).map(s => ({ prio: 9, ...s })), ...oralSteps(m.oral2, b, R).map(s => ({ prio: 7.5, ...s }))].map(s => ({ ...s, ynHelp })) : [];
  const blending = oral ? oralSteps(m.blend, b, R).map((s, i) => ({ prio: i < 2 ? 8.5 : 6, ...s, ynHelp })) : [];
  const letters = [];
  if (card && m.kind === 'NEW') for (let i = 0; i < (m.oral2 && day <= 30 ? 1 : 2); i++) letters.push({ prio: 8, ...f1(content, card, day, R) });
  // review E1 (A4): the silent -ent of verbs (96) has no letter to find: its lesson is the scenes, not oin / ien
  else if (day >= 3 && m.kind !== 'BOOK' && m.new !== 'ent_verb') cardsUpTo(content, day).slice(-2).forEach((c, i) => letters.push({ prio: i ? 3 : 5, ...f1(content, c, day, R) }));
  // a new sound: explanation, listening games, blending, its letter. Otherwise these follow the retrieval warm-up in
  // the same stop, with the explanation right before its listening game: letter and blending items (doors) first, so
  // the answers change place at most once in the stop (UX W4 req 4, tools/parcours/layout.test.mjs)
  // A contrast explanation (e/é in mission 20, u/ou in 23) comes before any letter choice that puts the two side by side.
  const contrast = !card && m.model && day <= 30;
  const lessonSteps = lesson === 'new' ? [...explain, ...listen, ...blending, ...letters] : contrast ? [...explain, ...letters, ...blending, ...listen] : [...letters, ...blending, ...explain, ...listen];
  // answers on cards (syllable claps) after the door games: the answer area changes side at most once in the stop
  [...lessonSteps.filter(s => region(s) !== 'bottom'), ...lessonSteps.filter(s => region(s) === 'bottom')].forEach(s => push(lesson, s, s.prio));

  // 3. blend and read: she blends two words herself, then reads; a picture whenever one makes her read the whole
  // word, else (from world 3) « vrai mot ? » on a word every child knows, else the three voices
  // review p5: in 1-30 « et » / « est » are told apart in writing only (the gap sentences), never by three voices
  const readable = m.words.filter(w => !w.skills.some(s => s.startsWith('FW:')) || (m.kind === 'FUNC' && day > 30));
  // review p5: a mission of 1-30 with no new word to blend (all read before) blends its last two invented words instead
  const mystery0 = day <= 30 && !['CHECKPOINT', 'BOOK'].includes(m.kind) && m.pseudo.length >= 3;
  // review p5: guided blending (F3) is on words she has never read (a checkpoint or a book may blend old words)
  const memo = w => day <= 30 && m.kind !== 'CHECKPOINT' && readBefore(w, day);
  // review p6: a word given its own voices in the content (`voiced`, authored vfoils) is read with them, not blended
  const blend = readable.filter(w => w.tiles.length >= 2 && !memo(w) && !(day <= 30 && w.voiced)).slice(0, allowed('F5', day) ? 2 : 7);
  // review p5: an invented-word day of 1-30 with nothing new to blend blends its own new invented words (from the fourth)
  const blendPseudo = !blend.length && mystery0 ? m.pseudo.slice(-2) : [];
  blend.push(...blendPseudo);
  // review E1 (B13): an accent or the apostrophe met for the first time is explained before the day's reading
  // Fables F1 (science review r1): in the Fables layer, a note whose word is read only in a sentence (« bœuf », M92) is
  // heard right before that sentence (below), not at the start of the reading
  const noteWord = m.note && lower(m.note.show || '');
  const noteLate = !!(m.fable && noteWord && !m.words.some(w => lower(w.t) === noteWord) && m.story.some(x => lower(x.t).includes(noteWord)));
  const noteStep = m.note ? { fmt: 'MODEL', prompt: null, card: null, model: { a: m.note.a, show: m.note.show }, note: true, skills: [] } : null;
  if (m.note && !noteLate) push('read', noteStep, 10.5);
  blend.forEach((w, i) => push('read', { fmt: 'F3', prompt: 'f3', word: w, skills: [], lead: i === 0 }));
  const reads = readable.filter(w => !blend.includes(w)).slice(0, 7);
  // a word with the new sound is checked by picture only if one picture differs from it just at that sound
  const need = w => (m.kind === 'NEW' && w.gpc ? ['fl', 'new'] : ['fl']);
  let voices = 0;
  const blendToo = [];   // review p3: words a first-and-last-letter reader could guess are blended, not scored
  const seenPic = reviewPlan(content).recent.get(day) || new Set();
  const shownBefore = reviewPlan(content).early.get(day) || new Set();   // review p4: by picture once in 1-30
  // Fables F1 (science review r1): in the Fables layer a new sound's mission from 31 keeps one scored word with the
  // day's grapheme (F4 or F5) above the fable's own line (7.4): the line takes the place of a lower item, never of the
  // word that checks the day's lesson. The Paillette layer is unchanged.
  let dayWord = !(m.fable && day >= 31 && m.kind === 'NEW' && m.new);
  const dayPrio = (w, p, st) => { if (!st || dayWord || !(hasTile(w, m.new) || w.gpc)) return p; dayWord = true; return 7.45; };
  (reads.length ? reads : allowed('F5', day) ? readable : []).forEach((w, i) => {
    const pic = w.pic && allowed('F4', day) && !seenPic.has(lower(w.t)) && !shownBefore.has(lower(w.t)) ? f4(w, b, R, need(w)) : null;
    if (pic) return push('read', pic, dayPrio(w, i < 3 ? 6 : 3, pic));
    // review p5: a piece of word (« ra », « po ») is blended, never read « as a word » with three voices; a word read on
    // an earlier day is not blended again (that measures memory): it is read with voices or left out
    const again = memo(w);
    if (day <= 30 && ((w.syl && !(w.voiced && day <= EARLY.sylUntil)) || !endsFoil(w))) return again ? null : blendToo.push({ prio: 5, fmt: 'F3', prompt: 'f3', word: w, skills: [], stop: 'read' });
    // review p6: in 1-30 the words the content reads with voices (`voiced`) are kept before a wake-up letter or an
    // invented word (three real reading items from mission 4)
    const st5 = f5(w, b, R);
    push('read', st5, dayPrio(w, (day <= 30 && w.voiced ? [7, 6.8, 6.6] : [5, 4])[voices++] ?? 2, st5));
  });
  // blended with the other blends, before the reading (the answers do not move back and forth)
  if (blendToo.length) { let at = steps.findIndex(x => x.stop === 'read'); while (at >= 0 && steps[at]?.fmt === 'F3') at++; steps.splice(at < 0 ? steps.length : at, 0, ...blendToo); }

  // review p3: et / est told apart in writing (FUNC missions): she hears « Momo et Lulu » and touches the written
  // little word that goes in it. They sound alike to many ears: the meaning decides (« et » joins two friends)
  // review p7: the four gap sentences of mission 24 are all kept (the fourth was cut by the step budget)
  // (one block: the arrangement never leaves out the fourth « et / est » choice as a fourth item alike in a row)
  (m.fw || []).forEach((x, i) => push('read', { ...fwChoice(x, R), ...(day <= 30 ? { block: 'fw' } : {}) }, day <= 30 ? 8 : 7 - i * 0.5));
  // and a word read with voices between the second and the third (never four alike in a row)
  if (day <= 30 && (m.fw || []).length >= 4) {
    const fws = steps.filter(x => x.fw), r = steps.findIndex(x => x.stop === 'read' && x.fmt === 'F5');
    if (r >= 0) { const [x] = steps.splice(r, 1); steps.splice(steps.indexOf(fws[2]), 0, { ...x, prio: Math.max(x.prio, 7.6) }); }
  }

  // 4. build (dictation): three words in worlds 1–2 where few words can be pictured, two afterwards
  // review p6: on a new letter's day of 1-30 the first dictation (a word with that letter) is kept before a listening item
  // (M26 lost its only F6, the encoding of v)
  // review p7: the spaced dictation word (read two to seven missions before, not today) is kept like the new letter's
  const spaced = x => { const w = b.words.find(y => lower(y.t) === lower(x.t)); return day <= 30 && w?.first != null && w.first <= day - 2 && !m.words.some(y => lower(y.t) === lower(x.t)); };
  const spell = (x, i) => (i === 0 && day <= 30 && m.kind === 'NEW' && x.tiles.some(t => t.k === m.new) ? 9.5 : spaced(x) ? 9.4 : [7, 5][i] ?? 2);
  // review E1: a fluency mission (its text read three times) dictates one word
  if (allowed('F6', day)) m.build.slice(0, early ? 3 : m.kind === 'FLUENCY' ? 1 : 2).forEach((x, i) => push('build', f6(x, R), spell(x, i)));

  // 5. invented words: one « mot de licorne » with voices; « vrai mot ? » comes after the story sentences (below)
  // the invented-word missions of worlds 1-2 (13, 27) read three of them: they are kept before other voices (review p2)
  const mystery = m.kind === 'TRANSFER' && day <= 30;
  // review p7: the e / é checkpoint of 1-30 (M20) reads two invented words where only the accent decides (nefa, méfa)
  const twoF7 = day <= 30 && m.kind === 'CHECKPOINT';
  // review p8: Momo's clown word (M5) is read with voices before the unicorn words of mission 10, with its own prompt
  if (allowed('F7', day) || m.pprompt) {
    // review E1: an invented word without two close voices is skipped (it pushed an empty step), the next one is read
    const want = mystery ? 3 : twoF7 ? 2 : 1;
    let i = 0;
    for (const p of m.pseudo.filter(x => !blendPseudo.includes(x))) {
      if (i >= want) break;
      const st = f5(p, b, R, 'F7');
      if (!st) continue;
      push('mystery', { ...st, ...(m.pprompt ? { prompt: m.pprompt } : {}) }, mystery ? 9 : twoF7 ? 7.6 : i ? 3 : day <= 30 ? 3.5 : 6);
      i++;
    }
  }

  // 6. story: the sentences (with pictures whenever they can be), the story question, the word of the day
  // review E1 (B12): the sentence missions put their last sentence in order (heard, then the word stones), after the
  // dictation; that sentence is not read again with voices or pictures (the answer would come from memory)
  // Fables (team step I): a fable's own new decoded line (`fable`, js/parcours/fables.js) is the point of its episode:
  // it is read on its day, right after the mission's first sentence, and never becomes the sentence put in order
  const own = m.story.filter(x => !x.fable), fableLines = m.story.filter(x => x.fable);
  const ordered = ORDER_DAYS.has(day) && own.length >= 2 ? [...own].reverse().map(x => orderStep(x, R)).find(Boolean) || null : null;
  if (ordered) push('build', ordered, 9.6);
  let noted = !noteLate;
  // review E1 (B10): every book first rereads the previous book, alone (the same pages, a few days later)
  if (m.kind === 'BOOK') {
    const prevBook = content.missions.filter(x => x.kind === 'BOOK' && x.day < day).pop();
    if (prevBook && allowed('REREAD', day)) push('story', rereadStep(prevBook.story, ['alone'], { book: prevBook.day }), 10.6);
    push('story', { fmt: 'BOOK', prompt: null, pages: m.story, skills: [] });
  }
  else if (allowed('F8', day)) {
    const later = ['SENTENCE', 'FLUENCY'].includes(m.kind) ? 5.5 : 3;
    // review E1 (B10): a fluency mission reads two of its sentences with pictures, then the whole text three times
    const read = own.slice(0, m.kind === 'FLUENCY' ? 2 : 3).filter(s => s !== ordered?.sentence);
    read.splice(Math.min(1, read.length), 0, ...fableLines);
    read.forEach((s, i) => {
      if (!noted && lower(s.t).includes(noteWord)) { push('story', noteStep, 10.5); noted = true; }
      const pic = allowed('F8P', day) ? f8p(s, b, R, day) : null, heard = pic ? null : f8(s, R);
      // `alt`: read it alone and listen to check, if the mission runs out of voices
      const alone = { fmt: 'READ', prompt: 'ui_read', sentence: s, skills: [] };
      // the fable's line is kept just after the mission's first sentence (cut only if nothing lower is left)
      push('story', pic || (heard && { ...heard, alt: alone }) || alone, i === 0 ? 8 : s.fable ? 7.4 : later);
    });
  }
  // 6 Dec: a note whose sentence is not read as a step (a book's page, « dîné » in M56) is heard before the reading
  if (!noted && noteStep) push('read', noteStep, 10.5);
  // from world 3: an earlier sentence with a picture is read again (more in a short mission), and one or two
  // « vrai mot ? » items on fresh words (real or invented by a plan over the whole path: ≤ 3 equal answers in a row)
  const reread = [];
  if (!early) {
    const met = metIn(steps), here = new Set(m.story.map(x => x.t));
    const again = new Set(reviewPlan(content).scenes.get(day) || []);
    const old = content.missions.filter(x => x.day < day && x.day > 14).flatMap(x => x.story).filter(x => again.has(x.t) && !here.has(x.t));
    let n = 0;
    // review E1 (B9): the day's own scenes come first: an earlier scene is read in the stop only while the stop has
    // fewer than three (a fourth picture item in a row was dropped, and it was the day's own sentence)
    const ownPics = steps.filter(x => x.stop === 'story' && x.fmt === 'F8P').length;
    for (const x of ['BOOK', 'FLUENCY'].includes(m.kind) ? [] : old) {
      if (n >= 4) break;
      const s = met.has(lower(x.picWord || '')) && !x.scene ? null : f8p(x, b, R, day);
      if (!s) continue;
      met.add(lower(x.picWord || ''));
      if (n++ || ownPics >= 3) reread.push({ prio: 1, ...s, stop: 'story' }); else push('story', s, 4.5);
    }
    // review p6: a word read by pieces needs two pieces too (« pain » is one piece: nothing to read « vrai mot ? » on)
    const fresh = list => uniqueBy(shuffle(list.filter(w => !met.has(lower(w.t)) && w.tiles.length >= 2 && (w.sylTiles || w.tiles).length >= 2), R), w => lower(w.t));
    const around = notAround(content, day, b);   // review p6: not a word read yesterday (« papa » M29 -> M30)
    const reals = fresh(b.words.filter(w => w.known && w.day < day && !around.has(lower(w.t)))), fakes = fresh([...m.pseudo.slice(1), ...(day <= 30 ? [] : b.pseudo.filter(w => w.day < day))]);   // review p5: never an invented word met before (vuri, fépi in M30)
    // review p10: authored items (`f9`: M30 lama, pifou, fipo) are the same on every seed, read together after the
    // dictation (the wake-up stays short: no « vrai mot ? » in place of a letter)
    const fixed = m.f9 && m.f9.map(x => x.real ? b.words.find(w => lower(w.t) === lower(x.t)) : m.pseudo.find(w => lower(w.t) === lower(x.t)));
    const f9s = fixed ? m.f9.map((x, i) => fixed[i] && { prio: 5 - i * 0.5, stop: 'mystery', ...f9(fixed[i], !!x.real) }).filter(Boolean)
      : f9Plan(content, seed, day).map((real, i) => { const w = (real ? reals : fakes).shift(); return w && { prio: 5 - i * 0.5, stop: 'mystery', ...f9(w, real) }; }).filter(Boolean);
    // a wake-up of letters only (no picture yet) takes the first one in place of a letter: four letters in a row are cut
    const letters = steps.filter(x => x.stop === 'warm' && x.fmt === 'F1');
    if (!fixed && f9s.length && letters.length >= 4 && !steps.some(x => x.stop === 'warm' && x.fmt === 'F4')) steps[steps.indexOf(letters[3])] = { ...f9s.shift(), stop: 'warm' };
    const at2 = steps.findIndex(x => x.stop === 'story');
    steps.splice(at2 < 0 ? steps.length : at2, 0, ...f9s);
  }
  // review E1 (B10): the sentence and fluency missions reread their whole text before the story question
  // Fables F1: the text reread is the mission's own (a fable's line belongs to its episode, not to that text: M48, M97, M98)
  if (['SENTENCE', 'FLUENCY'].includes(m.kind) && allowed('REREAD', day)) push('story', rereadStep(own), 10.6);
  push('story', storyStep(m, R), 10);
  if (m.vocab) push('story', { fmt: 'VOCAB', prompt: 'vocab', vocab: m.vocab, skills: [] });
  const kept = arrange(fit(steps, scoredCap(day), listenCap(m), day));
  // review E1 (B9): never a fourth picture item in the story stop (the second arrangement dropped the day's own scenes)
  for (const x of m.kind === 'FLUENCY' ? [] : reread) if (kept.filter(willScore).length < 16 && kept.filter(y => y.stop === 'story' && y.fmt === 'F8P').length < 3) { const at = kept.findIndex(y => y.stop === 'story'); kept.splice(at < 0 ? kept.length : at, 0, x); }
  if (day <= 30) return finish(varyLetters(arrange(early1to30(kept, content, m, b, R)), content, day, R), m, seed);
  // review E1: a fluency mission reads its whole text three times: it keeps fewer other items (≈ 8 min at a child's pace)
  // round 2 (science r2 § 1): in the Fables layer a new sound's mission from 31 keeps its two guided blends (F3): the
  // fable's line pushes out one of the Paillette layer's picture sentences (F8P), never a blend of the day
  const fableNew = !!(m.fable && day >= 31 && m.kind === 'NEW');
  return finish(capSteps(varyLetters(arrange(kept), content, day, R), m.kind === 'FLUENCY' ? MAX_STEPS - 5 : MAX_STEPS, { keepFable: !!m.fable, ...(fableNew ? { blends: 2, grapheme: m.new } : {}) }), m, seed);
}

/** A word whose voices include one that starts and ends like it (or a word too short to guess from its ends): a
 * child who looks only at the first and last letters cannot choose (content.test.mjs « partial readers »). */
const phs = w => (w.ph || '').split(' ');
/** A character's name (« Momo »): read on its day and in sentences, not drawn again as a review word in 1-30. */
const isName = w => /^\p{Lu}/u.test(w.t || '');
/** Review p4: names are read on their own day and in the sentences; in missions 1-30 they are not drawn again for
 * review (« Momo » was the target of five three-voice items). */
const reviewable = w => !isName(w);
export const endsFoil = w => phs(w).length < 3 || (w.foils || []).some(f => { const q = phs(f); return !weakFoil(w, f) && q[0] === phs(w)[0] && q.at(-1) === phs(w).at(-1); });

/** Review p3 (missions 1-30): at most three letter questions (sound -> letter) a mission, wake-up included; from
 * mission 8 at least four scored reading items (words and sentences, never read the day before when others exist);
 * a mission of worlds 1-2 keeps 16 scored items (yesterday's listening games and words to read fill it, not more
 * letters) and 24 steps at most (22 for p, mission 29, the longest before). */
/** Review p8: in missions 4-8 a new syllable listed with its voices (`voiced`: li, ri, lo, ro) is read with them
 * (prompt « Lis ce petit morceau de mot ») — with a, i, l only four words exist, and no scored word comes back the next
 * day in week 1. From mission 20 at least five scored reading items (`readsLate`). */
export const EARLY = { letters: 3, readFrom: 8, reads: 4, readsLate: 5, readsLateFrom: 20, steps: 22, stepsP: 22, realFrom: 4, real: 3, repeatFrom: 7, sylUntil: 8 };
/** Review p6: a scored item where she reads a real word or sentence (invented words and « vrai mot ? » on an invented
 * word are decoding too, but every mission from 4 reads at least three real items: CSEN, intensive decoding). */
export const isRealReading = s => ['F4', 'F5', 'F8', 'F8P'].includes(s.fmt) || !!s.fw || (s.fmt === 'F9' && s.answer === 'vrai');
/** Review p6 (missions 1-30): the scored reading targets of two days in a row never repeat (« ravi » M26 -> M27, « loupé »
 * M29 -> M30), from mission 7 (before it, a, i, l and r give four words in all). The words a session draws at random
 * (extra items, the wake-up's word with voices) avoid yesterday's listed words and the words yesterday could draw, and
 * tomorrow's listed words: no seed can repeat them. Listed words of two days in a row are kept apart by the content
 * (validate.py, review.test.mjs). */
function notAround(content, day, b) {
  const out = new Set();
  if (day > 30 || day < EARLY.repeatFrom) return out;
  const y = content.missions[day - 2], t = content.missions[day];
  for (const w of [...(y?.words || []), ...(t?.words || [])]) out.add(lower(w.t));
  if (y) { const ofY = dayWords(y); b.words.filter(ofY).forEach(w => out.add(lower(w.t))); }
  return out;
}
const READING = new Set(['F4', 'F5', 'F7', 'F8', 'F8P', 'F9']);
export const isReading = s => READING.has(s.fmt) || !!s.fw;
const isLetter = s => s.fmt === 'F1' && !s.fw && !s.testout;
/** Review p5: a word listed (read) in an earlier mission of 1-30 (`first`, written by the build). */
export const readBefore = (w, day) => w.first != null && w.first < day;
/** Review p5: what a mission of 1-30 may add as an extra three-voice item: a word (never a piece of word) of the day's
 * list, a word with the day's new sound, or a word of the day's story (hook, narration, sentences). « ami », « si »,
 * « lu », « ra » read to fill a mission measured nothing of the day. */
function storyWords(m) {
  const told = new Set([m.hook, m.narr?.t, ...(m.story || []).map(x => x.t)].filter(Boolean).join(' ').toLowerCase().split(/[^\p{L}]+/u).filter(Boolean));
  return w => told.has(lower(w.t));
}
function dayWords(m) {
  const text = [m.hook, m.narr?.t, ...(m.story || []).map(x => x.t)].filter(Boolean).join(' ').toLowerCase();
  const told = new Set(text.split(/[^\p{L}]+/u).filter(Boolean));
  const own = new Set(m.words.map(w => lower(w.t)));
  // review p6: on the day of a new letter an extra word carries that letter (« lama », told in M19's story, has no e)
  if (m.kind === 'NEW' && m.new) return w => !w.syl && (own.has(lower(w.t)) || (w.skills || []).includes(m.new));
  return w => !w.syl && (own.has(lower(w.t)) || told.has(lower(w.t)));
}
function early1to30(kept, content, m, b, R) {
  const day = m.day;
  let out = [...kept];
  // 1. letters: the lesson's own first, then the others by priority
  const letters = out.filter(isLetter).sort((x, y) => (y.stop === 'new') - (x.stop === 'new') || y.prio - x.prio);
  // review p6: a wake-up letter is not asked twice (M20 asked n, e, n): the second one leaves
  const asked = new Set(letters.filter(s => s.stop === 'new').map(s => s.answer));
  const twice = letters.filter(s => s.stop !== 'new' && (asked.has(s.answer) || !asked.add(s.answer)));
  const drop = new Set([...letters.filter(s => !twice.includes(s)).slice(EARLY.letters), ...twice]);
  out = out.filter(s => !drop.has(s));
  if (day < 3) return out;
  // review p4: a book of worlds 1-2 reads four scored items too (mission 14 had two), and nothing else is added
  const book = m.kind === 'BOOK';
  // review p5: a word heard in this mission (a listening game, a blending item or its pictures, a voice of an earlier
  // item) is never then read with voices: the answer would come from memory (mémé blended then read, M11; nefa a foil
  // then the target, M20)
  const heardNow = new Set();
  out = out.filter(s => {
    if (['F5', 'F7', 'F9'].includes(s.fmt) && heardNow.has(lower(s.word.t))) return false;
    if (s.fmt === 'F2') [s.item?.t, s.ref?.t, ...(s.kind === 'fusion' ? s.options.map(o => o.id) : [])].forEach(x => x && heardNow.add(lower(x)));
    if (['F5', 'F7'].includes(s.fmt)) s.options.forEach(o => heardNow.add(lower(o.id)));
    return true;
  });
  const met = metIn(out);
  const yesterday = new Set((content.missions[day - 2]?.words || []).map(w => lower(w.t)));
  // review p4: names are read on their own day and in the sentences, never drawn again as review words (Momo was the
  // target of five three-voice items)
  const ofDay = dayWords(m);
  const minReads = day >= EARLY.readsLateFrom ? EARLY.readsLate : EARLY.reads;   // review p8: five from mission 20
  const around = notAround(content, day, b);
  const readable = b.words.filter(w => w.tiles.length >= 2 && !w.skills.some(k => k.startsWith('FW:')) && !met.has(lower(w.t)) && (reviewable(w) || w.day === day) && ofDay(w) && !around.has(lower(w.t)));
  // words not read yesterday first, and among them those with a foil that starts and ends like them (the whole word
  // must be read: content.test.mjs « first and last letters » reader)
  const fresh = [...shuffle(readable.filter(w => !yesterday.has(lower(w.t))), R), ...shuffle(readable.filter(w => yesterday.has(lower(w.t))), R)];
  // a word a first-and-last-letter reader could guess only when nothing else is left
  const readStep = (strict = true, realOnly = false) => {
    for (let i = 0; i < fresh.length; i++) {
      if (met.has(lower(fresh[i].t))) { fresh.splice(i--, 1); continue; }
      if (strict && !endsFoil(fresh[i])) continue;
      const [w] = fresh.splice(i--, 1);
      const s = f5(w, b, R, 'F5', day);
      if (s && s.options.every(o => o.id === s.answer || !weakFoil(w, { t: o.id }))) { met.add(lower(w.t)); return { prio: 1.5, ...s, stop: 'read' }; }
    }
    // review p5: nothing of the day left to read with voices: one of the day's invented words (F7) not yet met
    for (const p of allowed('F7', day) && !realOnly ? m.pseudo : []) {
      if (met.has(lower(p.t))) continue;
      const s = f5(p, b, R, 'F7');
      if (s) { met.add(lower(p.t)); return { prio: 1.5, ...s, stop: 'mystery' }; }
    }
    return null;
  };
  const insertRead = s => {
    let at = out.findIndex(x => (s.stop === 'mystery' ? ['story'] : ['build', 'mystery', 'story']).includes(x.stop));
    out.splice(at < 0 ? out.length : at, 0, s);
  };
  // 2. reading: review p6, at least three real words or sentences from mission 4; at least four scored items from 8
  if (day >= EARLY.realFrom && !book) {
    for (let n = out.filter(isRealReading).length; n < EARLY.real; n++) { const s = readStep(true, true) || readStep(false, true); if (!s) break; insertRead(s); }
  }
  if (day >= EARLY.readFrom) {
    for (let n = out.filter(isReading).length; n < minReads; n++) { const s = readStep() || readStep(false); if (!s) break; insertRead(s); }
  }
  if (book) return out;
  // 3. sixteen scored items: yesterday's listening games (with the other doors of the wake-up), then words to read
  const games = wakeGames(content, day, b, R).filter(x => !out.some(k => k.item?.t === x.item?.t));
  let at = out.findIndex(x => x.stop !== 'warm' || region(x) === 'bottom');
  if (out[at - 1]?.fmt === 'MODEL') at--;   // an explanation stays right before its listening game
  const least = day <= 4 ? 12 : TEMPLATE.minEarly;   // missions 3-4 keep a short wake-up (review p2)
  const most0 = m.new === 'p' ? EARLY.stepsP : EARLY.steps;
  for (const g of games.slice(0, 3)) {
    // review p8: never past the step budget (five reading items from mission 20 leave less room for listening)
    if (out.filter(willScore).length >= least || out.length >= most0) break;
    if (g.fmt === 'F2' && g.kind === 'paires' && out.some(k => k.kind === 'paires' && k.item?.t === g.item?.t)) continue;
    out.splice(at < 0 ? out.length : at, 0, { prio: 1, ...g, stop: 'warm', ynHelp: false }); if (at >= 0) at++;
  }
  while (allowed('F5', day) && out.filter(willScore).length < least) { const s = readStep(); if (!s) break; insertRead(s); }
  // 4. 22 steps at most: listening games of the wake-up go first, then other low-priority items (never the story,
  // the opening, the lesson or the last reading items)
  // a mission of worlds 1-2 keeps its sixteen scored items, its blending and the lesson's games
  // review p8: over the budget, the lesson's second letter question may go (five reading items from mission 20)
  const firstLetter = out.find(s => s.stop === 'new' && isLetter(s));
  const spareLetter = s => day >= EARLY.readsLateFrom && isLetter(s) && s.stop === 'new' && s !== firstLetter;
  const keep = s => ['HOOK', 'MODEL', 'STORY', 'VOCAB', 'VOCABR', 'BOOK', 'F3', 'F9'].includes(s.fmt) || s.lead || (s.stop === 'new' && !spareLetter(s)) || s.kind === 'fusion' || (s.prio >= 7.5 && !spareLetter(s));
  const floor = day <= TEMPLATE.earlyUntil ? TEMPLATE.minEarly : 0;
  // mission 29 (p, a first sound game of five words) was the longest of all: 22 steps (review p3)
  const most = m.new === 'p' ? EARLY.stepsP : EARLY.steps;
  // the dictation stays (writing), the wake-up's listening games go first
  const rank = s => s.prio + (s.fmt === 'F6' ? 3 : 0) - (s.fmt === 'F2' && s.stop === 'warm' ? 1 : 0);
  while (out.length > most) {
    const reads = out.filter(isReading).length, scored = out.filter(willScore).length, real = out.filter(isRealReading).length;
    const cands = out.map((s, i) => ({ s, i })).filter(({ s }) => !keep(s) && !(isReading(s) && reads <= minReads) && !(isRealReading(s) && real <= EARLY.real) && !(willScore(s) && scored <= floor))
      .sort((x, y) => rank(x.s) - rank(y.s) || y.i - x.i);
    if (!cands.length) break;
    out.splice(cands[0].i, 1);
  }
  return out;
}

/** Review E1 (B14): from world 3 a mission has 22 steps at most (M63 had 27, M33 28), and the same letter question is
 * never asked twice in a row (« ta », « ta » in M31-36: the second one goes). What goes first: a blending step that is
 * not the first, then the lowest-priority scored items (never the opening, the lesson, the story, the word of the day,
 * the rereading, the sentence in order, the last dictation or the last five reading items). */
export const MAX_STEPS = 22;
const ESSENTIAL = new Set(['HOOK', 'MODEL', 'STORY', 'VOCAB', 'VOCABR', 'BOOK', 'HELDOUT', 'REREAD']);
function capSteps(steps, most = MAX_STEPS, { blends = 0, grapheme = null, keepFable = false } = {}) {
  let out = steps.filter((s, i) => !(i && s.fmt === 'F1' && !s.fw && !s.testout && steps[i - 1].fmt === 'F1' && !steps[i - 1].fw && steps[i - 1].answer === s.answer));
  // round 2: with `blends`, the first `blends` guided blends are kept, and a Paillette picture sentence (F8P, not a
  // fable's line, not the mission's first sentence; one without the day's grapheme first) goes before any other scored
  // item; with `keepFable`, a fable's own line is never cut (it is the point of the episode)
  const paillettePic = s => blends && s.fmt === 'F8P' && s.stop === 'story' && !s.sentence?.fable && (s.prio ?? 5) < 8;
  const withGrapheme = s => !!grapheme && (s.sentence?.tokens || []).some(t => String(t).toLowerCase().includes(String(grapheme).replace(/_.*/, '')));
  while (out.length > most) {
    const f6 = out.filter(s => s.fmt === 'F6' && !s.order).length, reads = out.filter(isReading).length, f3 = out.filter(s => s.fmt === 'F3').length;
    const cands = out.map((s, i) => ({ s, i })).filter(({ s }) => !ESSENTIAL.has(s.fmt) && s.fmt !== 'F9' && !s.order && !s.lead && !(s.fmt === 'F6' && f6 <= 1) && !(isReading(s) && reads <= EARLY.readsLate) && !(s.fmt === 'F3' && f3 <= blends) && !(keepFable && s.sentence?.fable))
      .sort((a, b) => (willScore(a.s) - willScore(b.s)) || (paillettePic(b.s) - paillettePic(a.s)) || (paillettePic(a.s) && (withGrapheme(a.s) - withGrapheme(b.s))) || ((a.s.prio ?? 5) - (b.s.prio ?? 5)) || b.i - a.i);
    if (!cands.length) break;
    out.splice(cands[0].i, 1);
  }
  // a removal never leaves four alike in a row (TEMPLATE.run): the extra letter question goes
  for (let i = TEMPLATE.run; i < out.length; i++) {
    const run = out.slice(i - TEMPLATE.run, i + 1);
    if (run.every(x => fmtKey(x) === fmtKey(out[i])) && out[i].fmt === 'F1' && !out[i].testout) out.splice(i--, 1);
  }
  return out;
}

/** Review p2: never three letter questions on the same three letters in a mission. The third time, one of the wrong
 * letters is replaced by another known letter (or, in the first missions, a letter that looks and sounds like none of
 * them), so the answer is found by listening, not by elimination. */
function varyLetters(steps, content, day0, R) {
  const seen = new Map();
  return steps.map(s => {
    if (s.fmt !== 'F1' || s.testout || s.fw || s.prompt === 'f1_syl') return s;
    // review p3: a wake-up question never shows a letter that is taught later in the mission (r before its model)
    const day = s.stop === 'warm' ? day0 - 1 : day0;
    const key = s.options.map(o => o.id).sort().join('|');
    const n = (seen.get(key) || 0) + 1;
    seen.set(key, n);
    if (n < 3) return s;
    const ids = new Set(s.options.map(o => o.id));
    const card = cardsUpTo(content, day).find(c => c.g === s.answer);
    const known = shuffle(cardsUpTo(content, day).filter(c => !ids.has(c.g) && !c.stop && sound(c) !== sound(card) && !lookalike(c.g, s.answer)
      && !keptApart(c.g, s.answer, day) && !eClash(c, card, day) && s.options.every(o => !lookalike(o.id, c.g) && !keptApart(o.id, c.g, day))), R).map(c => ({ id: c.g, label: c.g, audio: c.s }));
    const spare = shuffle(['s', 'v', 'f', 'o', 'u'].filter(g => !ids.has(g) && !cardsUpTo(content, day).some(c => c.g === g) && s.options.every(o => !keptApart(o.id, g, day))), R).map(g => ({ id: g, label: g, audio: null }));
    const out = s.options.findIndex(o => o.id !== s.answer);
    const keyWith = o => s.options.map((x, i) => (i === out ? o.id : x.id)).sort().join('|');
    const repl = [...known, ...spare].find(o => (seen.get(keyWith(o)) || 0) < 2);
    if (!repl) return s;
    seen.set(key, n - 1);
    seen.set(keyWith(repl), (seen.get(keyWith(repl)) || 0) + 1);
    return { ...s, options: s.options.map((o, i) => (i === out ? repl : o)) };
  });
}

function storyStep(m, R) {
  // round 2: on a fable's last mission, La Fontaine's words (`moral`, C-NOTES.md): `at: 'after'` = said after the answer
  return { fmt: 'STORY', prompt: 'story', narr: m.narr, q: m.q, options: shuffle(m.options, R).map(o => ({ id: o.ok ? 'ok' : o.t, label: o.t, pic: o.pic || null, audio: o.a })), answer: 'ok', skills: ['ORAL'], ...(m.moral ? { moral: m.moral } : {}), ...(m.picStyle ? { picStyle: m.picStyle } : {}) };
}

/** Words already seen or heard in these steps (a « vrai mot ? » word must be fresh). */
const metIn = steps => new Set(steps.flatMap(s => [s.word?.t, s.item?.t, ...(s.options || []).map(o => o.id)]).filter(Boolean).map(lower));
const willScore = s => SCORED.has(s.fmt) || !!s.testout;
/** Keeps the mission within its budget: first the listen-to-three items (a sentence is read alone, a word is
 * blended, an invented word becomes « vrai mot ? » or goes), then any scored item, lowest priority and latest first. */
function fit(steps, cap, listen, day = 99) {
  const out = [...steps];
  const victims = pred => out.map((s, i) => ({ s, i })).filter(x => pred(x.s))// round 2: from 31 a fable's line gives way first (read alone, checked by ear)
    .sort((a, b) => (day > 30 && (!!b.s.sentence?.fable - !!a.s.sentence?.fable)) || a.s.prio - b.s.prio || b.i - a.i);
  let l3 = out.filter(s => LISTEN3.has(s.fmt)).length, blends = out.filter(s => s.fmt === 'F3').length;
  for (const { s } of victims(x => LISTEN3.has(x.fmt) && x.fmt !== 'STORY')) {
    if (l3 <= listen) break;
    const i = out.indexOf(s), keep = { stop: s.stop, prio: s.prio };
    if (s.fmt === 'F8' && s.alt) out[i] = { ...s.alt, ...keep };
    else if (s.fmt === 'F5' && s.stop === 'read' && s.word.tiles.length >= 2 && !(day <= 30 && readBefore(s.word, day)) && blends++ < 3) {
      // blended with the other blends, before the reading (the answers do not move back and forth)
      out.splice(i, 1);
      let at = out.findIndex(x => x.stop === 'read');
      while (at >= 0 && out[at]?.fmt === 'F3') at++;
      out.splice(at < 0 ? i : at, 0, { fmt: 'F3', prompt: 'f3', word: s.word, skills: [], ...keep });
    }
    else out.splice(i, 1);
    l3--;
  }
  let n = out.filter(willScore).length;
  for (const { s } of victims(x => willScore(x) && !x.testout && x.fmt !== 'STORY')) {
    if (n <= cap) break;
    out.splice(out.indexOf(s), 1); n--;
  }
  return out;
}

/** A word with a tile of skill `k` (the day's grapheme). */
const hasTile = (w, k) => (w?.tiles || []).some(t => t.k === k) || (w?.skills || []).includes(k);
/** The « format » of a step for variety: each listening game is its own (first sound, syllables, blending…), so a
 * mission of worlds 1-2 with several games is not cut as one long run of F2 (review p2). */
export const fmtKey = s => (s.fmt === 'F2' ? 'F2:' + (s.kind === 'fusion' ? 'fusion' : s.kind) : s.fmt === 'F6' && s.order ? 'F6:order' : s.fmt);
/** Items that keep their place (an explanation, the first blend, the story at the end…). */
const PINNED = new Set(['HOOK', 'MODEL', 'VOCABR', 'STORY', 'VOCAB', 'HELDOUT', 'BOOK', 'REREAD']);
/** Variety inside each stop: between two pinned items formats alternate (at most two alike in a row when possible,
 * never more than TEMPLATE.run), and items of one format keep their order. */
export function arrange(steps) {
  const out = [];
  let i = 0;
  const pinned = x => PINNED.has(x.fmt) || x.testout || x.lead || x.block;   // review p5: a block keeps its order
  while (i < steps.length) {
    if (pinned(steps[i])) { out.push(steps[i++]); continue; }
    // a segment: same stop and same answer place (doors or cards), so mixing never moves the answers back and forth
    const seg = [], side = x => region(x);
    while (i < steps.length && !pinned(steps[i]) && (!seg.length || (steps[i].stop === seg[0].stop && side(steps[i]) === side(seg[0])))) seg.push(steps[i++]);
    const groups = new Map();
    seg.forEach(s => { const k = fmtKey(s); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(s); });
    while ([...groups.values()].some(g => g.length)) {
      const last = out.length ? fmtKey(out[out.length - 1]) : null;
      let run = 0;
      for (let j = out.length - 1; j >= 0 && fmtKey(out[j]) === last; j--) run++;
      const heads = [...groups.entries()].filter(([, g]) => g.length);
      const allowed = heads.filter(([k]) => k !== last || run < 2);
      const [, g] = (allowed.length ? allowed : heads).sort((a, b) => b[1].length - a[1].length)[0];
      const next = g.shift();
      // a fourth item of the same format in a row is left out (the stop keeps its other items)
      if (!allowed.length && run >= TEMPLATE.run && out.some(x => x.stop === next.stop)) continue;
      out.push(next);
    }
  }
  return out;
}

/** Template numbers of a built session (the tests check them over 100 missions × 20 seeds). */
export function templateStats(session) {
  const steps = childSteps(session.steps);
  let run = 0, maxRun = 0;
  steps.forEach((s, i) => { run = i && fmtKey(s) === fmtKey(steps[i - 1]) ? run + 1 : 1; maxRun = Math.max(maxRun, run); });
  return { scored: steps.filter(s => s.scored).length, listen: steps.filter(s => LISTEN3.has(s.fmt)).length, maxRun, steps: steps.length };
}

/** The full spoken instruction only plays the first time a prompt appears in a session. */
function intros(steps) {
  const seen = new Set();
  return steps.map(s => { const k = s.prompt || s.fmt; const intro = !seen.has(k); seen.add(k); return { ...s, intro }; });
}

/** A word with a stop is shown and sounded by pieces (« pa | pi »): its blending asks to « touch each piece »
 * (review p2: a stop is never said alone). */
function byPieces(s) {
  return piece(!s.word?.sylTiles ? s : { ...s, word: { ...s.word, tiles: s.word.sylTiles }, ...(s.fmt === 'F3' ? { prompt: 'f3_syl' } : {}) });
}
/** Review p9 (coherence #1): a piece of word (`syl`: « li », « ri », « pa ») is called « petit morceau (de mot) » in
 * every instruction, never « mot »: blended (« dis le petit morceau entier »), built (« Écoute ce petit morceau de
 * mot »), read by pieces (« Lis ce petit morceau de mot… »). Real words keep « mot ». session_check.mjs checks it. */
export const PIECE_PROMPT = { f3: 'f3_morceau', f3_syl: 'f3_syl_morceau', f6: 'f6_morceau', f5: 'f5_syl' };
function piece(s) {
  return s.word?.syl && PIECE_PROMPT[s.prompt] ? { ...s, prompt: PIECE_PROMPT[s.prompt] } : s;
}

// review p11: the « vrai mot ? » items (F9) are read as one block, and an invented-word step (F7, which says « un mot de
// licorne ! ») never sits inside or right before it: it would give the next answer away
export function groupF9(steps) {
  const at = steps.findIndex(x => x.fmt === 'F9');
  if (at < 0) return steps;
  const block = steps.filter(x => x.fmt === 'F9'), rest = steps.filter(x => x.fmt !== 'F9');
  let pos = rest.length - steps.slice(at).filter(x => x.fmt !== 'F9').length;
  while (pos > 0 && rest[pos - 1].fmt === 'F7') pos--;
  rest.splice(pos, 0, ...block);
  return rest;
}

/** « Avec un grand » (owner, 6 Dec): the last step of every mission, after the story, the fable's moral and the word of
 * the day, right before the ending (stone, chest): a grown-up writes five words of the mission on paper and she reads
 * them aloud (steps.js GRAND, app.js). Never scored, never cut by the step budget (added after it), never blocks: « Plus
 * tard » leaves the card to the parents' area. */
/** The child's own steps (the 22-step budget, the tests): the « Avec un grand » card is the grown-up's time. */
export const childSteps = steps => steps.filter(s => s.fmt !== 'GRAND');
export const grandStep = m => (m.grand?.items?.length ? { fmt: 'GRAND', prompt: null, stop: 'story', grand: m.grand, day: m.day, skills: [] } : null);

function finish(steps, m, seed) {
  steps = groupF9(steps);
  const grand = grandStep(m);
  if (grand) steps = [...steps, grand];
  return { day: m.day, seed, kind: m.kind, steps: intros(steps.map(byPieces)).map((s, i) => { const x = { ...s }; delete x.prio; delete x.alt; delete x.lead; return { ...x, id: `${m.day}-${i}`, scored: SCORED.has(x.fmt) && !x.testout ? true : !!x.testout }; }) };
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
  return { day, seed, kind: 'REMEDIAL', skill, steps: intros(steps.map(byPieces)).map((s, i) => ({ ...s, id: `R${day}-${i}`, scored: SCORED.has(s.fmt) })) };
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
    const pool = shuffle(content.missions.filter(m => m.day <= Math.max(12, reached + 5)).flatMap(m => oralSteps(m.oral, bank(content, Math.max(12, reached + 5)), R)).filter(s => s.fmt === 'F2'), R);   // review p5: not the rhyme example
    // a mix of kinds, never the same word twice
    const kinds = [...new Set(pool.map(s => s.kind))];
    for (let i = 0; steps.length < n && pool.length; i++) {
      const k = kinds[i % kinds.length], s = pool.find(x => x.kind === k && !used.has(x.item?.t + k)) || pool.find(x => !used.has(x.item?.t + x.kind));
      if (!s) break;
      used.add(s.item?.t + s.kind); add({ ...s, ynHelp: reached <= 2 });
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
    steps: intros(steps.map(byPieces)).map((s, i) => ({ ...s, stop: 'read', id: `A${id}-${i}`, scored: SCORED.has(s.fmt) })) };
}

/** Answer check. `value` is an option id, or for F6 the list of placed tile graphemes. */
export function check(step, value) {
  if (step.fmt === 'F6') return Array.isArray(value) && value.join('|') === step.answer.join('|');
  return value === step.answer;
}

/* The two revision exercises of a mission (js/parcours/revision.js) are made of the same items as the missions: the
 * builders are shared, never copied. */
export { cardsUpTo, f1, f4, f5, f6, f8, f8p, f9, fwChoice, oralSteps, vocabRecall, intros, byPieces, SCORED, allowed, metIn, storyStep };
