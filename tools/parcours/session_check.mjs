// Review p6: rules of missions 1-30 that only the built sessions show (build_runtime.py runs this file after writing the
// content; review.test.mjs runs the same checks). Over eight seeds and an empty learner:
//  - from mission 4, at least three scored items where she reads a real word or sentence (CSEN: intensive decoding);
//  - from mission 7, no scored reading target (word or sentence) of a mission is one of the day before (« ravi »
//    M26 -> M27, « loupé » M29 -> M30); sentences, read or counted, not again within three missions (« Nina a un
//    message. » M25 -> M27), books apart (a book reads the world again on purpose);
//  - every voice of a three-voice item (words and invented words) is one sound from the answer.
// Review p7 (reviews/p7/PLAN.md item 2-3), same seeds:
//  - from mission 4 the scored words of a mission are never the same set as the day before's or the day before that's
//    (M5 vs M4, M8 vs M6);
//  - from mission 7 « read the day before » covers everything she read or built: a word read alone, blended (F3) or
//    built (F6) is never read alone or built the next day, and never in the next day's sentences; a content word of a
//    sentence (names and little words apart) is never read alone or built the next day (mou M23 -> M24, vélo M26 -> M27,
//    fil M16 -> M17, roulé M22 -> M23). Two sentences of two days in a row may tell the same thing (le chou);
//  - from mission 8 a mission that builds (F6) builds at least one word read two to seven missions before and not read
//    that day (spaced retrieval, CSEN p. 7-8);
//  - a sentence is read once in 1-30 (F8, F8P, a gap sentence of et / est): only a book reads earlier sentences again;
//  - on a contrast day (s/f M17, e/é M20, u/ou M22-23, f/v M26) every word read with voices that has one of the two
//    sounds has a voice where only that sound changes (« le »: « lé »; « fou »: « fu »).
//   node tools/parcours/session_check.mjs        (exit 1 and the list of problems when a rule is broken)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// Review p8 (reviews/p8/PLAN.md items 2, 3, 4, 6), same seeds:
//  - week 1 (missions 4-6): no scored word (read with voices or built) is scored again the next day; « la » and « il »
//    are scored in two missions at most in 1-10. In missions 4-8 a new syllable or Momo's clown word read with voices
//    counts as one of the three reading items (four words exist with a, i, l);
//  - a word is built (F6) in two missions at most in 1-30, and only once it was read (listed, or in a sentence);
//  - a common noun of a sentence (after le, la, un, une…) is not in the next day's sentences (« vélo » M26 -> M27),
//    books apart; the cabbage of M22-M24 (THREAD) is the episode's subject and is read on purpose;
//  - from mission 20 at least five scored reading items (books apart).
import { buildMission, childSteps, EARLY, FORMAT_FROM, isRealReading, isReading, oneSound } from '../../js/parcours/session.js';

