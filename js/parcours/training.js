/* « La roue des trésors » (owner, 4–5 Dec; first called « Entraînement »): free practice lists next to « Ma chambre »,
 * open from the start and independent of the 100 missions. The exercises are those of the live game (the voice says a
 * letter, a sound or a word; the child picks one of three doors), played inside the parcours: its painted scene, doors
 * and feedback, with the parcours' F1 format (« listen, find it written »: « Trouve la lettre, M ! », « Trouve le mot…
 * papa »). Round 2 (owner, 5 Dec): no « read, touch the voice that says it » (three words recited one after the other)
 * nor « touch the picture » any more.
 *
 * Owner, 5 Dec: a round is the online game's adventure (js/prototype/app.js, model.js AdventureSession): twenty
 * questions, Paillette walks one step at every right answer, one world per round, a refuge every five crystals; a mistake takes her back to the refuge or to the world's start, and the questions from there
 * are asked again. Every finished round earns one spin of the family wheel (when the parents turned it on). The world
 * can be chosen and changed during the round (the online game's world picker and its saved choice).
 *
 * The lists come from content/parcours/training.json (tools/parcours/training_build.py, checked with segment.py).
 * Everything is said by Guillaume; letters and syllables inside a full sentence (« Trouve la lettre, M ! »).
 * A round never changes the path: no mastery evidence, no mission, revision, stone or chest; its answers go to the
 * parents' tracker under « entrainement:<list> » only (the id kept from the first name, so earlier counts stay).
 *
 * Owner, 6 Dec (round 3): « some entire words when we are looking only for sounds; the nasal vowel an is pronounced
 * "ane" ». The sound lists (Voyelles, Consonnes, Syllabes, Voyelles nasales) show only letters, spellings and syllables
 * on the doors; an example word is only heard (« Comme dans… »). An isolated nasal vowel is the owner's approved
 * phoneme recording, never a text-to-speech take. An item may carry two clip chains: `sound` (preferred) and `sound0`
 * (recorded today, played until every clip of `sound` is recorded): voicedChain() picks one.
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
  const all = [...list.items, ...(list.words || [])];
  const items = step.options.map(o => all.find(it => (it.id ?? it.t) === o.item));
  if (items.some(x => !x)) return ['option outside the list'];
  if (new Set(step.options.map(o => o.id)).size !== step.options.length) out.push('two options alike');
  if (step.options.filter(o => o.id === step.answer).length !== 1) out.push('answer missing');
  const target = items[step.options.findIndex(o => o.id === step.answer)];
  if (list.kind === 'nasal') {
    // one sound per card; spellings only (round 3: no word on a door of a sound list)
    if (new Set(items.map(x => x.fam)).size !== items.length) out.push('two cards of one sound');
    if (items.some(x => !x.g || x.t)) out.push('a word on a door');
    items.forEach((f, i) => { if (f !== target && !fits('nasal', f, items.filter((x, j) => j !== i), target)) out.push('rule broken by ' + f.g); });
    return out;
  }
  if (list.kind === 'cachee') {
    // three different letters, the answer once; every wrong letter is one the build checked (it makes no word)
    const it = items[0];
    if (items.some(x => x !== it)) out.push('options of two words');
    if (step.answer !== it.g || step.options.some(o => o.id !== it.g && !it.foils.includes(o.id))) out.push('a letter outside the item');
    if (step.gap.replace('_', step.answer) !== it.t) out.push('the completed word is not the word');
    return out;
  }
  const kind = list.kind === 'word' ? 'word' : list.kind;
  items.forEach((f, i) => { if (f !== target && !fits(kind, f, items.filter((x, j) => j !== i), target)) out.push('rule broken by ' + (f.g || f.t)); });
  if (kind === 'word') items.forEach((f, i) => items.forEach((h, j) => { if (i < j && letterDistance(f.t, h.t) < 2) out.push(`${f.t} / ${h.t} one letter apart`); }));
  return out;
}
/* ---------- what she can read (science / teacher r2: every list stays open, but a round draws first the items she can
 * read at the mission she has reached; `day` = the mission that teaches the item's last correspondence) ---------- */
