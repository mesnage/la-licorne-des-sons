// node --test tools/parcours/template.test.mjs — the lean mission template (round 2, L1)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMission, listenCap } from '../../js/parcours/session.js';
import { stepSeconds, sessionSeconds, durationsFrom, TAP } from '../../js/parcours/estimate.js';

const content = JSON.parse(readFileSync(new URL('../../content/parcours/parcours-v3.json', import.meta.url)));
content.durations = durationsFrom(JSON.parse(readFileSync(new URL('./voice-check.json', import.meta.url))));
const q = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };

test('estimate: a child taps every speaker and the answer, and says the blended word herself', () => {
  const opts = [{ id: 'a', audio: 1000 }, { id: 'b', audio: 1000 }, { id: 'c', audio: 1000 }];
  const f5 = stepSeconds(content, { fmt: 'F5', options: opts, scored: true });
  assert.equal(f5, 3 * (1 + TAP) + 5 + TAP + 2);           // three options heard, think, answer tap, feedback
  const f3 = stepSeconds(content, { fmt: 'F3', word: { a: 1000, tiles: [{ s: 500 }, { s: 500 }] } });
  assert.equal(f3, 2 * (TAP + 0.5) + 2 + TAP + 1 + TAP);   // tiles, her own word, listen tap, word, arrow
});

test('evidence per sound: an item credits only the sounds its options differ on', async () => {
  const { contrastSkills } = await import('../../js/parcours/session.js');
  const T = (t, gs) => ({ t, tiles: gs.map(g => ({ g, k: g })) });
  const word = T('boulanger', ['b', 'ou', 'l', 'an', 'g', 'er']);
  assert.deepEqual(contrastSkills(word, [{ t: 'boulonger' }]), ['an']);
  assert.deepEqual(contrastSkills(word, [{ t: 'voulanger' }, { t: 'boulanger'.replace('ou', 'o') }]).sort(), ['b', 'ou']);
  // over the whole path, no word item carries every sound of a long word
  let all = 0, items = 0;
  for (const m of content.missions) for (const s of buildMission(content, m.day, {}, { seed: 3 }).steps) {
    if (!['F4', 'F5', 'F7'].includes(s.fmt)) continue;
    items++;
    assert.ok(s.skills.length >= 1 && s.skills.every(k => s.word.skills.includes(k)), `D${m.day} ${s.word.t}: ${s.skills}`);  // function words keep their own skill
    if (s.word.tiles.length >= 4 && s.skills.length >= new Set(s.word.skills).size) all++;
  }
  assert.ok(all / items < 0.2, `long words credited on every sound: ${all}/${items}`);
});

test('a simulated child who misses only v keeps her other sounds', async () => {
  const { createStore } = await import('../../js/parcours/store.js');
  const m = new Map(); const store = createStore({ getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) });
  store.createProfile({ avatar: '🦄' });
  const steps = content.missions.slice(0, 40).flatMap(x => buildMission(content, x.day, {}, { seed: 4 }).steps).filter(s => ['F4', 'F5', 'F7', 'F1'].includes(s.fmt));
  for (let r = 0; r < 3; r++) steps.forEach((s, i) => {
    const vDiff = s.fmt === 'F1' ? s.answer === 'v' : s.skills.includes('v');
    store.answer(s, !vDiff, { sessionId: 'S' + r + '-' + Math.floor(i / 20), day: 40 });
  });
  const sk = store.profile.skills;
  assert.ok(sk.v && sk.v.box <= 1, 'v is weak: box ' + sk.v?.box);
  const others = Object.entries(sk).filter(([k]) => k !== 'v' && /^[a-z]+$/.test(k) && sk[k].attempts >= 6);
  // sounds contrasted with v in the same item share some blame; every other sound stays high
  const low = others.filter(([, s]) => s.box < 3).map(([k, s]) => k + ':' + s.box);
  assert.ok(others.length >= 10 && low.length <= others.length * 0.2, low.join(' '));
});

