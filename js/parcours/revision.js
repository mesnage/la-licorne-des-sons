/* Two revision exercises per mission (owner's request, 2 Dec): a mission done is a yellow stone; once its two
 * revisions are done it turns green, and a chest (plush + costume) opens only when its five missions are green.
 *
 * 15-20 questions per revision (owner, 2 Dec), in three small groups: the HUD shows three crystal groups and the
 * mission's walk with Paillette's cheer (the halt between stops) comes twice, so the child gets two breaks.
 * R1 « sons et lettres »: the mission's letter first, then letters heard and found on the doors, the listening games
 * (first sound, rhymes, pairs, words in a sentence, syllable claps, blending by ear: worlds 1-2 and contrast missions,
 * as in the missions), dictations with the stones from the dictation's day and, in worlds 3-7, a few words with the
 * mission's sound read by picture.
 * R2 « lecture »: words read (picture or voices) with the mission's sound first, invented words, « vrai mot ? »,
 * sentences, et / est, the words of the day; before reading (missions 1-3) a guided blend, blending by ear, claps and
 * the listening games.
 * Every item is different within a revision (`itemKey`); the mission's own material weighs most, then the three
 * missions before it, then the ten before, with at least one older item in the long lists (spaced review). Formats
 * alternate (never four alike in a row, two at most when another can come between); in each group the doors come first,
 * then the panel (the answers change place at most once per group).
 * Early missions have few letters and words: the listening games then also ask about the other pictures already heard
 * (« lapin commence par a ? », claps of « bateau »), using each word's confirmed pronunciation (`ph` in the content),
 * never an identical repeat.
 * Only what is taught up to and including the mission (its bank, its letters, its formats: FORMAT_FROM). Audio: only
 * clips some mission up to this one already plays (`revisionAudio`: relaxed on 2 Dec from « clips of this mission »,
 * so earlier listening games and blends can come back); no new recording, never device speech.
 * Pure and deterministic for (mission, revision, seed), like the missions (tools/parcours/revision.test.mjs). */
import { rng, shuffle } from './rng.js';
import { bank, cardsUpTo, f1, f4, f5, f6, f8, f8p, f9, fwChoice, oralSteps, vocabRecall, intros, byPieces, SCORED, allowed, endsFoil, weakFoil, fmtKey, orderStep, ORDER_FROM, storyStep } from './session.js';
import { region } from './layout.js';
import { keysIn, sharedKeys, isOptional } from './voicecheck.js';

export const REVISIONS = 2;
/** Scored items a revision aims at, and its bounds (owner, 2 Dec: 15-20 questions). */
export const REV_ITEMS = 18, REV_MIN = 15, REV_MAX = 20;
/** Review E1 (C16): the revisions of missions 1-5 aim at 15 questions (the lower bound), not 18; later ones at 16 (R1)
 * and 15 (R2, which retells a story): the two read-aloud moments and the story keep a mission and its two revisions
 * near 16 minutes (science report: « ne pas allonger »). */
const revItems = (day, rev = 1) => (day <= 5 ? REV_MIN : rev === 2 ? REV_MIN : REV_ITEMS - 2);
/** The three groups (HUD stops) of each revision: two breaks inside it. */
export const REV_STOPS = { 1: ['warm', 'new', 'build'], 2: ['read', 'mystery', 'story'] };
const RUN = 3, PANEL_PER_GROUP = 3, GROUPS = 3;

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

/* ---------- what may be said ---------- */
const audioCache = new WeakMap();
/** Every clip a mission up to `day` already plays (its content, the shared prompts, the letter sounds taught): the
 * union of `missionNeeds(d)` for d ≤ day. A revision says nothing else. */
export function revisionAudio(content, day) {
  let byDay = audioCache.get(content);
  if (!byDay) audioCache.set(content, byDay = new Map());
  if (byDay.has(day)) return byDay.get(day);
  const keys = new Set(sharedKeys(content));
  for (const x of content.missions.slice(0, day)) keysIn(x, keys);
  for (const g of Object.values(content.graphemes || {})) if (g.s && g.day <= day) keysIn([g.s, g.syl, g.sylAlt], keys);
  for (const k of [...keys]) if (isOptional(content, k)) keys.delete(k);
  byDay.set(day, keys);
  return keys;
}