const NEVER = 999;
/** Can she read this item after `reached` missions? (letters, syllables, nasal spellings: the correspondence is taught;
 * words: every correspondence is taught, segment.py available_day) */
export const readable = (it, reached = Infinity) => (it.day ?? 0) <= reached;
/** The list's state at `reached`: readable items and, when too few, the mission from which enough are (`soon`: used to
 * pick « Pour toi aujourd'hui », never shown and never a lock). */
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
/** Letters apart between two written words (Levenshtein, on what she sees). */
export function letterDistance(a, b) {
  const x = [...nfc(a)], y = [...nfc(b)];
  let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[y.length];
}
/** May written word `w` stand beside `set` (owner, 5 Dec, round 2: « Trouve le mot, papa ! » among three written words)?
 * The card rules of words, and on top: at least two letters apart from every other card (clearly different when she
 * reads it), and not much longer or shorter than the target (a plausible shape, never a giveaway). */
export function wordFoilFits(w, set, target, { slack = 2 } = {}) {
  if (!fits('word', w, set, target)) return false;
  if (set.some(s => letterDistance(s.t, w.t) < 2)) return false;
  return Math.abs([...nfc(w.t)].length - [...nfc(target.t)].length) <= slack;
}
/** Two written words for « Trouve le mot… X »: words she can read first, the closest in look that follow the rules
 * (same first or last letter, same length), with a little randomness so a word does not always meet the same two. */
function wordFoils(list, target, R, { reached = Infinity, pool = null } = {}) {
  const t = nfc(target.t), n = [...t].length;
  const ranked = (pool || list.items).filter(w => w !== target && nfc(w.t) !== t)
    .map(w => { const u = nfc(w.t); return { w, k: (readable(w, reached) ? 0 : 3) + Math.abs([...u].length - n) * 0.45 + (u[0] === t[0] ? -0.6 : 0) + (u.at(-1) === t.at(-1) ? -0.3 : 0) + R() * 1.2 }; })
    .sort((a, b) => a.k - b.k).map(x => x.w);
  for (const slack of [2, 3, 99]) {
    const out = [];
    for (const w of ranked) { if (out.length >= 2) break; if (wordFoilFits(w, [target, ...out], target, { slack })) out.push(w); }
    if (out.length === 2) return out;
  }
  return [];
}
const itemId = it => it.id ?? it.t;

function letterStep(list, target, R, reached) {
  const foils = letterFoils(list, target, R, reached);
  if (foils.length < 2) return null;
  const options = shuffle([target, ...foils], R).map(x => ({ id: x.g, label: x.label, audio: null, item: itemId(x) }));
  return { fmt: 'F1', prompt: 'tr', sound: target.sound, options, answer: target.g, skills: [] };
}
/** A word question (owner, 5 Dec, round 2): always the simple « Trouve le mot… papa » with three written words; never
 * the three voices one after the other, nor a picture to touch. A word she cannot read yet is a « listen and find »
 * top-up (`coming`). */
function wordStep(data, list, target, R, reached, usable) {
  const foils = wordFoils(list, target, R, { reached });
  if (foils.length < 2) return null;
  const all = shuffle([target, ...foils], R);
  // never locked (owner, 6 Dec): until « Trouve le mot… » is recorded, the word alone
  const sound = usable && !usable(data.mot) ? [target.a] : [data.mot, 200, target.a];
  return { fmt: 'F1', q: 'mot', prompt: 'tr', sound, reveal: [target.a],
    options: all.map(w => ({ id: nfc(w.t), label: w.t, audio: null, item: itemId(w) })), answer: nfc(target.t), skills: [] };
}