export const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const norm = t => String(t).toLowerCase().replace(/[^\p{L}\s]/gu, '').replace(/\s+/g, ' ').trim();
const READ_FMT = new Set(['F4', 'F5', 'F7', 'F8', 'F8P', 'F9']);
export const LITTLE = new Set(['a', 'à', 'le', 'la', 'les', 'il', 'elle', 'et', 'est', 'sur', 'sous', 'un', 'une', 'de', 'du', 'au']);
export const CONTRAST = { 17: ['s', 'f'], 20: ['@', 'e'], 22: ['y', 'u'], 23: ['y', 'u'], 26: ['f', 'v'] };
export const REPEAT7 = 7, SPACED_FROM = 8, SAME_SET_FROM = 4, WEEK1 = [4, 10], BUILD_MAX = 2;
export const THREAD = new Set(['chou']);
const DET = new Set(['le', 'la', 'les', 'un', 'une', 'du', 'des', 'l']);
/** common nouns of a sentence: the word after an article (« le vélo », « la rive ») */
export const sentNouns = t => { const w = toks(t).map(x => x.toLowerCase()); return w.filter((x, i) => i && DET.has(w[i - 1]) && !LITTLE.has(x)); };
const toks = t => String(t).replace(/[^\p{L}'’\s-]/gu, ' ').split(/[\s'’-]+/u).filter(Boolean);
/** content words of a sentence: no names (a capital), no little words */
export const sentWords = t => toks(t).filter(w => !/^\p{Lu}/u.test(w)).map(w => w.toLowerCase()).filter(w => !LITTLE.has(w));
const allWords = t => toks(t).map(w => w.toLowerCase());
/** What one session reads and builds (words in lower case). */
export function profile(steps, m) {
  const iso = new Set(), blend = new Set(), build = new Set(), sent = new Set(), all = new Set(), real = new Set(), lines = [];
  for (const s of steps) {
    const w = s.word ? norm(s.word.t) : null;
    if (s.fmt === 'F3' && w) { blend.add(w); all.add(w); }
    if (s.scored && w && ['F4', 'F5', 'F7', 'F9'].includes(s.fmt)) { iso.add(w); all.add(w); if (s.fmt !== 'F7' && !(s.fmt === 'F9' && s.answer !== 'vrai')) real.add(w); }
    if (s.fmt === 'F4' && !w && s.answer) { iso.add(norm(s.answer)); real.add(norm(s.answer)); all.add(norm(s.answer)); }
    if (s.fmt === 'F6' && w) build.add(w);
    const line = ['F8', 'F8P', 'READ'].includes(s.fmt) && s.sentence ? s.sentence.t : s.fw ? s.gap.replace('___', s.answer) : null;
    if (line) { lines.push(line); sentWords(line).forEach(x => sent.add(x)); allWords(line).forEach(x => all.add(x)); }
  }
  if (m.kind === 'BOOK') for (const p of m.story) { sentWords(p.t).forEach(x => sent.add(x)); allWords(p.t).forEach(x => all.add(x)); }
  return { iso, blend, build, sent, all, real, lines };
}
const same = (a, b) => a.size === b.size && [...a].every(x => b.has(x));