/** What makes two items the same question: a letter, a word read, a word dictated, a sentence, a listening item. */
export function itemKey(s) {
  // an accent note (« dîné », « l'autruche »): one per word explained (a revision may need two)
  if (s.fmt === 'MODEL' && s.note) return 'N:' + (s.model?.a || s.model?.show);
  if (s.fmt === 'F1' && s.q === 'mot') return 'W:' + s.answer;
  if (s.fmt === 'F1') return s.fw ? 'fw:' + s.sound : 'L:' + s.answer;
  if (s.fmt === 'F2') return s.kind + ':' + [s.ref?.a, s.item?.a, ...(s.pair || [])].filter(Boolean).join('/');
  if (s.fmt === 'F6') return (s.order ? 'O:' : 'D:') + lower(s.word?.t);
  if (s.fmt === 'STORY') return 'Q:' + s.q?.a;
  if (s.word) return 'W:' + lower(s.word.t);
  if (s.sentence) return 'S:' + s.sentence.t;
  if (s.vocab) return 'V:' + s.vocab.w;
  return s.fmt + ':' + JSON.stringify(s.options || null);
}

/* ---------- confirmed pronunciations (listening games on the pictures already heard) ---------- */
const VOWELS = new Set(['a', 'i', 'o', 'y', 'u', 'e', 'E', '@', '2', 'O~', 'A~', 'E~']);
// sounds a five-year-old may confuse: never the « non » of a first-sound question about the other one
const CLOSE = [['a', 'A~'], ['o', 'O~'], ['o', 'u'], ['y', 'u'], ['y', 'i'], ['e', 'E'], ['e', '@'], ['E', '@'], ['2', '@'], ['e', '2'], ['E', '2'],
  ['E~', 'A~'], ['O~', 'A~'], ['f', 'v'], ['s', 'z'], ['s', 'S'], ['S', 'Z'], ['Z', 'z'], ['m', 'n'], ['p', 'b'], ['t', 'd'], ['k', 'g'], ['l', 'R']];
const close = (a, b) => a === b || CLOSE.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
const lexCache = new WeakMap();
function lexicon(content) {
  if (lexCache.has(content)) return lexCache.get(content);
  const lex = new Map(), claps = new Map();
  const walk = v => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') {
      if (typeof v.t === 'string' && typeof v.ph === 'string' && v.ph && !lex.has(lower(v.t))) lex.set(lower(v.t), v.ph.split(' ').filter(Boolean));
      Object.values(v).forEach(walk);
    }
  };
  walk(content.missions);
  for (const m of content.missions) for (const g of [m.oral, m.oral2]) if (g?.kind === 'syllabes') g.items.forEach(it => claps.set(it.a, it.n));
  const out = { lex, claps };
  lexCache.set(content, out);
  return out;
}
const bare = t => lower(t).replace(/-/g, '');
/** Pictures heard up to the mission (listening games, blends and their foils, words with a picture), first day. */
function heardWords(content, day) {
  const out = new Map();
  for (const x of content.missions.slice(0, day)) {
    const add = it => { if (it?.a && it.pic && it.t && !isName(it) && !out.has(it.a)) out.set(it.a, { t: it.t, a: it.a, pic: it.pic, from: x.day }); };
    for (const g of [x.oral, x.oral2, x.blend]) for (const it of g?.items || []) { add(it); (it.foils || []).forEach(add); }
    (x.words || []).forEach(add);
  }
  return [...out.values()];
}
const YES_NO = [{ id: 'oui', label: '👍', caption: 'oui', audio: 'PI:oui' }, { id: 'non', label: '👎', caption: 'non', audio: 'PI:non' }];
const CLAPS = [1, 2, 3, 4].map(n => ({ id: String(n), label: '👏'.repeat(n), caption: String(n), audio: 'PI:num' + n }));

/** « … commence par a ? » about the other pictures already heard: the games of missions ≤ day (a plain first sound,
 * not the stops' own sentence), « oui » when the word starts with that sound AND that letter, « non » when it starts
 * with a sound that is not close to it (and not with that letter). */
function moreFirstSounds(content, day, words) {
  const { lex } = lexicon(content), out = [];
  for (const x of content.missions.slice(0, day)) {
    for (const g of [x.oral, x.oral2]) {
      if (g?.kind !== 'premier son' || g.ask || g.like || !g.sound) continue;
      const card = Object.values(content.graphemes).find(c => c.g === g.target);
      if (!card?.ph || card.day > day) continue;
      const letter = lower(g.display || g.target), own = new Set(g.items.map(i => i.a));
      for (const w of words) {
        const p = lex.get(bare(w.t));
        if (own.has(w.a) || !p?.length) continue;
        const written = bare(w.t);
        const yes = p[0] === card.ph && written.startsWith(letter);
        const no = !close(p[0], card.ph) && !['j', 'w'].includes(p[0]) && written[0] !== letter[0];
        if (!yes && !no) continue;
        out.push({ step: { fmt: 'F2', kind: 'premier son', skills: ['PA'], prompt: 'f2_debut', sound: g.sound, target: g.display || g.target, item: { t: w.t, a: w.a, pic: w.pic }, options: YES_NO, answer: yes ? 'oui' : 'non' }, from: Math.max(x.day, w.from) });
      }
    }
  }
  return out;
}
/** Syllable claps of the pictures already heard: the count a game gave, or the vowels of the confirmed pronunciation
 * when it cannot be heard two ways (no schwa, no two vowels side by side: « lion », « avion » are left out). */