/* ---------- the nasal vowels (owner, 5 Dec, round 2; 6 Dec, round 3) ----------
 * The same ein/un sound kept coming back: four of the seven spellings sing « in », and a round drew the seven alike.
 * A round gives each sound (on | an, en | in, ain, ein, un) a third of the questions, never the same sound twice in a
 * row; inside a sound a spelling comes by its weight (on, an, en, in common; ain rare; ein, un very rare), less often
 * each time it has already been the target in the round. Round 3 (owner, 6 Dec: « entire words when we are looking only
 * for sounds »): every question is « Cherche bien le son… [the approved phoneme] … Comme dans… mouton » with three
 * spellings, one per sound, on the doors; the example word is only heard, each example at most once a round. */
export const NASAL_FAMS = ['on', 'an', 'in'];
const weighted = (list, weight, R) => {
  const total = list.reduce((t, x) => t + weight(x), 0);
  if (!(total > 0)) return list[Math.floor(R() * list.length)] ?? null;
  let r = R() * total;
  for (const x of list) { r -= weight(x); if (r <= 0) return x; }
  return list.at(-1) ?? null;
};
/** Shares of `n` for weights (largest remainder). */
function shares(weights, n) {
  const keys = Object.keys(weights).filter(k => weights[k] > 0), total = keys.reduce((t, k) => t + weights[k], 0);
  const out = {}; let left = n;
  const rest = keys.map(k => { const v = n * weights[k] / total; out[k] = Math.floor(v); left -= out[k]; return [k, v - out[k]]; }).sort((a, b) => b[1] - a[1]);
  for (let i = 0; left > 0 && rest.length; i = (i + 1) % rest.length, left--) out[rest[i][0]]++;
  return out;
}
/** An order of `counts` (key -> times) where no key follows itself when it can be helped (most left first). */
function spread(counts, R, { maxRun = 1, first = null } = {}) {
  const left = { ...counts }, out = [];
  const total = Object.values(left).reduce((a, b) => a + b, 0);
  for (let i = 0; i < total; i++) {
    const run = k => { let r = 0; for (let j = out.length - 1; j >= 0 && out[j] === k; j--) r++; return r; };
    let keys = Object.keys(left).filter(k => left[k] > 0);
    if (i === 0 && first && left[first] > 0) keys = [first];
    const free = keys.filter(k => run(k) < maxRun);
    const pool = free.length ? free : keys;
    const most = Math.max(...pool.map(k => left[k]));
    const best = shuffle(pool.filter(k => left[k] >= most - (R() < 0.3 ? 1 : 0)), R).sort((a, b) => left[b] - left[a])[0];
    out.push(best); left[best]--;
  }
  return out;
}
export function buildNasal(data, list, { seed = 1, seen = {}, reached = Infinity, usable = null, voiced = null } = {}) {
  const R = rng(seed), n = Math.min(data.session || 20, 20);
  const graphs = voicedItems(list.items, usable, voiced);
  const times = id => seen[id] || 0;
  const famRead = f => graphs.some(g => g.fam === f && readable(g, reached));
  const anyRead = NASAL_FAMS.some(famRead);
  // each sound its share; a sound she cannot read yet is a smaller « listen and find » top-up
  const fams = shares(Object.fromEntries(NASAL_FAMS.filter(f => graphs.some(g => g.fam === f)).map(f => [f, !anyRead || famRead(f) ? 1 : 0.35])), n);
  if (Object.keys(fams).length < 3) return [];
  const famOrder = spread(fams, R);
  const used = new Map();
  const use = k => used.set(k, (used.get(k) || 0) + 1);
  const steps = [];
  let prevTarget = null;
  for (let i = 0; i < n; i++) {
    const fam = famOrder[i];
    const gs = [...new Set(graphs.filter(g => g.fam === fam).map(g => g.g))].filter(g => g !== prevTarget);
    const readG = gs.filter(g => graphs.some(x => x.g === g && readable(x, reached)));
    const pickFrom = readG.length ? readG : gs;
    // a spelling by its weight, less likely each time it was already the target in this round
    // (a spelling whose examples have all been heard in this round comes only when nothing else can)
    const fresh = x => graphs.some(y => y.g === x && !used.get('e:' + y.id));
    const g = weighted(pickFrom, x => (graphs.find(y => y.g === x).w ?? 1) / (1 + 1.5 * (used.get('g:' + x) || 0)) * (fresh(x) ? 1 : 0.02), R);
    if (!g) continue;
    // its example: the one least heard in this round, then over the rounds
    const ex = shuffle(graphs.filter(x => x.g === g), R).sort((a, b) => (used.get('e:' + a.id) || 0) - (used.get('e:' + b.id) || 0) || times(a.id) - times(b.id))[0];
    const foils = [];
    for (const f of shuffle(NASAL_FAMS.filter(x => x !== fam), R)) {
      const cands = graphs.filter(x => x.fam === f && fits('nasal', x, [ex, ...foils], ex));
      const readC = cands.filter(x => readable(x, reached));
      const pickC = [...new Map((readC.length ? readC : cands).map(x => [x.g, x])).values()];
      const c = weighted(pickC, x => x.w ?? 1, R);
      if (c) foils.push(c);
    }
    if (foils.length < 2) continue;
    use('g:' + g); use('e:' + ex.id);
    steps.push({ fmt: 'F1', q: 'son', prompt: 'tr', sound: ex.sound, options: shuffle([ex, ...foils], R).map(x => ({ id: x.g, label: x.label, audio: null, item: itemId(x) })), answer: g, skills: [], ...(readable(ex, reached) ? {} : { coming: true }) });
    prevTarget = g;
  }
  return steps;
}

