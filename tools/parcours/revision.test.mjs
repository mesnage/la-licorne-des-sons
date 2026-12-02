// node --test tools/parcours/revision.test.mjs — two revision exercises per mission (owner, 2 Dec): 15-20 questions in
// three groups (two breaks), built only from what the mission and those before it taught, deterministic, every item
// different, voiced with clips the missions up to it already play; yellow / green stones and chests.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildRevision, focusCards, completeRevision, openChest, isGreen, revCount, nextRevision, chestState, chestOf, chestDay, nextChest, itemKey, revisionAudio, REV_STOPS, REV_MIN, REV_MAX } from '../../js/parcours/revision.js';
import { FORMAT_FROM, fmtKey } from '../../js/parcours/session.js';
import { missionNeeds, keysIn } from '../../js/parcours/voicecheck.js';
import { region } from '../../js/parcours/layout.js';
import { worldModel } from '../../js/parcours/map.js';
import { createStore, STORE_KEY, SCHEMA } from '../../js/parcours/store.js';

const content = JSON.parse(readFileSync(new URL('../../content/parcours/parcours-v3.json', import.meta.url)));
const manifest = f => { const j = JSON.parse(readFileSync(new URL(f, import.meta.url))); return j.clips || j; };
const clips = { ...manifest('../../audio/manifest.json'), ...manifest('../../audio/parcours/manifest.json') };
const SEEDS = [1, 2, 3, 7, 11];
// review E1: a line written for this review and waiting for the Mac (tools/parcours/voice-plan.json) counts as recorded:
// the game keeps the mission locked until it is (voicecheck.js)
const planned = new Set(JSON.parse(readFileSync(new URL('./voice-plan.json', import.meta.url))).clips.map(c => c.key));
const lower = s => String(s || '').toLowerCase();
const all = [];
for (const m of content.missions) for (const n of [1, 2]) for (const seed of SEEDS) all.push({ day: m.day, n, seed, s: buildRevision(content, m.day, n, {}, { seed }) });

test('every one of the 100 missions has exactly two revisions of 15-20 questions in three groups (two breaks)', () => {
  const counts = [];
  for (const { day, n, seed, s } of all) {
    const at = `M${day} R${n} seed ${seed}`;
    assert.equal(s.kind, 'REVISION'); assert.equal(s.rev, n); assert.equal(s.day, day);
    const scored = s.steps.filter(x => x.scored).length;
    assert.ok(scored >= REV_MIN && scored <= REV_MAX, `${at}: ${scored} scored items`);
    if (seed === 1) counts.push(scored);
    // three groups in the HUD (its stops, in their order), each of 4-8 questions: a break every 5-7 questions
    assert.deepEqual([...new Set(s.steps.map(x => x.stop))], REV_STOPS[n], `${at}: groups`);
    for (const g of REV_STOPS[n]) {
      const k = s.steps.filter(x => x.stop === g && x.scored).length;
      assert.ok(k >= 4 && k <= 8, `${at}: ${k} questions in group ${g}`);
    }
    // a group is one stretch (no going back to an earlier stop)
    s.steps.forEach((x, i) => assert.ok(!i || REV_STOPS[n].indexOf(x.stop) >= REV_STOPS[n].indexOf(s.steps[i - 1].stop), `${at}: stop order`));
    assert.equal(new Set(s.steps.map(x => x.id)).size, s.steps.length, 'ids are unique');
  }
  assert.equal(counts.length, 200);
  // a third revision does not exist: anything else is the first one
  assert.equal(buildRevision(content, 5, 3).rev, 1);
});

test('no item is repeated inside a revision (same letter, word, sentence or listening item)', () => {
  for (const { day, n, seed, s } of all) {
    const keys = s.steps.map(itemKey);
    assert.equal(new Set(keys).size, keys.length, `M${day} R${n} seed ${seed}: ${keys.filter((k, i) => keys.indexOf(k) !== i)}`);
    const bodies = s.steps.map(x => { const y = { ...x }; delete y.id; delete y.intro; delete y.stop; return JSON.stringify(y); });
    assert.equal(new Set(bodies).size, bodies.length, `M${day} R${n} seed ${seed}: identical steps`);
  }
});