function moreClaps(content, words) {
  const { lex, claps } = lexicon(content), out = [];
  for (const w of words) {
    let n = claps.get(w.a);
    if (n == null) {
      const p = lex.get(bare(w.t));
      // nor a final consonant pair (« tigre » can be clapped « ti-gre »)
      if (!p || p.includes('@') || p.some((t, i) => VOWELS.has(t) && VOWELS.has(p[i + 1])) || (p.length >= 2 && !VOWELS.has(p.at(-1)) && !VOWELS.has(p.at(-2)) && !['j', 'w'].includes(p.at(-2)))) continue;
      n = p.filter(t => VOWELS.has(t)).length;
    }
    if (n < 1 || n > 4) continue;
    out.push({ step: { fmt: 'F2', kind: 'syllabes', skills: ['PA'], prompt: 'f2_syll', item: { t: w.t, a: w.a, pic: w.pic, n }, options: CLAPS, answer: String(n) }, from: w.from });
  }
  return out;
}

/** The listening games of the missions up to `day` (worlds 1-2), or only its own (a contrast mission of worlds 3-7). */
function listeningGames(content, day, b, R) {
  const m = mission(content, day), out = [];
  const days = day <= 30 ? content.missions.slice(0, day) : [m];
  for (const x of days) {
    for (const g of [x.oral, x.oral2, x.blend]) {
      if (!g) continue;
      for (const s of oralSteps(g, b, R)) {
        if (s.fmt !== 'F2') continue;
        const step = { ...s }; delete step.block;
        out.push({ step, from: x.day });
      }
    }
  }
  if (day <= 30) {
    const words = heardWords(content, day);
    out.push(...moreFirstSounds(content, day, words), ...moreClaps(content, words));
  }
  return out;
}

/* ---------- choosing: families, recency, spaced review ---------- */
const tierOf = (from, day) => (from >= day ? 8 : from >= day - 3 ? 4 : from >= day - 10 ? 2 : 1);
/** Review E1 (C17): the reading revision is spaced inside its content: after the mission itself, mostly what was
 * met three to ten missions before (not yesterday's). */
const spacedTier = (from, day) => (from >= day ? 8 : from >= day - 2 ? 2.5 : from >= day - 10 ? 6 : 1.5);
/** The mission's own items first, then recent ones (with some mixing by the seed); one item older than ten missions
 * comes third in a long list (spaced review). */
function ranked(list, day, R, bonus = () => 1, tier = tierOf) {
  const out = list.map(c => ({ c, s: tier(c.from, day) * bonus(c) * (0.55 + 0.9 * R()) })).sort((a, b) => b.s - a.s).map(x => x.c);
  const old = out.findIndex(c => c.from < day - 10);
  if (old > 2) out.splice(2, 0, ...out.splice(old, 1));
  return out;
}
/** Yes / no lists alternate their answers (never only « non »), and keep at most one more of one answer. */
function alternate(list) {
  const yes = list.filter(c => c.step.answer === 'oui'), no = list.filter(c => c.step.answer !== 'oui');
  const n = Math.min(yes.length, no.length) + 1, out = [];
  for (let i = 0; i < n; i++) { if (no[i]) out.push(no[i]); if (yes[i]) out.push(yes[i]); }
  return out;
}
/**
 * Families of candidates -> the items of the revision. Each family has a share (how often it comes back) and a cap;
 * families with no share are used only when the others cannot reach REV_MIN. Never the same item twice.
 */