export function sessionProblems(content) {
  const out = [];
  const targets = new Map(), sentences = new Map();   // day -> Set
  const ph = new Map();
  for (const m of content.missions) for (const w of [...m.words, ...m.pseudo]) for (const f of [w, ...(w.foils || [])]) if (f.ph) ph.set(f.t.toLowerCase(), f);
  const prof = new Map();   // `${seed}:${day}` -> profile
  const readOnce = new Map();   // sentence -> day (not books)
  for (let d = 1; d <= 30; d++) {
    const m = content.missions[d - 1];
    targets.set(d, new Set()); sentences.set(d, new Set());
    if (m.kind !== 'BOOK') for (const g of [m.oral, m.oral2]) if (g?.kind === 'phrase') g.items.forEach(it => sentences.get(d).add(norm(it.t)));
    for (const seed of SEEDS) {
      const st = buildMission(content, d, {}, { seed }).steps;
      const P = profile(st, m); prof.set(`${seed}:${d}`, P);
      // review p11: « vrai mot ? » items in one block, no invented-word step (« un mot de licorne ! ») inside or just before it
      { const i9 = st.map((x, i) => x.fmt === 'F9' ? i : -1).filter(i => i >= 0);
        if (i9.length && i9[i9.length - 1] - i9[0] !== i9.length - 1) out.push(`D${d} seed ${seed}: the « vrai mot ? » items are not read together`);
        if (i9.length && st[i9[0] - 1]?.fmt === 'F7') out.push(`D${d} seed ${seed}: an invented-word step comes just before the « vrai mot ? » items`); }
      const Y = prof.get(`${seed}:${d - 1}`), Y2 = prof.get(`${seed}:${d - 2}`);
      if (d >= SAME_SET_FROM && P.real.size && ((Y && same(P.real, Y.real)) || (Y2 && same(P.real, Y2.real)))) out.push(`D${d} seed ${seed}: the same words read as the mission before (${[...P.real].join(', ')})`);
      if (d >= REPEAT7 && Y) {
        const yAll = new Set([...Y.iso, ...Y.blend, ...Y.build, ...Y.sent]), yAlone = new Set([...Y.iso, ...Y.blend, ...Y.build]);
        for (const w of [...P.iso, ...P.build]) if (yAll.has(w)) out.push(`D${d}: « ${w} » (read alone or built) was read or built in mission ${d - 1}`);
        for (const w of P.sent) if (yAlone.has(w) && m.kind !== 'BOOK') out.push(`D${d}: « ${w} » of a sentence was read alone or built in mission ${d - 1}`);
      }
      if (d >= SPACED_FROM && P.build.size) {
        const before = new Set(); for (let e = d - 7; e <= d - 2; e++) { const E = prof.get(`${seed}:${e}`); if (E) E.all.forEach(x => before.add(x)); }
        if (![...P.build].some(w => before.has(w) && !P.all.has(w))) out.push(`D${d} seed ${seed}: no dictation word read two to seven missions before (spaced), and not read today (${[...P.build].join(', ')})`);
      }
      if (m.kind !== 'BOOK') {
        const here = new Set();
        for (const l of P.lines) {
          const k = norm(l);
          if (here.has(k)) out.push(`D${d}: the sentence « ${l} » is read twice in the mission`);
          here.add(k);
          const e = readOnce.get(k);
          if (e != null && e !== d) out.push(`D${d}: the sentence « ${l} » was read in mission ${e}`);
          if (e == null) readOnce.set(k, d);
        }
      } else for (const p of m.story) if (!readOnce.has(norm(p.t))) readOnce.set(norm(p.t), d);
      const real = st.filter(s => s.scored && (d <= EARLY.sylUntil ? isReading(s) : isRealReading(s))).length;
      if (d >= EARLY.realFrom && real < EARLY.real) out.push(`D${d} seed ${seed}: ${real} scored real reading items (at least ${EARLY.real})`);
      const reads = st.filter(s => s.scored && isReading(s)).length;
      if (d >= EARLY.readsLateFrom && m.kind !== 'BOOK' && reads < EARLY.readsLate) out.push(`D${d} seed ${seed}: ${reads} scored reading items (at least ${EARLY.readsLate} from mission ${EARLY.readsLateFrom})`);
      if (d >= SAME_SET_FROM && d < REPEAT7 && Y) {
        const yScored = new Set([...Y.iso, ...Y.build]);
        for (const w of [...P.iso, ...P.build]) if (yScored.has(w)) out.push(`D${d}: « ${w} » was scored in mission ${d - 1} (week 1)`);
      }
      if (Y && m.kind !== 'BOOK' && content.missions[d - 2].kind !== 'BOOK') {
        const yN = new Set(Y.lines.flatMap(sentNouns));
        for (const w of P.lines.flatMap(sentNouns)) if (yN.has(w) && !THREAD.has(w)) out.push(`D${d}: « ${w} » of a sentence was in a sentence of mission ${d - 1}`);
      }
      for (const s of st) {
        if (!s.scored) continue;
        if ((READ_FMT.has(s.fmt) && s.word) || s.fmt === 'F4') targets.get(d).add(norm(s.word?.t ?? s.answer));
        if (['F8', 'F8P'].includes(s.fmt) && s.sentence) { targets.get(d).add(norm(s.sentence.t)); sentences.get(d).add(norm(s.sentence.t)); }
        if (s.fw) sentences.get(d).add(norm(s.gap.replace('___', s.answer)));
        if (s.fmt === 'F2' && s.kind === 'phrase') sentences.get(d).add(norm(s.item.t));
        if (s.fmt === 'F5' || s.fmt === 'F7') for (const o of s.options) {
          if (o.id !== s.answer && !oneSound(s.word, ph.get(o.id))) out.push(`D${d} seed ${seed}: voice « ${o.id} » is not one sound from « ${s.answer} »`);
        }
        const pair = CONTRAST[d];
        if (pair && ['F5', 'F7'].includes(s.fmt) && s.word.ph) {
          const p = s.word.ph.split(' ');
          if (p.some(x => pair.includes(x))) {
            const swaps = s.options.filter(o => o.id !== s.answer).map(o => (ph.get(o.id)?.ph || '').split(' '))
              .some(q => q.length === p.length && q.filter((x, i) => x !== p[i]).length === 1 && q.some((x, i) => x !== p[i] && pair.includes(x) && pair.includes(p[i])));
            if (!swaps) out.push(`D${d} seed ${seed}: « ${s.answer} » has no voice where only ${pair.join('/')} changes (contrast day)`);
          }
        }
      }
    }
    if (d >= EARLY.repeatFrom) for (const t of targets.get(d)) if (targets.get(d - 1).has(t)) out.push(`D${d}: « ${t} » was read the day before (mission ${d - 1})`);
    for (const t of sentences.get(d)) for (const e of [d - 1, d - 2]) if (e >= 1 && sentences.get(e).has(t)) out.push(`D${d}: the sentence « ${t} » was read or counted in mission ${e}`);
  }
  // week 1: « la » and « il » scored in two missions at most; builds: twice at most in 1-30, never before being read
  for (const seed of SEEDS) for (const w of ['la', 'il']) {
    const days = []; for (let d = WEEK1[0]; d <= WEEK1[1]; d++) { const P = prof.get(`${seed}:${d}`); if (P.iso.has(w) || P.build.has(w)) days.push(d); }
    if (days.length > 2) out.push(`« ${w} » scored in missions ${days.join(', ')} (two at most in week 1)`);
  }
  const built = new Map(), read = new Set();
  for (const m of content.missions.slice(0, 30)) {
    m.words.forEach(w => read.add(norm(w.t))); m.story.forEach(x => allWords(x.t).forEach(w => read.add(w)));
    for (const b of m.day >= FORMAT_FROM.F6 ? m.build : []) {   // no dictation before mission 5
      const w = norm(b.t);
      built.set(w, [...(built.get(w) || []), m.day]);
      if (!read.has(w)) out.push(`D${m.day}: « ${b.t} » is built but was never read`);
    }
  }
  for (const [w, days] of built) if (days.length > BUILD_MAX) out.push(`« ${w} » built in missions ${days.join(', ')} (${BUILD_MAX} at most in 1-30)`);
  out.push(...p9Problems(content, prof));
  out.push(...p10Problems(content));
  return [...new Set(out)];
}