test('varied formats: at least three kinds of question in every revision, five from world 2', () => {
  for (const { day, n, seed, s } of all) {
    const kinds = new Set(s.steps.filter(x => x.scored).map(fmtKey)).size;
    assert.ok(kinds >= (day > 10 && n === 2 ? 5 : 3), `M${day} R${n} seed ${seed}: ${kinds} kinds`);
  }
});

test('deterministic for (mission, revision, seed); seeds vary the order and the items', () => {
  let differ = 0;
  for (const d of [1, 3, 12, 40, 77, 99]) for (const n of [1, 2]) {
    const a = JSON.stringify(buildRevision(content, d, n, {}, { seed: 5 }));
    assert.equal(a, JSON.stringify(buildRevision(content, d, n, {}, { seed: 5 })), `M${d} R${n}`);
    if (a !== JSON.stringify(buildRevision(content, d, n, {}, { seed: 6 }))) differ++;
  }
  assert.ok(differ >= 8, `${differ} of 12 revisions change with the seed`);
});

test('only what is taught up to the mission: its letters, its words, its formats', () => {
  const gDay = new Map(Object.values(content.graphemes).map(g => [g.g, g.day]));
  const known = d => new Set(content.missions.slice(0, d).flatMap(m => [...m.words, ...m.pseudo].map(w => lower(w.t))));
  const sentences = d => new Set(content.missions.slice(0, d).flatMap(m => (m.story || []).map(x => x.t)));
  const builds = d => new Set(content.missions.slice(0, d).flatMap(m => (m.build || []).map(x => lower(x.t))));
  for (const { day, n, seed, s } of all) {
    const at = `M${day} R${n} seed ${seed}`, words = known(day);
    for (const x of s.steps) {
      // (Momo's clown word of mission 5 is read with voices on its own day, as in the mission: `pprompt`)
      if (FORMAT_FROM[x.fmt] && !(x.fmt === 'F7' && content.missions[day - 1].pprompt)) assert.ok(day >= FORMAT_FROM[x.fmt], `${at}: ${x.fmt} before mission ${FORMAT_FROM[x.fmt]}`);
      if (x.fmt === 'F1' && !x.fw) {
        // a written letter that can be heard is taught (the first two missions complete the choice with silent letters)
        for (const o of x.options) if (o.audio) assert.ok(gDay.get(o.id.replace(/a$/, '')) <= day || gDay.get(o.id) <= day, `${at}: letter ${o.id}`);
        assert.ok(gDay.get(x.answer) <= day, `${at}: answer ${x.answer}`);
      }
      if (['F3', 'F4', 'F5', 'F7', 'F9'].includes(x.fmt)) assert.ok(words.has(lower(x.word.t)), `${at}: word ${x.word.t}`);
      if (x.fmt === 'F6' && !x.order) assert.ok(builds(day).has(lower(x.word.t)), `${at}: dictation ${x.word.t}`);
      // review E1 (B12): a sentence put in order is a sentence met up to the mission, from mission 13
      if (x.fmt === 'F6' && x.order) assert.ok(sentences(day).has(x.sentence.t) && day >= 13, `${at}: sentence in order ${x.sentence.t}`);
      if (['F8', 'F8P', 'READ'].includes(x.fmt)) assert.ok(sentences(day).has(x.sentence.t), `${at}: sentence ${x.sentence.t}`);
      // listening games: listening missions (worlds 1-2) and contrasts only, never from a mission still to come
      if (x.fmt === 'F2') assert.ok(day <= 30 || content.missions[day - 1].kind === 'CONTRAST', `${at}: listening game in mission ${day}`);
    }
  }
});

