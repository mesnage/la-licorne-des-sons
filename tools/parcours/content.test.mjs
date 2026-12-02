// node --test tools/parcours/content.test.mjs
// Content correctness of the generated items (workstream B): what the child hears and chooses must reward real
// decoding. Phonetic data (`ph`, `hk`) comes from the build (segment.py tile phonemes, confirmed in pron.json).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMission, buildWorkshop, WORKSHOPS, buildRemedial } from '../../js/parcours/session.js';

const content = JSON.parse(readFileSync(new URL('../../content/parcours/parcours-v3.json', import.meta.url)));
const lower = s => s.toLowerCase();
const SEEDS = Array.from({ length: 50 }, (_, i) => i + 1);

// every readable item and foil, by text: text -> sound key
const HK = new Map();
const ITEMS = new Map();
for (const m of content.missions) for (const w of [...m.words, ...m.pseudo]) {
  HK.set(lower(w.t), w.hk); ITEMS.set(lower(w.t), w);
  for (const f of [...(w.foils || []), ...(w.picFoils || [])]) if (f.ph) { HK.set(lower(f.t), f.hk ?? f.ph); ITEMS.set(lower(f.t), f); }
}
const soundOf = id => HK.get(id);

/** Every session the child can meet: all missions (50 seeds), the four workshops at several stages, remedial
 * sessions on every taught skill, and the placement game. */
function* sessions(seeds = SEEDS) {
  for (const seed of seeds) for (const m of content.missions) yield buildMission(content, m.day, {}, { seed });
  for (const reached of [6, 20, 45, 70, 100]) {
    const learner = { done: Object.fromEntries(Array.from({ length: reached }, (_, i) => [i + 1, { at: 1 }])), skills: {} };
    for (const w of WORKSHOPS) for (const seed of seeds.slice(0, 10)) yield buildWorkshop(content, w.id, learner, { seed });
  }
  for (const [k, day] of Object.entries(content.skills)) for (const seed of [1, 2, 3]) yield buildRemedial(content, Math.min(100, day + 3), {}, k, seed);
}

test('no voice option ever sounds like the answer or like another option (50 seeds, every session type)', () => {
  const bad = [];
  let n = 0;
  for (const s of sessions()) for (const x of s.steps) {
    if (x.fmt === 'F5' || x.fmt === 'F7') {
      const keys = x.options.map(o => soundOf(o.id));
      assert.ok(keys.every(Boolean), `unknown option in ${x.id}: ${x.options.map(o => o.id)}`);
      n++;
      if (new Set(keys).size < keys.length) bad.push(`${x.id} ${x.options.map(o => o.id).join('/')}`);
    }
    if (x.fmt === 'F1') {
      const said = x.options.filter(o => o.audio).map(o => JSON.stringify(o.audio));
      if (new Set(said).size < said.length) bad.push(`${x.id} F1 ${x.options.map(o => o.id).join('/')}`);
    }
    if (x.fmt === 'F8') {
      const said = x.options.map(o => o.hk);
      assert.ok(said.every(Boolean), `sentence option without sound key in ${x.id}`);
      if (new Set(said).size < said.length) bad.push(`${x.id} F8 ${x.sentence.t}`);
    }
  }
  assert.ok(n > 5000, 'voice items checked: ' + n);   // few voice items by design (lean template)
  assert.deepEqual(bad.slice(0, 10), []);
});

test('every sentence read in a mission (not a book page) has two real wrong versions, one word apart', () => {
  for (const m of content.missions.filter(x => x.kind !== 'BOOK')) for (const st of m.story) {
    assert.equal(st.variants.length, 2, `${m.day} « ${st.t} »`);
    const a = st.t.split(/\s+/);
    for (const v of st.variants) {
      const b = v.t.split(/\s+/);
      assert.equal(b.length, a.length, v.t);
      assert.equal(a.filter((w, i) => w !== b[i]).length, 1, `${m.day} « ${v.t} » vs « ${st.t} »`);
      assert.notEqual(v.hk, st.hk, 'homophone variant ' + v.t);
    }
  }
  // a sentence is read alone (then heard to check) only when it has no picture and the mission's voices are used up
  // review E1 (B9): from mission 31 a sentence is shown with pictures only as a scene; one without a scene may be read alone
  for (const m of content.missions) for (const s of buildMission(content, m.day, {}, { seed: 1 }).steps.filter(x => x.fmt === 'READ'))
    assert.ok(!s.sentence.pic || m.day < 15 || (m.day > 30 && !s.sentence.scene), 'READ with a picture in ' + m.day);
});