// Review p9 (reviews/p9/PLAN.md items 1-2, 6, 9), same seeds:
//  - a piece of word (`syl`: li, ra, pa…) is never introduced by an instruction that calls it « mot » (only « petit
//    morceau (de mot) »): built, blended, read by pieces or with voices;
//  - the answers of a rhyme game of 1-30 never give « oui » twice in a row, nor more « oui » than « non »;
//  - in missions 1-10 a name (Lili…) is scored, built or read in a sentence in three missions at most.
export const PIECE_OK = /petit morceau|morceau de mot/;
export const pieceWording = text => !/\bmots?\b/i.test(String(text).replace(/morceaux? de mots?/gi, ''));
export const NAME_WINDOW = [1, 10], NAME_MAX = 3;
function p9Problems(content, prof) {
  const out = [];
  const say = name => content.captions[content.prompts[name]] ?? '';
  for (let d = 1; d <= 30; d++) for (const seed of SEEDS) {
    const st = buildMission(content, d, {}, { seed }).steps;
    for (const s of st) {
      if (s.word?.syl && s.prompt && (!pieceWording(say(s.prompt)) || !PIECE_OK.test(say(s.prompt)))) out.push(`D${d} seed ${seed}: « ${s.word.t} » is a piece of word, but ${s.fmt} says « ${say(s.prompt)} »`);
    }
    const rh = st.filter(s => s.fmt === 'F2' && s.kind === 'rime').map(s => s.answer);
    if (rh.some((a, i) => i && a === 'oui' && rh[i - 1] === 'oui')) out.push(`D${d} seed ${seed}: two « oui » in a row in the rhymes (${rh.join(', ')})`);
    if (rh.filter(a => a === 'oui').length > rh.filter(a => a === 'non').length) out.push(`D${d} seed ${seed}: more « oui » than « non » in the rhymes (${rh.join(', ')})`);
  }
  for (const seed of SEEDS) {
    const days = new Map();
    for (let d = NAME_WINDOW[0]; d <= NAME_WINDOW[1]; d++) {
      const P = prof.get(`${seed}:${d}`), m = content.missions[d - 1];
      if (!P) continue;
      const names = new Set([...P.iso, ...P.build].filter(w => m.words.concat(m.build).some(x => x.t.toLowerCase() === w && /^\p{Lu}/u.test(x.t))));
      for (const l of P.lines) for (const t of l.split(/[^\p{L}]+/u)) if (/^\p{Lu}/u.test(t)) names.add(t.toLowerCase());
      for (const n of names) days.set(n, [...(days.get(n) || []), d]);
    }
    for (const [n, ds] of days) if (ds.length > NAME_MAX) out.push(`seed ${seed}: « ${n} » scored, built or read in a sentence in missions ${ds.join(', ')} (${NAME_MAX} at most in ${NAME_WINDOW.join('-')})`);
  }
  return out;
}