test('centred on the mission: R1 opens on its new letter, R2 reads words with it (when it has some)', () => {
  for (const m of content.missions.filter(x => x.kind === 'NEW')) {
    const card = Object.values(content.graphemes).find(c => c.skill === m.new);
    if (!card) continue;
    assert.equal(focusCards(content, m.day)[0], card);
    const r1 = buildRevision(content, m.day, 1, {}, { seed: 1 });
    assert.equal(r1.steps[0].answer, card.g, `M${m.day} R1 starts with « ${card.g} »`);
    // more than the opening letter is about it: its sound heard, its words dictated or read
    const about = r1.steps.filter(x => x.scored && (x.answer === card.g || x.target === card.g || (x.word?.tiles || []).some(t => t.k === m.new) || (x.fmt === 'F6' && x.answer.includes(card.g))));
    assert.ok(about.length >= 2 || m.day <= 2, `M${m.day} R1: ${about.length} items on « ${card.g} »`);
    const withIt = m.words.filter(w => w.tiles.length >= 2 && w.tiles.some(t => t.k === m.new));
    if (m.day >= FORMAT_FROM.F5 && withIt.length) {
      const r2 = buildRevision(content, m.day, 2, {}, { seed: 1 });
      const read = r2.steps.filter(x => x.word).map(x => x.word);
      assert.ok(read.some(w => (w.tiles || []).some(t => t.k === m.new)), `M${m.day} R2 reads a word with « ${card.g} »: ${read.map(w => w.t)}`);
      // never only the model's word
      assert.ok(new Set(read.map(w => lower(w.t))).size >= 2, `M${m.day} R2 reads more than one word`);
    }
  }
});

test('voiced with existing recordings only: every clip is in a manifest and is one a mission up to that day plays', () => {
  // relaxed on 2 Dec (15-20 questions): a revision may say any clip of the missions up to it (missionNeeds(d), d ≤ day)
  const upTo = new Map();
  let acc = new Set();
  for (const m of content.missions) { acc = new Set([...acc, ...missionNeeds(content, m.day)]); upTo.set(m.day, acc); }
  for (const { day, n, seed, s } of all) {
    for (const k of keysIn(s.steps, new Set())) {
      assert.ok(clips[k] || planned.has(k), `M${day} R${n} seed ${seed}: ${k} has no recording`);
      assert.ok(upTo.get(day).has(k) || Object.hasOwn(content.voiceOptional, k), `M${day} R${n} seed ${seed}: ${k} is not a clip of missions 1-${day}`);
    }
  }
  // the builder's own list is that same union
  for (const d of [1, 9, 30, 64, 100]) for (const k of revisionAudio(content, d)) assert.ok(upTo.get(d).has(k), `revisionAudio(${d}): ${k}`);
});

test('like the missions: never four alike in a row, the answers change place at most once per group', () => {
  for (const { day, n, seed, s } of all) {
    let run = 1;
    s.steps.forEach((x, i) => { run = i && fmtKey(x) === fmtKey(s.steps[i - 1]) ? run + 1 : 1; assert.ok(run <= 3, `M${day} R${n} seed ${seed}: ${fmtKey(x)} ×${run}`); });
    for (const g of REV_STOPS[n]) {
      const places = s.steps.filter(x => x.stop === g).map(x => region(x)).filter(r => r !== 'none');
      assert.ok(places.filter((r, i) => i && r !== places[i - 1]).length <= 1, `M${day} R${n} seed ${seed} ${g}: ${places}`);
    }
    // « mot de licorne ! » never said right before « vrai mot ? » (it would give the answer)
    s.steps.forEach((x, i) => assert.ok(!(x.fmt === 'F7' && s.steps[i + 1]?.fmt === 'F9'), `M${day} R${n}: F7 then F9`));
    // yes / no thumbs: never three times the same answer in a row
    s.steps.forEach((x, i) => assert.ok(!(i >= 2 && ['oui', 'non'].includes(x.answer) && s.steps[i - 1].answer === x.answer && s.steps[i - 2].answer === x.answer), `M${day} R${n} seed ${seed}: three « ${x.answer} »`));
  }
});