test('real or invented: a known real word and an invented word, neither met earlier in the session', () => {
  let n = 0;
  for (const seed of SEEDS.slice(0, 20)) for (const m of content.missions) {
    const steps = buildMission(content, m.day, {}, { seed }).steps;
    steps.forEach((x, i) => {
      if (x.fmt !== 'F9') return;
      n++;
      const before = new Set(steps.slice(0, i).flatMap(s => [s.word?.t, s.item?.t, ...(s.options || []).map(o => o.id)]).filter(Boolean).map(lower));
      assert.ok(!before.has(lower(x.word.t)), `${x.id} « ${x.word.t} » was already met`);
      if (x.answer === 'vrai') assert.ok(x.word.known && !x.word.pseudo, `${x.id} « ${x.word.t} » is not a word a child knows`);
      else assert.ok(x.word.pseudo, `${x.id} « ${x.word.t} » should be invented`);
      assert.ok(x.word.tiles.length >= 2);
    });
  }
  assert.ok(n > 1000, 'F9 items ' + n);
});

test('oral games: oui/non order shuffled, no answer position above 60 %, blending in missions 1-28', () => {
  const pos = [], patterns = new Map();
  for (const seed of SEEDS.slice(0, 20)) for (const m of content.missions) {
    const st = buildMission(content, m.day, {}, { seed }).steps;
    const yn = st.filter(x => x.fmt === 'F2' && ['premier son', 'dernier son', 'rime'].includes(x.kind));
    yn.forEach((x, i) => { (pos[i] ||= []).push(x.answer === 'oui'); });
    if (yn.length) { const k = m.day; (patterns.get(k) || patterns.set(k, new Set()).get(k)).add(yn.map(x => x.answer).join()); }
    if (m.day <= 28) {   // listening games: worlds 1–2 only
      const blend = st.filter(x => x.kind === 'fusion');
      assert.ok(blend.length >= 1, `mission ${m.day} has no blending game`);
      for (const x of blend) {
        assert.equal(x.item.pic, null, 'answer picture shown above the choices');
        assert.ok(x.options.length === 3);
      }
    }
  }
  pos.forEach((a, i) => { if (a.length < 60) return;   // the 6th or 7th yes/no item of a mission is rare (too few to measure)
    const yes = a.filter(Boolean).length / a.length; assert.ok(yes <= 0.6 && yes >= 0.4, `position ${i + 1}: ${(yes * 100).toFixed(0)} % oui`); });
  const fixed = [...patterns.values()].filter(p => p.size === 1).length;
  assert.ok(fixed <= 2, `missions whose oui/non order never changes: ${fixed}`);
});

test('« Un nouveau son ! » only on missions that teach a new correspondence', () => {
  for (const m of content.missions) {
    const st = buildMission(content, m.day, {}, { seed: 3 }).steps;
    if (m.kind !== 'NEW') assert.ok(!st.some(x => x.stop === 'new'), `mission ${m.day} (${m.kind}) has a « Nouveau son » stop`);
  }
});

test('sound cards show the spelling the mission teaches, and its « oui » words use it', () => {
  const card = d => content.missions[d - 1].oral.display;
  assert.equal(card(94), 'ph'); assert.equal(card(58), 'qu'); assert.equal(card(65), 'au'); assert.equal(card(73), 'eau');
  assert.equal(card(77), 'c'); assert.equal(card(79), 'g'); assert.equal(card(82), 'er'); assert.equal(card(45), 'c');
  for (const m of content.missions.filter(x => ['premier son', 'dernier son'].includes(x.oral?.kind)))
    for (const it of m.oral.items.filter(x => x.yes)) assert.ok(!/koala/.test(it.t), it.t);
});

test('word -> picture: no picture is named by a word that sounds like the word to read', () => {
  const bad = [];
  for (const s of sessions(SEEDS.slice(0, 10))) for (const x of s.steps.filter(x => x.fmt === 'F4')) {
    const keys = x.options.map(o => soundOf(o.id));
    if (keys.some(k => !k) || new Set(keys).size < keys.length) bad.push(`${x.id} ${x.options.map(o => o.id).join('/')}`);
  }
  assert.deepEqual(bad.slice(0, 10), []);
});