// Review p10 (reviews/p10/PLAN.md items 3c, 4, 5):
//  - the scored content of a mission outside its wake-up (targets, dictations, sentences, listening games of the lesson)
//    is the same on seeds 1-3, only the order of the choices changes; « vrai mot ? » items (F9), wherever they are, are
//    the same on every seed (M30 had lama / chou / fipo on one seed, mur / sol / pifou on another);
//  - a wake-up with two pairs or more has at least one « pareil » and one « pas pareil » (M19, M25).
export const IDENTITY_SEEDS = [1, 2, 3];
const what = s => [s.fmt, s.kind || '', s.word?.t || s.sentence?.t || s.item?.t || s.gap || s.answer || ''].join(':');
export const scoredSignature = st => st.filter(s => s.stop !== 'warm' && !['HOOK', 'MODEL'].includes(s.fmt)).map(what).sort().join(' | ');
export const f9Signature = st => st.filter(s => s.fmt === 'F9').map(s => `${s.word.t}=${s.answer}`).sort().join(' | ');
function p10Problems(content) {
  const out = [];
  for (let d = 1; d <= 30; d++) {
    const sig = new Map(), f9 = new Map();
    for (const seed of SEEDS) {
      const st = buildMission(content, d, {}, { seed }).steps;
      if (IDENTITY_SEEDS.includes(seed)) sig.set(seed, scoredSignature(st));
      f9.set(seed, f9Signature(st));
      const pairs = st.filter(s => s.stop === 'warm' && s.fmt === 'F2' && s.kind === 'paires').map(s => s.answer);
      if (pairs.length >= 2 && new Set(pairs).size < 2) out.push(`D${d} seed ${seed}: the wake-up pairs are all « ${pairs[0] === 'pareil' ? 'pareil' : 'pas pareil'} » (${pairs.length})`);
    }
    if (new Set(sig.values()).size > 1) out.push(`D${d}: the scored content differs between seeds ${IDENTITY_SEEDS.join(', ')} (${[...sig.values()].join('  //  ')})`);
    if (new Set(f9.values()).size > 1) out.push(`D${d}: the « vrai mot ? » items differ between seeds (${[...new Set(f9.values())].join('  //  ')})`);
  }
  return out;
}

/* Team step I (fables 2-10), missions 1-100 in the Fables layer (`fabled`: applyStories done), same seeds:
 *  - a fable's own new decoded line (its episode's `more`) is read in its own mission (F8, F8P, READ or a reread of the text);
 *  - the mission's first sentence, read in the Paillette layer, is still read (the line is added, nothing replaced);
 *  - no mission is longer than 22 steps. `paillette`: the same content in the Paillette layer. */
export function fableReadProblems(fabled, paillette, seeds = SEEDS) {
  const out = [];
  const reads = (st, t) => (['F8', 'F8P', 'READ'].includes(st.fmt) && st.sentence?.t === t) || (st.fmt === 'REREAD' && (st.pages || []).some(p => p.t === t));
  const own = new Map();   // day -> the fable's new lines (content.fables: episodes' `more`)
  for (const f of fabled.fables || []) for (const [d, e] of Object.entries(f.episodes || {})) if (e.more?.length) own.set(Number(d), e.more.map(x => x.t));
  for (const m of fabled.missions) {
    const lines = m.fable ? own.get(m.day) || [] : [];
    if (!lines.length) continue;
    const first = paillette.missions[m.day - 1].story?.[0]?.t;
    for (const seed of seeds) {
      const steps = childSteps(buildMission(fabled, m.day, {}, { seed }).steps);   // « Avec un grand » is the grown-up's time
      if (steps.length > 22) out.push(`D${m.day} seed ${seed}: ${steps.length} steps (22 at most)`);
      for (const t of lines) if (!steps.some(st => reads(st, t))) out.push(`D${m.day} seed ${seed}: the fable's line « ${t} » is not read`);
      const before = buildMission(paillette, m.day, {}, { seed }).steps.some(st => reads(st, first));
      if (first && before && !steps.some(st => reads(st, first))) out.push(`D${m.day} seed ${seed}: the mission's sentence « ${first} » is no longer read`);
    }
  }
  return out;
}