/* ---------- La lettre cachée (owner, 6 Dec: the page « La lettre cachée » is now a list of the wheel) ----------
 * A word with one letter hidden (« l_ne »), its picture, Guillaume says the word; three letters on the doors. The
 * page's three levels are the three parts of a round (data.cacheeParts: 6 « Je découvre », the first letter, with the
 * whole word written above as a model; 7 « Je cherche », the second letter; 7 « Je lis », a letter in the middle of a
 * longer word). In each part: the words she can read first, the least met first; a word once a round. The wrong
 * letters were chosen by the build (training_build.py): each makes a word that does not exist. */
export function buildCachee(data, list, { seed = 1, seen = {}, reached = Infinity } = {}) {
  const R = rng(seed), met = it => seen[itemId(it)] || 0, used = new Set(), steps = [];
  const parts = data.cacheeParts || [{ level: 1, n: 6, model: true }, { level: 2, n: 7 }, { level: 3, n: 7 }];
  for (const part of parts) {
    const pool = shuffle(list.items.filter(it => it.level === part.level), R)
      .sort((a, b) => (readable(b, reached) - readable(a, reached)) || met(a) - met(b));
    for (let n = 0; n < part.n; n++) {
      // never the same hidden letter twice in a row, a letter at most twice a round (when the part can help it)
      const prev = steps.at(-1)?.answer, free = pool.filter(x => !used.has(x.t));
      const times = g => steps.filter(st => st.answer === g).length;
      const read = x => readable(x, reached), fresh = x => x.g !== prev, rare = x => times(x.g) < 2;
      const it = free.find(x => read(x) && fresh(x) && rare(x)) || free.find(x => read(x) && fresh(x))
        || free.find(x => fresh(x) && rare(x)) || free.find(fresh) || free[0];
      if (!it) break;
      used.add(it.t);
      const options = shuffle([it.g, ...it.foils], R).map(l => ({ id: l, label: l, audio: null, item: itemId(it) }));
      steps.push({ fmt: 'F1', q: 'cachee', prompt: 'tr', level: part.level, gap: it.gap, at: it.at,
        ...(part.model ? { model: it.t } : {}), ...(it.pic ? { pic: it.pic } : {}), sound: it.sound, reveal: [it.a],
        options, answer: it.g, skills: [], ...(readable(it, reached) ? {} : { coming: true }) });
    }
  }
  return steps;
}