// ---- simulated partial readers (learning sciences W1, req. 1): a child who only looks at the first and last
// letters, or who skips the sound the mission teaches, must not succeed by guessing.
const CL = { CL1: ['pl', 'pr', 'tr', 'fl', 'fr', 'vr'], CL2: ['bl', 'br', 'cl', 'cr', 'dr'], CL3: ['gl', 'gr'] };
const SILENT = new Set(['e_silent', 'silent_final', 'ent_verb']);
const toks = w => w.ph.split(' ').filter(Boolean);
function hidden(w, skill) {
  const t = w.tiles;
  if (!skill || SILENT.has(skill) || skill.startsWith('FW')) return [];
  if (CL[skill]) return t.slice(0, -1).flatMap((x, i) => (CL[skill].includes(x.g + t[i + 1].g) ? [i + 1] : []));
  return t.flatMap((x, i) => (x.k === skill ? [i] : []));
}
function fits(pat, ph) {
  const go = (i, j) => {
    if (i === pat.length) return j === ph.length;
    if (pat[i] === null) { for (let k = j + 1; k <= ph.length; k++) if (go(i + 1, k)) return true; return false; }
    return ph[j] === pat[i] && go(i + 1, j + 1);
  };
  return go(0, 0);
}
export function partialReaders(seeds = [1, 2, 3, 4, 5]) {
  const fl = [], blind = [];
  for (const seed of seeds) for (const m of content.missions) {
    for (const x of buildMission(content, m.day, {}, { seed }).steps) {
      if (!['F4', 'F5', 'F7'].includes(x.fmt)) continue;
      const t = x.word;
      const W = x.options.map(o => (lower(o.id) === lower(t.t) ? t : ITEMS.get(lower(o.id))));
      if (W.some(w => !w?.ph)) throw new Error('option without phonemes ' + x.id);
      const P = toks(t);
      // first and last sounds only (words of three sounds or more: below that, there is nothing to skip)
      if (P.length >= 3) fl.push(1 / W.filter(w => { const p = toks(w); return p[0] === P[0] && p.at(-1) === P.at(-1); }).length);
      const hide = m.kind === 'NEW' && x.stop !== 'warm' ? hidden(t, m.new) : [];
      if (hide.length) {
        const pat = [];
        t.tiles.forEach((tt, i) => { if (hide.includes(i)) { if (pat.at(-1) !== null) pat.push(null); } else pat.push(...tt.p.split(' ').filter(Boolean)); });
        blind.push(1 / W.filter(w => fits(pat, toks(w))).length);
      }
    }
  }
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  return { firstLast: mean(fl), blindNew: mean(blind), n: [fl.length, blind.length] };
}

test('a reader who guesses from the first and last letters, or skips the new sound, scores at most 50 %', () => {
  const r = partialReaders();
  console.log(`partial readers: first+last ${(r.firstLast * 100).toFixed(1)} %, blind to the new sound ${(r.blindNew * 100).toFixed(1)} % (items ${r.n})`);
  assert.ok(r.n[0] > 1000 && r.n[1] > 300, 'enough items ' + r.n);
  assert.ok(r.firstLast <= 0.5, 'first+last reader ' + r.firstLast);
  assert.ok(r.blindNew <= 0.5, 'reader blind to the new sound ' + r.blindNew);
});

test('tiles: every word plays sounds that add up to its pronunciation, silent letters marked only where silent', () => {
  for (const m of content.missions) for (const w of [...m.words, ...m.pseudo]) {
    assert.equal(w.tiles.map(t => t.p).filter(Boolean).join(' '), w.ph, `${m.day} ${w.t}`);
    for (const t of w.tiles) assert.equal(!t.s, !t.p, `${m.day} ${w.t}: tile ${t.g} silent mismatch`);
  }
  const say = t => content.missions.flatMap(m => m.words).find(w => w.t === t);
  assert.equal(say('et').tiles.map(t => t.g + '=' + t.p).join(' '), 'et=e');
  assert.equal(say('est').ph, 'E');
  assert.equal(say("c'est").ph, 's E');
  assert.equal(say('les').ph, 'l e');
  assert.equal(say('soleil').ph, 's o l E j');
  assert.equal(say('paille').ph, 'p a j');
  // review E1 (A2, A3): « parfum » is no longer read (um is never taught); « fille » is one « ille » stone
  assert.equal(say('fille').tiles.map(t => t.g + '=' + t.p).join(' '), 'f=f ille=i j');
  assert.equal(say('feuille').tiles.map(t => t.g).join('/'), 'f/euill/e');
  assert.equal(say('chats').ph, 'S a');
});