function choose(families, pinned, target, R, keepCaps = ['F6:order', 'VOCABR', 'STORY']) {
  const used = new Set(), picked = [];
  let panel = 0;
  const scored = () => picked.reduce((n, c) => n + (SCORED.has(c.step.fmt) ? 1 : 0), 0);
  const take = c => { used.add(c.key); picked.push(c); if (c.side === 'bottom' && SCORED.has(c.step.fmt)) panel++; };
  pinned.forEach(take);
  const fams = shuffle(families.filter(f => f.list.length), R).map(f => ({ ...f, list: [...f.list], n: 0 }));
  const round = (pool, limit, share) => {
    while (scored() < limit) {
      let best = null, bv = Infinity;
      for (const f of pool) {
        while (f.list.length && used.has(f.list[0].key)) f.list.shift();
        if (!f.list.length || f.n >= f.cap || (f.side === 'bottom' && panel >= PANEL_PER_GROUP * GROUPS)) continue;
        const v = (f.n + 1) / share(f);
        if (v < bv) { bv = v; best = f; }
      }
      if (!best) return;
      take(best.list.shift()); best.n++;
    }
  };
  round(fams.filter(f => f.share > 0), target, f => f.share);
  if (scored() < REV_MIN) round(fams.filter(f => !f.share), REV_MIN + 1, () => 1);
  // review E1: a family's cap (four claps…) gives way only when nothing else can reach the minimum (mission 1)
  if (scored() < REV_MIN) { fams.forEach(f => { if (!keepCaps.includes(f.fam)) f.cap = 99; }); round(fams.filter(f => f.share > 0), REV_MIN, f => f.share); }
  return picked;
}
/** A candidate: its step, family (format), place of its answers, mission of origin. */
const cand = (step, from, extra = {}) => (step ? { step, from, key: itemKey(step), fam: fmtKey(step), side: region(step), ...extra } : null);
/** Candidates grouped by family (fmtKey), with a share and a cap for each. */
function families(cands, day, R, shares, { caps = {}, bonus, tier } = {}) {
  const by = new Map();
  for (const c of cands) if (c) (by.get(c.fam) || by.set(c.fam, []).get(c.fam)).push(c);
  return [...by.entries()].map(([fam, list]) => {
    let l = ranked(list, day, R, bonus, tier);
    // a yes / no game: answers alternate, at most one more « non » than « oui »
    if (l[0]?.step.options?.[0]?.id === 'oui') l = alternate(l);
    return { fam, list: l, share: shares[fam] ?? shares[fam.split(':')[0]] ?? 0, cap: caps[fam] ?? 99, side: l[0]?.side };
  });
}

/* ---------- arranging: three groups, doors then panel, formats alternating ---------- */
/** Items in order: never four alike in a row (two at most when another format can come between), « mot
 * de licorne ! » never right before « vrai mot ? », never a third yes / no thumb in a row with the same answer
 * (two only when another order cannot avoid it). `st` carries the last format across groups. */
function chain(units, st) {
  const left = [...units], out = [];
  while (left.length) {
    let best = null, bk = null;
    const count = f => left.filter(u => u.fam === f).length;
    for (const u of left) {
      const same = u.fam === st.fam;
      if (same && st.run + u.len > RUN) continue;
      if (st.fmt === 'F7' && u.steps[0].fmt === 'F9') continue;
      const yn = u.ans === 'oui' || u.ans === 'non';
      if (yn && st.yn.length >= 2 && st.yn.every(a => a === u.ans)) continue;
      const k = [u.pin ? 0 : 1, same ? 1 : 0, yn && st.yn.at(-1) === u.ans ? 1 : 0, -count(u.fam), same && u.ans === st.ans ? 1 : 0];
      if (!bk || lessThan(k, bk)) { bk = k; best = u; }
    }
    if (!best) return null;
    left.splice(left.indexOf(best), 1);
    out.push(best);
    const last = best.steps[best.steps.length - 1];
    const yn = best.ans === 'oui' || best.ans === 'non';
    st = { fam: best.fam, run: best.fam === st.fam ? st.run + best.len : best.len, fmt: last.fmt, ans: best.ans, yn: yn ? [...st.yn, best.ans].slice(-2) : [] };
  }
  return { out, st };
}
/** Deal the units into the groups: each group gets its share of every format and at most three panel questions. */
function deal(units, sizes, R) {
  const groups = sizes.map(() => []);
  const fill = g => groups[g].reduce((n, u) => n + u.n, 0);
  const by = new Map();
  for (const u of units) { if (u.pin) groups[0].push(u); else (by.get(u.fam) || by.set(u.fam, []).get(u.fam)).push(u); }
  const fams = [...by.entries()].sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1));
  for (const [, list] of fams) {
    for (const u of list) {
      let best = 0, bk = null;
      for (let g = 0; g < groups.length; g++) {
        const room = sizes[g] - fill(g);
        const k = [room >= u.n ? 0 : 1, u.side === 'bottom' && groups[g].filter(x => x.side === 'bottom').length >= PANEL_PER_GROUP ? 1 : 0,
          groups[g].filter(x => x.fam === u.fam).length, -room, R()];
        if (!bk || lessThan(k, bk)) { bk = k; best = g; }
      }
      groups[best].push(u);
    }
  }
  return groups;
}
function lessThan(a, b) { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i]; return false; }
function sizesOf(n) { const base = Math.floor(n / GROUPS), extra = n % GROUPS; return Array.from({ length: GROUPS }, (_, i) => base + (i < extra ? 1 : 0)); }
/** Units -> [{step, group}]: three groups, each opening with doors then the panel (or, after a panel item pinned first
 * such as the guided blend, the panel then the doors). Retried with other deals; a unit that cannot fit is left out
 * (never below REV_MIN when the material allows it). */
