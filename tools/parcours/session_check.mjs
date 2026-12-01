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
import { buildMission, EARLY, isRealReading, oneSound } from '../../js/parcours/session.js';

export const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const norm = t => String(t).toLowerCase().replace(/[^\p{L}\s]/gu, '').replace(/\s+/g, ' ').trim();
const READ_FMT = new Set(['F4', 'F5', 'F7', 'F8', 'F8P', 'F9']);
export const LITTLE = new Set(['a', 'à', 'le', 'la', 'les', 'il', 'elle', 'et', 'est', 'sur', 'sous', 'un', 'une', 'de', 'du', 'au']);
export const CONTRAST = { 17: ['s', 'f'], 20: ['@', 'e'], 22: ['y', 'u'], 23: ['y', 'u'], 26: ['f', 'v'] };
export const REPEAT7 = 7, SPACED_FROM = 8, SAME_SET_FROM = 4;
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
      const real = st.filter(s => s.scored && isRealReading(s)).length;
      if (d >= EARLY.realFrom && real < EARLY.real) out.push(`D${d} seed ${seed}: ${real} scored real reading items (at least ${EARLY.real})`);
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
  return [...new Set(out)];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/parcours/parcours-v3.json')));
  const bad = sessionProblems(content);
  console.log(`session rules of missions 1-30 (review p6): ${bad.length} problem(s)`);
  bad.forEach(x => console.log('  E', x));
  process.exit(bad.length ? 1 : 0);
}