/** Fables F1 (science review r1): in the Fables layer every new sound's mission from 31 keeps at least one scored
 * reading of a word with the day's grapheme (F5 with voices, or F4 by picture), on every seed: a fable's line is added
 * to the day's reading, it never pushes out the word that checks the day's lesson. */
export function fableGraphemeProblems(fabled, seeds = SEEDS) {
  const out = [];
  const has = (w, k) => !!w && (w.gpc || (w.tiles || []).some(t => t.k === k));
  for (const m of fabled.missions) {
    if (m.day < 31 || m.kind !== 'NEW' || !m.new || !m.fable) continue;
    for (const seed of seeds) {
      const steps = buildMission(fabled, m.day, {}, { seed }).steps;
      if (!steps.some(st => ['F4', 'F5'].includes(st.fmt) && has(st.word, m.new))) out.push(`D${m.day} seed ${seed}: no scored word with the day's grapheme (${m.new})`);
    }
  }
  return out;
}

/* Round 2 (science r2 § 1): in the Fables layer every new sound's mission from 31 keeps at least two guided blends (F3),
 * as in the Paillette layer: a fable's line takes the place of a Paillette picture sentence, never of a blend. */
export const MIN_BLENDS = 2;
export function fableBlendProblems(fabled, seeds = SEEDS) {
  const out = [];
  for (const m of fabled.missions) {
    if (m.day < 31 || m.kind !== 'NEW' || !m.fable) continue;
    for (const seed of seeds) {
      const n = buildMission(fabled, m.day, {}, { seed }).steps.filter(st => st.fmt === 'F3').length;
      if (n < MIN_BLENDS) out.push(`D${m.day} seed ${seed}: ${n} guided blend(s) (F3), at least ${MIN_BLENDS}`);
    }
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  // PARCOURS_CONTENT: another built content (build_runtime.py --dry-run)
  const content = JSON.parse(fs.readFileSync(process.env.PARCOURS_CONTENT || path.join(ROOT, 'content/parcours/parcours-v3.json')));
  // Fables: the same rules with the fables' told layer (the parents' default)
  const { applyStories } = await import('../../js/parcours/fables.js');
  const fabled = JSON.parse(JSON.stringify(content));
  applyStories(fabled, 'fables', { usable: () => true });
  const bad = [...sessionProblems(content), ...sessionProblems(fabled).map(x => 'fables: ' + x)];
  console.log(`session rules of missions 1-30 (review p6), Paillette and Fables layers: ${bad.length} problem(s)`);
  bad.forEach(x => console.log('  E', x));
  const fab = fableReadProblems(fabled, content);
  console.log(`fables (team step I): every fable's new line read in its mission, ≤ 22 steps, 1-100: ${fab.length} problem(s)`);
  fab.forEach(x => console.log('  E', x));
  const gra = fableGraphemeProblems(fabled);
  console.log(`fables (F1): every new sound's mission from 31 reads a word with its grapheme, Fables layer: ${gra.length} problem(s)`);
  gra.forEach(x => console.log('  E', x));
  const f3 = fableBlendProblems(fabled);
  console.log(`fables (R2): every new sound's mission from 31 keeps ${MIN_BLENDS} guided blends, Fables layer: ${f3.length} problem(s)`);
  f3.forEach(x => console.log('  E', x));
  process.exit(bad.length || fab.length || gra.length || f3.length ? 1 : 0);
}