test('spaced review: from mission 12 every revision also brings back something older than the three missions before', () => {
  const firstDay = new Map();
  for (const m of content.missions) for (const w of [...m.words, ...m.pseudo, ...(m.build || [])]) if (!firstDay.has(lower(w.t))) firstDay.set(lower(w.t), m.day);
  const gDay = new Map(Object.values(content.graphemes).map(g => [g.g, g.day]));
  for (const { day, n, seed, s } of all) {
    if (day < 12) continue;
    const from = x => (x.fmt === 'F1' && !x.fw ? gDay.get(x.answer) : x.word ? firstDay.get(lower(x.word.t)) : x.vocab ? content.missions.findIndex(m => m.vocab?.w === x.vocab.w) + 1 : null);
    assert.ok(s.steps.some(x => from(x) != null && from(x) < day - 3), `M${day} R${n} seed ${seed}: nothing older`);
  }
});

/* ---------- yellow, green, chests ---------- */
const profile = (done = [], extra = {}) => ({ done: Object.fromEntries(done.map(d => [d, { at: 1 }])), rev: {}, chests: [], ...extra });

test('a done mission is yellow; its two revisions make it green; replays change nothing', () => {
  const p = profile([1, 2, 3]);
  assert.equal(isGreen(p, 1), false); assert.equal(nextRevision(p, 1), 1);
  let r = completeRevision(p, 1, 1, 10);
  assert.deepEqual([r.before, r.after, r.green, r.turned, r.chest], [0, 1, false, false, null]);
  assert.equal(nextRevision(p, 1), 2);
  r = completeRevision(p, 1, 1, 11);   // R1 again
  assert.equal(r.after, 1); assert.equal(p.rev[1][1], 10, 'the first time is kept');
  r = completeRevision(p, 1, 2, 12);
  assert.deepEqual([r.after, r.green, r.turned], [2, true, true]);
  assert.equal(isGreen(p, 1), true); assert.equal(nextRevision(p, 1), 1, 'a green stone replays its first revision');
  r = completeRevision(p, 1, 2, 13);
  assert.equal(r.turned, false, 'already green');
  // revisions played before the mission (adults' tests) do not make a stone green
  const q = profile([]); completeRevision(q, 4, 1); completeRevision(q, 4, 2);
  assert.equal(isGreen(q, 4), false); assert.equal(revCount(q, 4), 2);
});

test('a chest opens only when its five missions are green, once; one received earlier is never taken away', () => {
  assert.deepEqual([chestOf(1), chestOf(5), chestOf(6), chestOf(100), chestDay(0), chestDay(19)], [0, 0, 1, 19, 5, 100]);
  const p = profile([1, 2, 3, 4, 5, 6]);
  for (const d of [1, 2, 3, 4]) { completeRevision(p, d, 1); assert.equal(completeRevision(p, d, 2).chest, null, `after M${d}`); }
  assert.deepEqual(chestState(p, 0), { g: 0, greens: 4, done: 5, open: false });
  completeRevision(p, 5, 1);
  assert.equal(completeRevision(p, 5, 2).chest, 0, 'the fifth green stone opens chest 0');
  assert.deepEqual(p.chests, [0]);
  assert.equal(openChest(p, 3), null, 'never twice');
  assert.deepEqual(nextChest(p), { g: 1, greens: 0, done: 1, open: false });
  // an old save: three chests received by the old rule (five missions done), no stone green; they stay open
  const old = profile([...Array(17).keys()].map(i => i + 1), { chests: [0, 1, 2] });
  assert.ok([0, 1, 2].every(g => chestState(old, g).open));
  assert.equal(nextChest(old).g, 3);
  for (const d of [11, 12, 13, 14, 15]) { completeRevision(old, d, 1); assert.equal(completeRevision(old, d, 2).chest, null, 'chest 2 is already open'); }
  assert.deepEqual(old.chests, [0, 1, 2]);
  // a mission finished after its revisions (adults' tests) opens its chest at the end of the mission
  const t = profile([6, 7, 8, 9]);
  for (const d of [6, 7, 8, 9, 10]) { completeRevision(t, d, 1); completeRevision(t, d, 2); }
  assert.deepEqual(t.chests, []);
  t.done[10] = { at: 2 };
  assert.equal(openChest(t, 10), 1);
});