/* ---------- a session ---------- */
/** Every clip key of one item's preferred chain (its voice guard: an item whose clips are not all there yet is left
 * out, unless its `sound0` chain is). `all`: the keys of both chains (what the list may say). */
export function itemKeys(it, { all = false } = {}) {
  const keys = new Set();
  const skip = ['id', 'g', 'label', 't', 'word', 'fam', 'pic', ...(all ? [] : ['sound0'])];
  const walk = v => { if (typeof v === 'string') { if (/^([PR][A-Z0-9]*|W|w|n|u|SY):/.test(v)) keys.add(v); } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => { if (!skip.includes(k)) walk(x); }); };
  walk(it);
  return keys;
}
/** The item as it can be played now (round 3): its preferred chain when every clip is recorded, else its `sound0`
 * chain (recorded today) in place of `sound`, else null. `voiced` alone (adults' test mode) only chooses the chain. */
export function voicedChain(it, voiced) {
  if (!voiced) return it;
  if ([...itemKeys(it)].every(voiced)) return it;
  if (it.sound0 && [...itemKeys({ ...it, sound: it.sound0, sound0: undefined })].every(voiced)) return { ...it, sound: it.sound0 };
  return null;
}
/** The items of a list that can be played (`usable`: the voice guard, null in the adults' test mode; `voiced`: which
 * chain to play). */
function voicedItems(items, usable, voiced) {
  return items.map(it => voicedChain(it, usable || voiced) || (usable ? null : it)).filter(Boolean);
}
/** The questions of one session: first the items she can read at `reached` (the mission she has reached; Infinity in
 * the adults' test mode), the least met first (`seen`: item -> times); when they are too few the round is topped up with
 * « listen and find » questions on the items that come next on her path (h, k, z, never taught, come last). As many
 * different letters as possible (a letter twice only when the list has fewer than twenty, three times for the seven
 * vowels), never the same target twice in a row, never pipi or caca first; every word question is « Trouve le mot… X »
 * (round 2). The nasal vowels have their own round (buildNasal). `usable(key)`: an item whose clips are missing is
 * left out. */