const { templateStats, weakFoil, TEMPLATE, LISTEN3 } = await import('../../js/parcours/session.js');
const ALL = [];
for (let seed = 1; seed <= 20; seed++) for (const m of content.missions) ALL.push({ m, s: buildMission(content, m.day, {}, { seed }) });
const PLAY = ALL.filter(x => x.m.kind !== 'CHECK');

test('template over 100 missions × 20 seeds: ≤ 22 scored (16–20 in worlds 1–2), ≤ 3 listen-to-three, ≤ 3 alike in a row', () => {
  for (const { m, s } of PLAY) {
    const t = templateStats(s), early = m.day <= TEMPLATE.earlyUntil;
    assert.ok(t.scored <= (early ? 20 : 22), `D${m.day} scored ${t.scored}`);
    // review p2: missions 3-4 keep a short wake-up before the new letter (12 scored items at least)
    if (early && m.day >= 3 && m.kind !== 'BOOK') assert.ok(t.scored >= (m.day <= 4 ? 12 : 16), `D${m.day} scored ${t.scored}`);
    assert.ok(t.listen <= listenCap(m), `D${m.day} listen-to-three ${t.listen}`);   // 4 in the invented-word missions 13 and 27
    assert.ok(t.maxRun <= 3, `D${m.day} run ${t.maxRun}`);
    assert.ok(s.steps.filter(x => x.stop === 'warm' && x.fmt !== 'MODEL' && x.fmt !== 'HOOK' && !x.kind && !x.testout).length <= TEMPLATE.warm + 2, `D${m.day} warm-up`);
  }
});

test('p90 ≤ 7 min at a child\'s pace', () => {
  const min = PLAY.map(x => sessionSeconds(content, x.s) / 60);
  console.log(`child-pace minutes: median ${q(min, 0.5).toFixed(1)}, p90 ${q(min, 0.9).toFixed(1)}, max ${Math.max(...min).toFixed(1)}`);
  assert.ok(q(min, 0.9) <= 7, 'p90 ' + q(min, 0.9));
  assert.ok(Math.max(...min) <= 8, 'max ' + Math.max(...min));
});

test('read more, listen less: listening-only games only in worlds 1–2 and contrast missions; new sound has two letter items', () => {
  for (const { m, s } of PLAY) {
    if (m.day > 30 && m.kind !== 'CONTRAST')   // missions 29-30: p is heard in a first-sound game and blended in syllables (review p1)
      assert.ok(!s.steps.some(x => x.fmt === 'F2'), `F2 in D${m.day}`);
    if (m.kind === 'NEW') {
      const card = Object.values(content.graphemes).find(c => c.skill === m.new || c.g === m.new);
      if (card) assert.ok(s.steps.filter(x => x.fmt === 'F1' && x.stop === 'new' && x.answer === card.g).length <= 2, `D${m.day} letters`);
    }
    for (const x of s.steps.filter(y => y.fmt === 'F2' && y.prompt !== 'f2_paire' && y.options?.[0]?.id === 'oui')) assert.equal(!!x.ynHelp, m.day <= 2, `thumbs help D${m.day}`);
    for (const x of s.steps.filter(y => (y.fmt === 'F5' || y.fmt === 'F7') && y.stop !== 'warm'))
      x.options.filter(o => o.id !== x.answer).forEach(o => assert.ok(!weakFoil(x.word, { t: o.id }), `D${m.day} ${x.word.t}/${o.id}`));
  }
  // where a picture check exists, words are read with pictures: few voice items from world 3
  const late = PLAY.filter(x => x.m.day > 28).map(x => x.s.steps.filter(y => LISTEN3.has(y.fmt) && y.fmt !== 'STORY').length);
  assert.ok(q(late, 0.5) <= 2);
});