function arrange(units, R) {
  let list = [...units];
  for (let drop = 0; drop < 8; drop++) {
    const n = list.reduce((k, u) => k + u.n, 0), sizes = sizesOf(n);
    for (let attempt = 0; attempt < 24; attempt++) {
      const groups = deal(list, sizes, R);
      let st = { fam: null, run: 0, fmt: null, ans: null, yn: [] };
      const out = [];
      let ok = true;
      groups.forEach((g, gi) => {
        if (!ok) return;
        const pins = g.filter(u => u.pin), doors = g.filter(u => !u.pin && u.side !== 'bottom'), panel = g.filter(u => !u.pin && u.side === 'bottom');
        const parts = pins.some(u => u.side === 'bottom') ? [pins, panel, doors] : [pins, doors, panel];
        for (const part of parts) {
          const r = chain(shuffle(part, R).sort((a, b) => a.order - b.order), st);
          if (!r) { ok = false; return; }
          st = r.st;
          r.out.forEach(u => u.steps.forEach(step => out.push({ step, group: gi })));
        }
      });
      if (ok) return out;
    }
    // too many items of one format for the groups: the last one chosen of the biggest family is left out
    const fam = [...list.filter(u => !u.pin).reduce((m, u) => m.set(u.fam, (m.get(u.fam) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1])[0]?.[0];
    const at = list.map(u => u.fam === fam && !u.pin).lastIndexOf(true);
    if (at < 0) break;
    list.splice(at, 1);
  }
  return list.flatMap(u => u.steps.map(step => ({ step, group: 0 })));
}
/** Chosen candidates -> units (two « vrai mot ? » stay together as one block, as in the missions). */
function unitsOf(picked) {
  const units = picked.map((c, order) => ({ steps: [c.step], fam: c.fam, side: c.side, pin: !!c.pin, order, len: 1, n: SCORED.has(c.step.fmt) ? 1 : 0, ans: c.step.answer }));
  const f9 = units.filter(u => u.steps[0].fmt === 'F9');
  if (f9.length >= 2) {
    const [a, ...rest] = f9;
    rest.forEach(u => { a.steps.push(...u.steps); a.len++; a.n++; units.splice(units.indexOf(u), 1); });
    a.ans = null;
  }
  return units;
}

/* ---------- shared: read aloud, sentences in order, the words of the day ---------- */
/** Review E1 (C18): two moments a revision where she reads aloud, then hears the model to check (not scored): a
 * sentence already read (from mission 8, READ), or before that a word blended stone by stone (F3). */
function readAloud(content, day, R, audio, taken = new Set()) {
  const ok = st => [...keysIn(st)].every(k => audio.has(k) || isOptional(content, k));
  const out = [];
  if (allowed('READ', day)) {
    // the last ten missions' sentences first, then any earlier one
    const recent = content.missions.slice(Math.max(0, day - 10), day), older = content.missions.slice(0, Math.max(0, day - 10));
    const pool = [recent, older].flatMap(ms => shuffle(ms.filter(x => x.day >= FORMAT_FROM_READ).flatMap(x => (x.story || []).map(t => ({ t, from: x.day }))), R)).filter(x => !taken.has('S:' + x.t.t));
    out.push(...uniqueByText(pool).map(x => cand({ fmt: 'READ', prompt: 'ui_read', sentence: x.t, skills: [] }, x.from)).filter(c => ok(c.step)).slice(0, 2));
  }
  // before sentences (or when too few): a word of the last missions, blended stone by stone, then heard
  const words = shuffle(content.missions.slice(Math.max(0, day - 5), day).flatMap(x => (x.words || []).map(w => ({ w, from: x.day }))), R)
    .filter(x => (x.w.tiles || []).length >= 2 && !fwWord(x.w) && !isName(x.w) && !taken.has('W:' + lower(x.w.t)));
  out.push(...uniqueByText(words.map(x => ({ t: x.w, from: x.from }))).map(x => cand({ fmt: 'F3', prompt: 'f3', word: x.t, skills: [] }, x.from)).filter(c => ok(c.step)));
  return out.slice(0, 2);
}
const FORMAT_FROM_READ = 8;
const uniqueByText = list => { const seen = new Set(); return list.filter(x => { const k = x.t.t; if (seen.has(k)) return false; seen.add(k); return true; }); };
/** Review E1 (B12, C16): one sentence put in order (from mission 13): sentences met up to the mission, 3-6 words. */
function orders(content, day, R, earlier = false) {
  if (day < ORDER_FROM) return [];
  // R2 orders a sentence of an earlier mission (R1 has the mission's own): never the same sentence in both
  return content.missions.slice(0, earlier ? day - 1 : day).filter(x => x.day >= ORDER_FROM).flatMap(x => (x.story || []).map(t => cand(orderStep(t, R), x.day))).filter(Boolean);
}

/* ---------- R1: sounds and letters ---------- */
function soundsAndLetters(content, day, R, audio) {
  const m = mission(content, day), b = bank(content, day), focus = focusCards(content, day);
  const ok = c => c && [...keysIn(c.step)].every(k => audio.has(k) || isOptional(content, k));
  const letters = cardsUpTo(content, day).map(c => cand(f1(content, c, day, R), focus.includes(c) ? day : c.day));
  const pinned = { ...letters.find(c => c.step.answer === focus[0].g), pin: true };
  const cands = [...letters.filter(c => c.step.answer !== focus[0].g)];
  const listen = day <= 30 || m.kind === 'CONTRAST';
  if (listen) cands.push(...listeningGames(content, day, b, R).map(x => cand(x.step, x.from)));
  // sound -> letters: dictations with the stones (from the dictation's day), the mission's own first
  // review E1 (C16): from world 3 the dictations have five stones at most, whatever their day
  if (allowed('F6', day)) {
    for (const x of content.missions.slice(0, day)) for (const y of x.build || []) if ((x.day === day && day <= 30) || (y.tiles || []).length <= 5) cands.push(cand(f6(y, R), x.day));
  }
  // worlds 3-7 (no listening game): the mission's own words read by picture (review E1, C17: the reading revision
  // shows other words by picture, never the same picture set), and from world 3 words read with voices and invented
  // words (decoding, not only letters)
  if (!listen && allowed('F4', day)) {
    const seen = new Set();
    for (const w of b.words.filter(x => x.pic && !isName(x) && x.day === day && (x.tiles || []).length >= 2)) {
      if (seen.has(lower(w.t))) continue;
      seen.add(lower(w.t));
      cands.push(cand(f4(w, b, R, ['fl']), w.day));
    }
  }
  if (day > 30) {
    const own = b.words.filter(w => !isName(w) && !fwWord(w) && (w.tiles || []).length >= 2 && !w.pic && hasFocus(w, focus) && w.day >= day - 10);
    for (const w of own) { const st = f5(w, b, R); if (st && st.options.every(o => o.id === st.answer || !weakFoil(w, { t: o.id }))) cands.push(cand(st, w.day)); }
    for (const p of b.pseudo.filter(w => w.day >= day - 6)) { const st = f5(p, b, R, 'F7'); if (st) cands.push(cand(st, p.day)); }
    // « vrai mot ? » on the mission's words and invented words: decoding without three voices to hear (shorter)
    for (const w of b.words.filter(x => x.known && x.day >= day - 6 && (x.sylTiles || x.tiles).length >= 2 && !isName(x))) cands.push(cand(f9(w, true), w.day));
    for (const w of b.pseudo.filter(x => x.day >= day - 6 && (x.sylTiles || x.tiles || []).length >= 2)) cands.push(cand(f9(w, false), w.day));
  }
  cands.push(...orders(content, day, R));
  const shares = day > 30
    ? { F1: 2, F6: 2, F4: 2.5, F5: 1, F7: 0.7, F9: 1, 'F6:order': 4, 'F2:premier son': 1, 'F2:paires': 1.5, 'F2:rime': 1, 'F2:syllabes': 0.5 }
    // review E1 (C16): worlds 1-2 tie the sounds to letters (letters, dictations); oral games come less, claps four at most
    : { F1: 3, 'F2:premier son': 1.5, 'F2:dernier son': 1, 'F2:rime': 1, 'F2:paires': 1, 'F2:phrase': 0.7, 'F2:fusion': 1, 'F2:syllabes': 0.7, F6: 3, F4: 1.5, 'F6:order': 4 };
  const caps = day > 30 ? { F1: 3, F6: 3, F4: 4, F5: 2, F7: 1, F9: 2, 'F6:order': 1 } : { F4: 4, 'F2:syllabes': 4, 'F6:order': 1 };
  // the mission's own letter weighs most, then the other letters it uses
  const about = (c, f) => (c.step.answer === f.g || c.step.target === f.g || (c.step.word && hasFocus(c.step.word, [f]))
    || (c.step.fmt === 'F6' && c.step.answer.includes(f.g)));
  const focusBonus = c => (about(c, focus[0]) ? 2 : focus.some(f => about(c, f)) ? 1.4 : 1);
  const fams = families(cands.filter(ok), day, R, shares, { bonus: focusBonus, caps });
  const f9s = fams.find(f => f.fam === 'F9');
  if (f9s) f9s.list = alternateVrai(f9s.list);
  // a revision may recall the words of the day (pictures) when nothing else is left (missions 1-2): one at most
  fams.push(...families(vocab(content, day, R).filter(ok), day, R, {}, { caps: { VOCABR: 1 } }));
  const picked = choose(fams, [pinned], revItems(day), R, ['F6:order', 'VOCABR', 'STORY', ...(day > 30 ? ['F1', 'F6'] : [])]);
  return [...picked, ...readAloud(content, day, R, audio, new Set(picked.map(c => c.key)))];
}

/** « Tu te souviens de ce mot ? »: the words of the day of this mission and the six before it. Review E1 (C15): a
 * revision can be played days later, so it never says « le mot de la dernière fois »: a neutral line, then the word
 * itself (its recording), and she touches its picture; one at most per revision. */
function vocab(content, day, R) {
  const out = [];
  for (let d = day; d >= Math.max(1, day - 6); d--) {
    const st = vocabRecall(content, d + 1, R);
    if (st) out.push(cand({ ...st, vocab: { ...st.vocab, ra: [content.prompts.rev_vocab, 300, st.vocab.wa] } }, d));
  }
  return out;
}

/* ---------- R2: reading ---------- */
function reading(content, day, R, audio) {
  const m = mission(content, day), b = bank(content, day), focus = focusCards(content, day);
  const ok = c => c && [...keysIn(c.step)].every(k => audio.has(k) || isOptional(content, k));
  const cands = [], pinned = [];
  if (day <= 30) cands.push(...listeningGames(content, day, b, R).map(x => cand(x.step, x.from)));
  cands.push(...vocab(content, day, R));
  // review E1 (C17): one story question already played (its narration and question, recorded), from three to ten
  // missions before (the mission's own in the first missions): comprehension is retrieved too
  const told = content.missions.slice(Math.max(0, day - 10), Math.max(1, day - 2)).filter(x => x.narr?.a && x.q?.a && x.options?.length);
  const retold = told.length ? told[Math.floor(R() * told.length)] : null;
  if (retold) cands.push(cand(storyStep(retold, R), retold.day));
  // before reading is taught (missions 1-3): a guided blend of the day's word opens it, then blending by ear, claps,
  // the words of the day and the listening games
  if (!allowed('F5', day)) {
    const lead = (m.words || []).find(w => (w.tiles || []).length >= 2 && !fwWord(w));
    if (lead) pinned.push({ ...cand({ fmt: 'F3', prompt: 'f3', word: lead, skills: [] }, day), pin: true });
    cands.push(...cardsUpTo(content, day).map(c => cand(f1(content, c, day, R), c.day)));
    const shares = { 'F2:fusion': 2, 'F2:syllabes': 1.5, VOCABR: 1, 'F2:premier son': 1, F1: 1, STORY: 2 };
    const picked = choose(families(cands.filter(ok), day, R, shares, { caps: { VOCABR: 1, STORY: 1, 'F2:syllabes': 4 } }), pinned, revItems(day, 2), R);
    return [...picked, ...readAloud(content, day, R, audio, new Set(picked.map(c => c.key))).slice(0, 1)];
  }
  // words read: a word heard as a voice of an earlier item is never then read (the answer would come from memory)
  const heardNow = new Set();
  const asStep = (w, strict) => {
    if (heardNow.has(lower(w.t))) return null;
    // review E1 (C17): from world 3 the mission's own pictured words belong to R1 (never the same picture set twice)
    const pic = w.pic && allowed('F4', day) && !(day > 30 && w.day === day) ? f4(w, b, R, m.kind === 'NEW' && w.gpc ? ['fl', 'new'] : ['fl']) : null;
    if (pic) return pic;
    if (strict && day <= 30 && !endsFoil(w)) return null;
    const s = f5(w, b, R);
    if (!s || !s.options.every(o => o.id === s.answer || !weakFoil(w, { t: o.id }))) return null;
    s.options.forEach(o => heardNow.add(lower(o.id)));
    return s;
  };
  const readable = w => (w.tiles || []).length >= 2 && (!fwWord(w) || (m.kind === 'FUNC' && day > 30)) && !(w.syl && !(w.voiced && day <= 8));
  const own = (m.words || []).filter(readable).map(w => ({ ...w, day }));
  const earlier = b.words.filter(w => w.day < day && readable(w) && !isName(w));
  const order = ranked([...own, ...earlier].map(w => ({ w, from: w.day })), day, R, c => (hasFocus(c.w, focus.slice(0, 1)) ? 2 : hasFocus(c.w, focus) ? 1.4 : 1)).map(c => c.w);
  const seen = new Set();
  for (const strict of [true, false]) {
    for (const w of order) {
      if (seen.size >= 30) break;
      if (seen.has(lower(w.t))) continue;
      const s = asStep(w, strict);
      if (s) { seen.add(lower(w.t)); cands.push(cand(s, w.day)); }
    }
  }
  // sentences once they are read, with a picture or three voices
  if (allowed('F8', day)) {
    for (const x of content.missions.slice(0, day)) {
      for (const s of x.story || []) {
        if (!allowed('F8', x.day)) continue;
        cands.push(cand((allowed('F8P', day) && f8p(s, b, R, day)) || f8(s, R), x.day));
      }
    }
  }
  // et / est chosen in writing (the gap sentences of the FUNC missions met so far; review E1, C17: and the revision's own
  // gap sentences, `fwRev`, so that the same two do not come back every time)
  for (const x of content.missions.slice(0, day)) if (x.kind === 'FUNC') [...(x.fw || []), ...(x.fwRev || [])].forEach(y => cands.push(cand(fwChoice(y, R), x.day)));
  cands.push(...orders(content, day, R, true));
  // invented words read with voices (« mot de licorne ») once they are met (Momo's clown word on M5, as in the mission)
  if (allowed('F7', day) || m.pprompt) {
    const pool = allowed('F7', day) ? b.pseudo : (m.pseudo || []).map(p => ({ ...p, day }));
    for (const p of pool) {
      if (heardNow.has(lower(p.t))) continue;
      const s = f5(p, b, R, 'F7');
      if (!s) continue;
      cands.push(cand(m.pprompt && p.day === day ? { ...s, prompt: m.pprompt } : s, p.day));
    }
  }
  // « vrai mot ? » once the game is met: a word every child knows, or an invented word (two at most, one block)
  if (allowed('F9', day)) {
    const reals = b.words.filter(w => w.known && (w.sylTiles || w.tiles).length >= 2 && !isName(w)).map(w => cand(f9(w, true), w.day));
    const fakes = b.pseudo.filter(w => (w.sylTiles || w.tiles || []).length >= 2).map(w => cand(f9(w, false), w.day));
    cands.push(...reals, ...fakes);
  }
  const sentences = ['SENTENCE', 'FLUENCY', 'BOOK'].includes(m.kind) ? 2 : 1;
  const shares = { F5: 3, F4: 3, F7: 1.5, F9: 1, F8: 1.5 * sentences, F8P: 1.5 * sentences, F1: m.kind === 'FUNC' ? 2 : 0.8, VOCABR: 0.7, 'F2:fusion': 1.2, 'F2:syllabes': 0.8, STORY: 4, 'F6:order': 2 };
  const caps = { F9: 2, F7: 3, VOCABR: 1, F1: 3, STORY: 1, 'F6:order': 1, 'F2:syllabes': 4 };
  // the F9 list alternates real and invented words
  const fams = families(cands.filter(ok), day, R, shares, { caps, bonus: c => (c.from >= day ? 1.2 : 1), tier: spacedTier });
  const f9s = fams.find(f => f.fam === 'F9');
  if (f9s) f9s.list = alternateVrai(f9s.list);
  const picked = choose(fams, pinned, revItems(day, 2), R);
  return [...picked, ...readAloud(content, day, R, audio, new Set(picked.map(c => c.key)))];
}
function alternateVrai(list) {
  const a = list.filter(c => c.step.answer === 'vrai'), z = list.filter(c => c.step.answer !== 'vrai'), out = [];
  for (let i = 0; i < Math.max(a.length, z.length); i++) { if (z[i]) out.push(z[i]); if (a[i]) out.push(a[i]); }
  return out;
}

/**
 * Revision `n` (1 or 2) of mission `day`: {day, seed, kind: 'REVISION', rev, steps}. 15-20 scored steps in three
 * groups (stops REV_STOPS[n]); ids `V<day>.<n>-<i>`; their instruction the first time a prompt appears; the missions'
 * scoring.
 */
export function buildRevision(content, day, n = 1, learner = {}, { seed = 1 } = {}) {
  if (!mission(content, day)) throw new Error('Mission inconnue ' + day);
  const rev = n === 2 ? 2 : 1;
  const R = rng((seed >>> 0) * 1009 + day * 17 + rev * 7919);
  const audio = revisionAudio(content, day);
  const picked = rev === 1 ? soundsAndLetters(content, day, R, audio) : reading(content, day, R, audio);
  const placed = arrange(unitsOf(picked), R);
  const listed = intros(placed.map(({ step, group }) => ({ ...byPieces(step), stop: REV_STOPS[rev][group] })));
  // Fables F1 (science review r1): in the Fables layer, the reading note of a word met only in a fable's line (« bœuf »,
  // M92) is heard again before the first item of the revision that reads that word
  for (const nm of content.missions.filter(x => x.day <= day && x.fable && x.note?.show && x.note.a)) {
    const w = nm.note.show.toLowerCase();
    if (nm.words.some(x => x.t.toLowerCase() === w)) continue;
    const at = listed.findIndex(st => [st.sentence?.t, st.word?.t, ...(st.pages || []).map(p => p.t)].some(t => t && t.toLowerCase().includes(w)));
    if (at >= 0) listed.splice(at, 0, { fmt: 'MODEL', prompt: null, card: null, model: { a: nm.note.a, show: nm.note.show }, note: true, skills: [], stop: listed[at].stop });
  }
  const steps = listed.map((s, i) => {
    const x = s.fmt === 'F2' && s.options?.[0]?.id === 'oui' ? { ...s, ynHelp: day <= 2 } : { ...s };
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