test('the path shows yellow and green stones, the revisions done and each chest with its green missions', () => {
  const p = profile([...Array(19).keys()].map(i => i + 1), { chests: [0, 1] });
  for (const d of [16, 17, 18]) p.rev[d] = { 1: 1, 2: 1 };
  p.rev[19] = { 1: 1 };
  const m = worldModel(content, p, { next: 20 });
  const st = d => m.flatMap(w => w.stones).find(s => s.day === d);
  assert.deepEqual([st(16).status, st(16).green, st(19).status, st(19).green, st(19).revs, st(14).revs], ['done', true, 'done', false, 1, 0]);
  assert.deepEqual(st(20).chest, { g: 3, greens: 3, done: 4, open: false });
  assert.deepEqual(st(10).chest, { g: 1, greens: 0, done: 5, open: true }, 'chest 1 received earlier stays open');
  assert.equal(st(7).chest, null);
  assert.equal(st(70).chest.g, 13, 'the book of world 5 carries chest 13 (twenty chests, twenty plushes)');
  assert.equal(m[1].green, 3);
});

test('saved progress: version 2 saves become version 3, missions stay done (yellow), chests stay received', () => {
  const mem = new Map();
  const storage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
  mem.set(STORE_KEY, JSON.stringify({ version: 2, active: 'a', profiles: [{ id: 'a', avatar: '🦄', done: { 1: { at: 1 }, 2: { at: 2 }, 3: { at: 3 }, 4: { at: 4 }, 5: { at: 5 } }, chests: [0], settings: { limit: 15 } }] }));
  const store = createStore(storage);
  assert.equal(SCHEMA, 3);
  const p = store.profile;
  assert.deepEqual(Object.keys(p.done), ['1', '2', '3', '4', '5']);
  assert.deepEqual(p.chests, [0]);
  assert.deepEqual(p.rev, {}); assert.equal(p.revision, null);
  assert.equal(JSON.parse(mem.get(STORE_KEY)).version, 3);
  assert.equal(worldModel(content, p, { next: 6 })[0].stones.filter(s => s.status === 'done' && !s.green).length, 5, 'five yellow stones');
});

test('revisions stay open after today\'s mission but count in the daily minutes', () => {
  const mem = new Map();
  const storage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
  let now = new Date(2026, 11, 2, 17).getTime();
  const store = createStore(storage, { now: () => now });
  store.createProfile({ limit: 15 });
  store.update(p => { p.done[1] = { at: now }; });
  assert.equal(store.resting(), true, 'today\'s mission is done');
  assert.equal(store.revisionResting(), false, 'revisions are still open');
  store.addMinutes(15);
  assert.equal(store.revisionResting(), true, 'time used up');
  store.update(p => { p.extraToday = [new Date(now).getFullYear() + '-12-02']; });
  assert.equal(store.revisionResting(), false, 'a parent granted more today');
  now += 864e5;
  assert.equal(store.revisionResting(), false, 'a new day');
});