test('real or invented: how many real words varies, the first answer never gives the second', () => {
  const seqs = PLAY.filter(x => x.m.day >= 29).map(x => x.s.steps.filter(y => y.fmt === 'F9').map(y => y.answer));
  const pairs = seqs.flatMap(a => a.slice(1).map((x, i) => [a[i], x]));
  // before: always one real then one invented (the second answer was free)
  const opposite = pairs.filter(a => a[0] !== a[1]).length / pairs.length;
  assert.ok(pairs.length > 300 && opposite > 0.25 && opposite < 0.75, `opposite answers in ${(opposite * 100).toFixed(0)} % of pairs`);
  const firstReal = seqs.filter(a => a.length).filter(a => a[0] === 'vrai').length / seqs.filter(a => a.length).length;
  assert.ok(firstReal > 0.2 && firstReal < 0.8, 'first is real ' + firstReal);
});

test('models: day 63 teaches one rule, day 88 shows only words written with i, l, l', () => {
  const m63 = content.missions[62].model, m88 = content.missions[87];
  assert.equal(m63.a.filter(k => k.startsWith('PM:')).length, 1, 'one spoken sentence');
  assert.doesNotMatch(m63.t, /consonne|mer|pareilles/);
  assert.doesNotMatch(m88.model.t, /soleil/);
  for (const w of m88.words) assert.match(w.t, /ill/, w.t);
  // no new spoken line: every model clip is an existing one
  // the sound is the approved clip, or its long copy once tools/parcours/stretch_sounds.py has run (review p2)
  assert.deepEqual(m63.a.map(k => k.replace('P:robin:long:', 'P:robin:')), ['PM:063', 'P:robin:e-open', 'RW:belle', 'RW:perle', 'w:veste']);
});

test('« vrai mot ? » ≤ 10 % of scored items (days 29–98), random answers in every stop, ≤ 3 equal answers in a row', async () => {
  const { f9Plan } = await import('../../js/parcours/session.js');
  const mid = PLAY.filter(x => x.m.day >= 29 && x.m.day <= 98);
  const f9 = mid.flatMap(x => x.s.steps.filter(y => y.fmt === 'F9'));
  const scored = mid.reduce((t, x) => t + x.s.steps.filter(y => y.scored).length, 0);
  assert.ok(f9.length / scored <= 0.1, `F9 share ${(f9.length / scored * 100).toFixed(1)} %`);
  // three on the day the game is met (review p3: mission 30), then one or two
  for (const x of mid) assert.ok(x.s.steps.filter(y => y.fmt === 'F9').length <= (x.m.day === 30 ? 3 : 2), `D${x.m.day}`);
  for (const stop of new Set(f9.map(y => y.stop))) {
    const real = f9.filter(y => y.stop === stop && y.answer === 'vrai').length / f9.filter(y => y.stop === stop).length;
    assert.ok(real > 0.3 && real < 0.7, `${stop}: real ${real}`);
  }
  // over the whole path, as she plays it (one seed = one child)
  for (let seed = 1; seed <= 20; seed++) {
    const seq = ALL.filter(x => x.s.seed === seed).flatMap(x => x.s.steps.filter(y => y.fmt === 'F9').map(y => y.answer));
    let run = 1;
    seq.forEach((a, i) => { run = i && a === seq[i - 1] ? run + 1 : 1; assert.ok(run <= 3, `seed ${seed}: ${run} « ${a} » in a row`); });
    assert.deepEqual(seq, ALL.filter(x => x.s.seed === seed).flatMap(x => (x.s.steps.some(y => y.fmt === 'F9') ? f9Plan(content, seed, x.m.day).map(r => (r ? 'vrai' : 'licorne')) : [])));
  }
  // the freed time goes to reading sentences with a picture
  const f8p = mid.reduce((t, x) => t + x.s.steps.filter(y => y.fmt === 'F8P').length, 0) / mid.length;
  assert.ok(f8p >= 1.5, 'sentences with a picture per mission ' + f8p);
});

test('no scored word twice in a mission', () => {
  for (const { m, s } of PLAY) {
    const words = s.steps.filter(y => y.scored && y.word && y.fmt !== 'F6').map(y => y.word.t.toLowerCase());
    assert.equal(new Set(words).size, words.length, `D${m.day}/${s.seed}: ${words}`);
  }
});