export function buildTraining(data, listId, { seed = 1, seen = {}, reached = Infinity, usable = null, voiced = null } = {}) {
  const list0 = listOf(data, listId);
  if (!list0) return null;
  const list = { ...list0, items: voicedItems(list0.items, usable, voiced) };
  if (!list.items.length) return null;
  if (list0.kind === 'nasal') return session(data, list, buildNasal(data, list, { seed, seen, reached }), seed);
  if (list0.kind === 'cachee') return session(data, list, buildCachee(data, list, { seed, seen, reached }), seed);
  const R = rng(seed), n = Math.min(data.session || 12, list.items.length);
  const times = it => seen[itemId(it)] || 0;
  // readable items first (least met first), then the coming ones in the order of the path (nearest first)
  const ranked = shuffle(list.items, R).sort((a, b) => {
    const ra = readable(a, reached), rb = readable(b, reached);
    if (ra !== rb) return rb - ra;
    // A child may replay a level for weeks at the same mission. Rotate the
    // listening top-ups too, using reading order to break ties within each cycle.
    if (!ra && list.kind === 'word') return times(a) - times(b) || (a.day ?? 0) - (b.day ?? 0);
    return ra ? times(a) - times(b) : (a.day ?? 0) - (b.day ?? 0) || times(a) - times(b);
  });
  // a letter at most twice (a few readable consonants still fill a round); twenty questions on three readable nasal
  // spellings may take one up to four times, so half the round stays something she can read
  const groups = new Set(list.items.map(x => x.g ?? itemId(x))).size;
  const readGroups = new Set(list.items.filter(x => readable(x, reached)).map(x => x.g ?? itemId(x))).size;
  const most = Math.max(2, Math.ceil(n / groups), Math.min(4, Math.ceil(n / 2 / Math.max(1, readGroups))));
  // round 2: as many different letters as possible first (one each, then a second one each…), in the ranked order
  const per = new Map(), chosen = [], taken = new Set();
  for (let pass = 1; pass <= most && chosen.length < n; pass++) {
    for (const it of ranked) {
      if (chosen.length >= n) break;
      const g = it.g ?? itemId(it);
      if (taken.has(it) || (per.get(g) || 0) >= pass) continue;
      // readable items fill their passes before a « listen and find » top-up is taken
      if (!readable(it, reached) && ranked.some(x => !taken.has(x) && readable(x, reached) && (per.get(x.g ?? itemId(x)) || 0) < most) && pass < most) continue;
      per.set(g, (per.get(g) || 0) + 1); chosen.push(it); taken.add(it);
    }
  }
  // never the same letter on two questions in a row (round 2: spread by letter, no more random retries); readable items
  // first, the « listen and find » top-ups at the end
  const notFirst = new Set(data.notFirst || []);
  const key = x => x.g ?? itemId(x);
  const block = (items, avoid) => {
    const byKey = new Map();
    for (const it of shuffle(items, R)) { const k = key(it); if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(it); }
    const counts = Object.fromEntries([...byKey].map(([k, v]) => [k, v.length]));
    let keys = spread(counts, R);
    // the block's first letter is not the one that ends the block before it
    if (avoid != null && keys[0] === avoid) { const j = keys.findIndex((k, i) => i > 0 && k !== avoid && keys[i - 1] !== k && (i + 1 >= keys.length || keys[i + 1] !== avoid)); if (j > 0) [keys[0], keys[j]] = [keys[j], keys[0]]; }
    return keys.map(k => byKey.get(k).shift());
  };
  const mine = block(chosen.filter(x => readable(x, reached)));
  const order = [...mine, ...block(chosen.filter(x => !readable(x, reached)), mine.length ? key(mine.at(-1)) : null)];
  // a block of one letter (the two « è » she cannot read yet at M30): each repeat moves back to the latest place where
  // it has other letters on both sides
  for (let i = 1; i < order.length; i++) {
    if (key(order[i]) !== key(order[i - 1])) continue;
    const [x] = order.splice(i, 1), k = key(x);
    let j = order.length;
    while (j > 0 && (key(order[j - 1]) === k || (j < order.length && key(order[j]) === k))) j--;
    order.splice(j > 0 ? j : i, 0, x);
  }
  if (notFirst.has(order[0]?.t)) { const j = order.findIndex(x => !notFirst.has(x.t)); if (j > 0) [order[0], order[j]] = [order[j], order[0]]; }
  const steps = [];
  for (const it of order) {
    const st = list.kind === 'word' ? wordStep(data, list, it, R, reached, usable) : letterStep(list, it, R, reached);
    if (st) steps.push(readable(it, reached) ? st : { ...st, coming: true });
  }
  return session(data, list, steps, seed);
}
/** A built round: its steps numbered, the first of each kind of question said with its instruction. */
function session(data, list, steps, seed) {
  if (!steps.length) return null;
  const met = new Set();
  return {
    day: 0, seed, kind: 'TRAINING', list: list.id, title: list.title, opening: data.opening,
    steps: steps.map((s, i) => { const intro = !met.has(s.prompt); met.add(s.prompt); return { ...s, intro, stop: TRAINING_STOPS[0], id: `T${list.id}-${i}`, scored: true }; })
  };
}
/** Every clip a list may say (its items, the words of its doors, its lines). */
export function trainingKeys(data, listId) {
  const list = listOf(data, listId), keys = new Set([data.opening, data.mot]);
  for (const it of list?.items || []) for (const k of itemKeys(it, { all: true })) keys.add(k);
  if (list?.kind !== 'word') keys.delete(data.mot);
  return keys;
}
/** Is a list fully voiced (its opening line, « Trouve le mot… », and enough items)? Information for the tests only:
 * owner, 6 Dec, a list is never locked (a round leaves out an item whose clips are missing and skips a missing line). */