// ---------- review E1 (/home/claude/final/EDU-PLAN.md, items C15-C18, B12) ----------
test('review E1: a story frame, a neutral word recall (one at most), a story question already heard in R2', () => {
  for (const i of [1, 2, 3, 4, 5, 6, 7]) assert.match(content.captions[content.prompts['rev_w' + i]], /Lumis .* veulent rejouer avec toi/);
  for (const k of ['rev_two', 'rev_one', 'rev_end1', 'rev_end2', 'rev_vocab']) assert.ok(content.prompts[k], k);
  // never « atelier » nor « réviser » in what a revision says
  for (const k of ['rev_two', 'rev_one', 'rev_end1', 'rev_end2', 'rev_vocab', 'rev_w1']) assert.doesNotMatch(content.captions[content.prompts[k]], /atelier|révis/i);
  for (const { day, n, seed, s } of all) {
    const at = `M${day} R${n} seed ${seed}`;
    const recalls = s.steps.filter(x => x.fmt === 'VOCABR');
    assert.ok(recalls.length <= 1, `${at}: ${recalls.length} words of the day`);
    // « le mot de la dernière fois » is never said in a revision (it can be played days later)
    for (const x of recalls) assert.deepEqual([x.vocab.ra].flat(), [content.prompts.rev_vocab, 300, x.vocab.wa], at);
    if (n === 2) {
      const q = s.steps.filter(x => x.fmt === 'STORY');
      assert.equal(q.length, 1, `${at}: one story question`);
      const from = content.missions.find(m => m.q.a === q[0].q.a).day;
      assert.ok(from <= Math.max(1, day - 2) && from >= day - 10, `${at}: story of mission ${from}`);
    }
  }
});

test('review E1: R1 of worlds 3-7 is varied (≤ 4 letters, ≤ 3 dictations of ≤ 5 stones, words read), a sentence in order from mission 13', () => {
  for (const { day, n, seed, s } of all) {
    const at = `M${day} R${n} seed ${seed}`, f = k => s.steps.filter(x => fmtKey(x) === k).length;
    assert.ok(f('F2:syllabes') <= 4 || day === 1, `${at}: ${f('F2:syllabes')} claps`);
    if (n === 1 && day > 30) {
      assert.ok(f('F1') <= 4, `${at}: ${f('F1')} letters`);
      assert.ok(f('F6') <= 3, `${at}: ${f('F6')} dictations`);
      for (const x of s.steps.filter(y => fmtKey(y) === 'F6')) assert.ok(x.answer.length <= 5, `${at}: ${x.word.t}`);
      assert.ok(f('F5') + f('F7') + f('F4') + f('F9') >= 2, `${at}: decoding items`);
    }
    if (n === 1 && day >= 13) assert.equal(f('F6:order'), 1, `${at}: one sentence in order`);
    for (const x of s.steps.filter(y => y.order)) {
      assert.deepEqual([...x.tiles.map(t => t.g)].sort(), [...x.answer].sort(), at);
      assert.notDeepEqual(x.tiles.map(t => t.g), x.answer, `${at}: already in order`);
    }
  }
});

test('review E1: two read-aloud moments (read, then hear the model) from mission 3, R2 spaced inside its content', () => {
  let spaced = 0, recent = 0;
  for (const { day, n, seed, s } of all) {
    const reads = s.steps.filter(x => x.fmt === 'READ' || x.fmt === 'F3');
    assert.ok(reads.length >= (day <= 2 ? 0 : day <= 5 && n === 2 ? 1 : 2), `M${day} R${n} seed ${seed}: ${reads.length} read aloud`);
    for (const x of reads) assert.equal(x.scored, false);
    if (n === 2 && day > 20) for (const x of s.steps.filter(y => y.word && y.fmt !== 'F3')) {
      const from = content.missions.findIndex(m => m.words.some(w => lower(w.t) === lower(x.word.t))) + 1;
      if (from >= day - 10 && from <= day - 3) spaced++; else if (from >= day - 2 && from < day) recent++;
    }
  }
  assert.ok(spaced > recent * 1.5, `R2 words: ${spaced} from d-3..d-10, ${recent} from d-1..d-2`);
});

test('review E1: ten different et / est sentences or more, stops heard with o, i, u from world 3', () => {
  const fw = new Set(all.flatMap(({ s }) => s.steps.filter(x => x.fw).map(x => x.sound)));
  assert.ok(fw.size >= 10, `${fw.size} gap sentences`);
  const vowels = new Set(all.filter(x => x.day > 30).flatMap(({ s }) => s.steps.filter(x => x.prompt === 'f1_syl').map(x => x.options.find(o => o.id === x.answer).label.slice(-1))));
  for (const v of ['a', 'o', 'i', 'u']) assert.ok(vowels.has(v), `syllables with ${v}`);
});
