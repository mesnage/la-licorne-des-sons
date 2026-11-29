// node --test tools/parcours/parcours.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMission, buildWorkshop, WORKSHOPS, workshopOpen, buildRemedial, buildPlacement, placementStart, check, warmup } from '../../js/parcours/session.js';
import { record, status, gateOpen, emptySkill } from '../../js/parcours/mastery.js';
import { createStore } from '../../js/parcours/store.js';
import { sessionSeconds } from '../../js/parcours/estimate.js';

const content = JSON.parse(readFileSync(new URL('../../content/parcours/parcours-v3.json', import.meta.url)));
const CHOICE = new Set(['F1', 'F2', 'F4', 'F5', 'F7', 'F8', 'F8P', 'F9', 'STORY']);
const memory = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };

test('content has 100 missions in 7 worlds', () => {
  assert.equal(content.missions.length, 100);
  assert.deepEqual(content.missions.map(m => m.day), Array.from({ length: 100 }, (_, i) => i + 1));
  assert.equal(content.worlds.length, 7);
});

test('every mission builds, deterministically, with a sensible number of scored trials', () => {
  for (const m of content.missions) {
    const a = buildMission(content, m.day, {}, { seed: 42 });
    const b = buildMission(content, m.day, {}, { seed: 42 });
    assert.deepEqual(a, b, 'deterministic ' + m.day);
    const scored = a.steps.filter(s => s.scored).length;
    if (m.kind === 'CHECK') continue;
    assert.ok(scored >= (m.day <= 4 ? 6 : m.kind === 'BOOK' ? 10 : 14), `D${m.day} has ${scored} scored steps`);
    assert.ok(a.steps.length <= 48, `D${m.day} too long: ${a.steps.length}`);
    assert.ok(a.steps.some(s => s.fmt === 'STORY'), 'story question ' + m.day);
  }
});

test('choice steps have unique options that include the answer', () => {
  for (const m of content.missions) {
    const { steps } = buildMission(content, m.day, {}, { seed: 7 });
    for (const s of steps.filter(x => CHOICE.has(x.fmt))) {
      const ids = s.options.map(o => o.id);
      assert.equal(new Set(ids).size, ids.length, `duplicate option in ${s.id} ${s.fmt}`);
      assert.ok(ids.includes(s.answer), `answer missing in ${s.id}`);
      assert.ok(ids.length >= 2, `${s.id} has one option`);
      if (s.fmt === 'F4') assert.equal(new Set(s.options.map(o => o.pic)).size, s.options.length, 'distinct pictures ' + s.id);
      if (['F5', 'F7', 'F8'].includes(s.fmt)) assert.ok(s.options.every(o => typeof o.audio === 'string'), 'audio keys ' + s.id);
      if (s.fmt === 'F1') { const a = s.options.map(o => o.audio).filter(Boolean); assert.equal(new Set(a).size, a.length, 'F1 options never sound alike ' + s.id); }
    }
  }
});

test('dictation: the right tiles are all present and the answer checks', () => {
  for (const m of content.missions) {
    for (const s of buildMission(content, m.day, {}, { seed: 3 }).steps.filter(x => x.fmt === 'F6')) {
      const pool = s.tiles.map(t => t.g);
      s.answer.forEach(g => assert.ok(pool.includes(g), `${s.id} misses ${g}`));
      assert.ok(check(s, s.answer));
      assert.ok(!check(s, [...s.answer].reverse()) || s.answer.length === 1 || s.answer.join('') === [...s.answer].reverse().join(''));
    }
  }
});

test('warm-up favours weak skills and only uses earlier missions', () => {
  const learner = { sessions: 5, skills: { l: { ...emptySkill(), box: 1, hist: [0, 0, 1], attempts: 3, correct: 1, sessions: [] } } };
  const steps = warmup(content, 12, learner, () => 0.3, 8);
  assert.equal(steps.length, 8);
  assert.ok(steps.some(s => s.fmt === 'F1' && s.answer === 'l'));
});

test('mastery: first answers only, box resets on error, gate needs evidence', () => {
  let s = emptySkill();
  for (let i = 0; i < 4; i++) s = record(s, true, 'S' + i);
  assert.equal(s.box, 4);
  assert.equal(status(s), 'acquis');
  s = record(s, false, 'S9');
  assert.equal(s.box, 1);
  assert.ok(gateOpen(null));
  let weak = emptySkill();
  for (let i = 0; i < 8; i++) weak = record(weak, i % 3 === 0, 'W');
  assert.equal(gateOpen(weak), false);
});

test('placement and remedial sessions', () => {
  const p = buildPlacement(content, 5);
  // 3 letters + 2 words per block
  for (let i = 0; i < 4; i++) {
    assert.equal(p.steps.filter(s => s.block === i && s.fmt === 'F1').length, 3, 'letters ' + i);
    assert.equal(p.steps.filter(s => s.block === i && (s.fmt === 'F4' || s.fmt === 'F5')).length, 2, 'words ' + i);
  }
  const all = p.steps.map(s => ({ block: s.block, ok: true }));
  assert.equal(placementStart(all), 29);
  assert.equal(placementStart(all.map(r => ({ ...r, ok: r.block !== 1 }))), 8);
  // knows her letters but cannot read the words of block 2: starts at block 2, not later
  const lettersOnly = p.steps.map(s => ({ block: s.block, ok: s.block < 2 || s.fmt === 'F1' }));
  assert.equal(placementStart(lettersOnly), 15);
  // picture foils resemble the word read (same first letter) in most word->picture items
  const f4s = content.missions.filter(m => m.day >= 30 && m.day <= 70).flatMap(m => buildMission(content, m.day, {}, { seed: 4 }).steps.filter(s => s.fmt === 'F4'));
  const alike = f4s.filter(s => s.options.filter(o => o.id !== s.answer).some(o => o.id[0] === s.answer[0])).length;
  assert.ok(alike / f4s.length >= 0.5, `look-alike foils ${alike}/${f4s.length}`);
  const r = buildRemedial(content, 30, {}, 'ou', 2);
  assert.ok(r.steps.length >= 6);
});