export function trainingVoiced(data, listId, usable) {
  const list = listOf(data, listId);
  if (!list) return false;
  const shared = [data.opening, ...(list.kind === 'word' ? [data.mot] : [])];
  if (!shared.every(usable)) return false;
  const ok = list.items.filter(it => voicedChain(it, usable)).length;
  return ok >= Math.min(list.items.length, Math.max(data.session || 12, 12));
}
/** The parents' tracker line of a list (« La roue des trésors · Lettres · Voyelles »): never a mission's or a revision's.
 * Its id keeps the first name (« entrainement:<list> »), so the counts kept before the new name stay on the same line. */
export function trainingTrack(data, session) {
  if (session?.unit) return { id: 'revision-unite-' + session.unit, info: { label: session.title, category: 'path' } };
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
 * short title. Owner, 6 Dec: nothing is ever locked. Every list is open from the very first lesson: no padlock, no
 * « Bientôt » badge; a round draws first what she can read at `reached` (the missions done; Infinity in the adults'
 * test mode) and plays the rest as « listen and find ». A star « Pour toi aujourd'hui » marks the list that goes with
 * her last missions. */
export function renderTrainingScreen(box, data, { onPick, reached = Infinity } = {}) {
  box.replaceChildren();
  const today = listForToday(data, reached);
  for (const g of data.groups) {
    const sec = document.createElement('section'); sec.className = 'tr-block'; sec.dataset.group = g.id;
    const h = document.createElement('h2'); h.className = 'p-section tr-group'; h.textContent = g.title;
    const grid = document.createElement('div'); grid.className = 'tr-lists'; grid.dataset.group = g.id; grid.dataset.n = g.lists.length;
    sec.append(h, grid); box.append(sec);
    for (const id of g.lists) {
      const l = listOf(data, id), star = today === id;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tr-card' + (star ? ' today' : ''); b.dataset.list = id; b.dataset.tone = l.tone || 'rose';
      b.innerHTML = `<span class="tr-ico">${listIcon(l)}</span><span class="tr-copy"><b>${esc(l.title)}</b><small class="tr-detail">${esc(l.detail)}</small></span>`
        + (star ? `<span class="tr-star">${STAR}<em>Pour toi aujourd’hui</em></span>` : '');
      if (l.note) b.title = l.note;
      b.setAttribute('aria-label', `${g.title} : ${l.title}${star ? ', pour toi aujourd’hui' : ''}`);
      b.addEventListener('click', () => onPick(id, b));
      grid.append(b);
    }
  }
}

/* ---------- the online adventure (owner, 5 Dec): js/prototype/model.js AdventureSession, checkpointFor, gagFor ---------- */
/** Twenty questions, one world and three refuges (the online game's phonics modes). */
export const ROUND = 20, PER_WORLD = ROUND, REFUGE = 5;
/** Where a mistake takes her back: the latest refuge or the start. */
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
    /** The current world and collected crystals. */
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
  if (crystal % 10 === 6 && habitat) return { meadow: 'butterfly', forest: 'crown', jungle: 'crown', beach: 'splash', ice: 'bubble', clouds: 'bubble', moon: 'moonhop', prehistoric: 'boing', desert: 'butterfly', fairy: 'bubble', peluches: 'boing', candy: 'boing', reef: 'bubble', noel: 'hat' }[habitat] || null;
  return [null, 'prout', null, 'rainbow', null, null, 'boing', null, 'hat', null][(crystal - 1 + 10) % 10] || null;
}
/** The painted world chosen in the picker (shared with the online game: licorne.world-choice.v1) and the worlds
 * completed (licorne.adventure.v1, which gives the next starting world when none was chosen), like the online game. */
export const WORLD_CHOICE_KEY = 'licorne.world-choice.v1', JOURNEY_KEY = 'licorne.adventure.v1';
export function createWorldMemory(storage, { worlds = 14, suffix = '' } = {}) {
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
