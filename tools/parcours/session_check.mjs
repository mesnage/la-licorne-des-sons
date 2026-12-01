// Review p6: rules of missions 1-30 that only the built sessions show (build_runtime.py runs this file after writing the
// content; review.test.mjs runs the same checks). Over eight seeds and an empty learner:
//  - from mission 4, at least three scored items where she reads a real word or sentence (CSEN: intensive decoding);
//  - from mission 7, no scored reading target (word or sentence) of a mission is one of the day before (« ravi »
//    M26 -> M27, « loupé » M29 -> M30); sentences, read or counted, not again within three missions (« Nina a un
//    message. » M25 -> M27), books apart (a book reads the world again on purpose);
//  - every voice of a three-voice item (words and invented words) is one sound from the answer.
//   node tools/parcours/session_check.mjs        (exit 1 and the list of problems when a rule is broken)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMission, EARLY, isRealReading, oneSound } from '../../js/parcours/session.js';

export const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const norm = t => String(t).toLowerCase().replace(/[^\p{L}\s]/gu, '').replace(/\s+/g, ' ').trim();
const READ_FMT = new Set(['F4', 'F5', 'F7', 'F8', 'F8P', 'F9']);

export function sessionProblems(content) {
  const out = [];
  const targets = new Map(), sentences = new Map();   // day -> Set
  const ph = new Map();
  for (const m of content.missions) for (const w of [...m.words, ...m.pseudo]) for (const f of [w, ...(w.foils || [])]) if (f.ph) ph.set(f.t.toLowerCase(), f);
  for (let d = 1; d <= 30; d++) {
    const m = content.missions[d - 1];
    targets.set(d, new Set()); sentences.set(d, new Set());
    if (m.kind !== 'BOOK') for (const g of [m.oral, m.oral2]) if (g?.kind === 'phrase') g.items.forEach(it => sentences.get(d).add(norm(it.t)));
    for (const seed of SEEDS) {
      const st = buildMission(content, d, {}, { seed }).steps;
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