test('store: profiles, evidence and next mission', () => {
  const store = createStore(memory());
  store.createProfile({ avatar: '🦄', wheel: true });
  const step = { fmt: 'F1', skills: ['a'] };
  store.answer(step, true, { sessionId: 'x', day: 1 });
  store.answer(step, true, { assisted: true, sessionId: 'x', day: 1 });
  assert.equal(store.profile.skills.a.attempts, 1);
  store.update(p => { p.done[1] = { at: 1 }; });
  assert.equal(store.nextDay(), 2);
});

test('estimated mission length stays near ten minutes (beginner pace, from clip texts)', () => {
  const minutes = content.missions.map(m => sessionSeconds(content, buildMission(content, m.day, {}, { seed: 5 })) / 60);
  const sorted = [...minutes].sort((a, b) => a - b);
  console.log(`estimated minutes: median ${sorted[50].toFixed(1)}, max ${sorted[99].toFixed(1)}`);
  assert.ok(sorted[99] <= 11, 'longest mission ' + sorted[99].toFixed(1));
  assert.ok(sorted[50] >= 4 && sorted[50] <= 10);
});

test('warm-up is retrieval: at least half letter->sound, at most two voice choices', () => {
  for (const d of [3, 12, 30, 60, 95]) {
    const R = (() => { let x = d; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); })();
    const w = warmup(content, d, { skills: {}, sessions: 0 }, R, 8);
    assert.ok(w.filter(s => s.fmt === 'F1').length >= 4, 'F1 in warm-up ' + d);
    assert.ok(w.filter(s => s.fmt === 'F5').length <= 2, 'F5 in warm-up ' + d);
  }
});

test('each instruction is spoken in full only the first time in a mission', () => {
  const s = buildMission(content, 45, {}, { seed: 9 });
  const intro = s.steps.filter(x => x.intro).map(x => x.prompt || x.fmt);
  assert.equal(intro.length, new Set(intro).size);
  assert.ok(s.steps.filter(x => x.fmt === 'F5' && !x.intro).length >= 3);
});

test('from world 2 most missions check one sentence with pictures', () => {
  const withPic = content.missions.filter(m => m.day >= 15 && m.kind !== 'BOOK' && m.kind !== 'CHECK')
    .filter(m => buildMission(content, m.day, {}, { seed: 2 }).steps.some(s => s.fmt === 'F8P'));
  assert.ok(withPic.length >= 55, 'missions with F8P: ' + withPic.length);
  const step = buildMission(content, withPic[0].day, {}, { seed: 2 }).steps.find(s => s.fmt === 'F8P');
  assert.equal(new Set(step.options.map(o => o.pic)).size, 3);
  assert.ok(step.options.some(o => o.id === 'ok' && o.pic === step.sentence.pic));
});

test('mission 99 warms up before the adult check', () => {
  const s = buildMission(content, 99, {}, { seed: 1 });
  assert.ok(s.steps.filter(x => x.stop === 'warm').length >= 8);
  assert.ok(s.steps.some(x => x.fmt === 'HELDOUT'));
});

test('revision workshops: ten items each on what was learned, locked until there is something to revise', () => {
  const learner = { done: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, { at: 1 }])), skills: {} };
  for (const w of WORKSHOPS) {
    assert.ok(workshopOpen(w, learner), w.id);
    const s = buildWorkshop(content, w.id, learner, { seed: 3 });
    assert.equal(s.steps.length, 10, w.id + ' has ten items');
    assert.ok(s.steps.every(x => x.scored || x.fmt === 'F3'), w.id);
    // only what the adventure has taught so far (missions 1-20)
    const late = s.steps.flatMap(x => x.word?.skills ? [x.word] : []).filter(x => x.skills.some(k => (content.skills[k] ?? 0) > 20));
    assert.equal(late.length, 0, w.id + ' uses only taught correspondences');
  }
  assert.ok(!workshopOpen(WORKSHOPS.find(w => w.id === 'phrases'), { done: { 1: {}, 2: {} } }));
  // a brand-new child can already choose a workshop (listening games need no reading)
  assert.ok(workshopOpen(WORKSHOPS.find(w => w.id === 'sons'), { done: {} }));
  assert.equal(buildWorkshop(content, 'sons', { done: {}, skills: {} }, { seed: 2 }).steps.length, 10);
});

test('word audio never uses the old word game prompts (« Trouve le mot, orange ! »)', () => {
  const keys = JSON.stringify(content.missions).match(/"W:[^"]+"/g) || [];
  assert.equal(keys.length, 0, keys.slice(0, 5).join(' '));
});

test('oral yes/no games ask about the beginning or the end explicitly, with the sound shown', () => {
  const steps = content.missions.flatMap(m => buildMission(content, m.day, {}, { seed: 1 }).steps).filter(s => s.fmt === 'F2' && s.options?.[0]?.id === 'oui' && s.target);
  assert.ok(steps.length > 20);
  assert.ok(steps.every(s => s.prompt === 'f2_debut' || s.prompt === 'f2_fin'));
  assert.ok(steps.every(s => s.options.every(o => o.caption)));
});
