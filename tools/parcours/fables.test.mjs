// Fables pilot (3 Dec 2026, /home/claude/fables/PILOT-PLAN.md): « Le Lièvre et la Tortue » told over missions 1-10,
// its album, the bedtime story and the parents' switch. The fable replaces only the told layer: these tests check
// that everything the child reads, builds and hears in the games is the same in both layers, that the swap is
// reversible, that the voice guard sees only the active layer, and that the album reuses what she already read.
//   node --test tools/parcours/fables.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyStories, storyMode, fableKeys, albumKeys, albums, albumPages, bedtime, logEvent, pilotNumbers, ART, EVENTS, OBSERVATIONS } from '../../js/parcours/fables.js';
import { missionNeeds, keysIn } from '../../js/parcours/voicecheck.js';
import { buildMission } from '../../js/parcours/session.js';
import { buildRevision, revisionAudio } from '../../js/parcours/revision.js';
import { createStore, sanitize } from '../../js/parcours/store.js';
import { sessionProblems, scoredSignature } from './session_check.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const load = () => JSON.parse(readFileSync(join(ROOT, 'content/parcours/parcours-v3.json'), 'utf8'));
const content = load();
const fable = content.fables[0];
const READ_FIELDS = ['words', 'pseudo', 'build', 'story', 'oral', 'oral2', 'blend', 'vocab', 'fw', 'kind', 'new'];
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];

test('one fable, missions 1-10, the album opens at 10, eight pages, every episode told once', () => {
  assert.equal(content.fables.length, 1);
  assert.equal(fable.id, 'lievre-tortue');
  assert.deepEqual(fable.days, [1, 10]);
  assert.equal(fable.unlock, 10);
  assert.deepEqual(Object.keys(fable.episodes).map(Number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(fable.album.pages.length, 8);
  assert.deepEqual(fable.album.pages.flatMap(p => p.episodes), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (const p of fable.album.pages) assert.ok(ART[fable.id].pages[p.art], 'a picture for ' + p.art);
});

test('the swap changes only the told layer, and comes back exactly', () => {
  const c = load(), before = JSON.stringify(c.missions);
  const st = applyStories(c, 'fables', { usable: () => true });
  assert.deepEqual(st, [{ id: 'lievre-tortue', title: 'Le Lièvre et la Tortue', active: true, ready: true, missing: 0 }]);
  const plain = JSON.parse(before);
  for (let d = 1; d <= 14; d++) {
    for (const k of READ_FIELDS) assert.deepEqual(c.missions[d - 1][k], plain[d - 1][k], `M${d} ${k} is read by the child: unchanged`);
    assert.equal(c.missions[d - 1].model?.t, plain[d - 1].model?.t, `M${d} model unchanged`);
  }
  assert.equal(c.missions[0].title, 'Lili et Lola');
  assert.match(c.missions[9].narr.t, /Lola arrive la première/);
  assert.match(c.missions[12].narr.t, /Lili le lièvre/, 'M13: Lili is the hare in the fable layer');
  assert.ok(!/coccinelle/.test(JSON.stringify(c.missions.slice(0, 13).map(m => [m.narr, m.hook, m.q, m.options]))), 'no ladybird called Lili in 1-13');
  assert.equal(c.missions[2].model.bridge.t, "Le Lumi chante un son. Il s'écrit avec une lettre.", 'M3 bridge no longer speaks of the light thread');
  for (let d = 15; d <= 100; d++) assert.equal(JSON.stringify(c.missions[d - 1]), JSON.stringify(plain[d - 1]), `M${d} untouched`);
  applyStories(c, 'paillette');
  assert.equal(JSON.stringify(c.missions), before, 'back to Paillette exactly');
});

test('a fable whose voices are not all recorded stays out (Paillette), except in the adults\' preview', () => {
  const c = load(), key = [...fableKeys(fable)][0];
  let st = applyStories(c, 'fables', { usable: k => k !== key });
  assert.equal(st[0].active, false); assert.equal(st[0].missing, 1);
  assert.equal(c.missions[0].title, load().missions[0].title);
  st = applyStories(c, 'fables', { usable: k => k !== key, preview: true });
  assert.equal(st[0].active, true);
  st = applyStories(c, 'paillette', { usable: () => true });
  assert.equal(st[0].active, false);
});

test('the voice guard sees only the active layer', () => {
  const c = load();
  const pa = missionNeeds(c, 1);
  applyStories(c, 'fables', { usable: () => true });
  const fa = missionNeeds(c, 1);
  assert.ok(fa.has(fable.episodes['1'].tale.a) && !pa.has(fable.episodes['1'].tale.a));
  assert.ok(pa.has('PN:001') && !fa.has('PN:001'), 'the Paillette narration is not needed in fable mode');
  // reading clips are the same
  const reading = m => keysIn([m.words, m.pseudo, m.build, m.story, m.oral, m.blend]);
  assert.deepEqual([...reading(c.missions[0])].sort(), [...reading(load().missions[0])].sort());
});

test('sessions of 1-14 read, build and listen to the same items in both layers (eight seeds); the session rules hold', () => {
  const p = load(), f = load();
  applyStories(f, 'fables', { usable: () => true });
  for (let d = 1; d <= 14; d++) for (const seed of SEEDS) {
    const a = buildMission(p, d, {}, { seed }).steps, b = buildMission(f, d, {}, { seed }).steps;
    assert.equal(scoredSignature(b), scoredSignature(a), `M${d} seed ${seed}`);
    assert.deepEqual(b.map(s => s.fmt), a.map(s => s.fmt), `M${d} seed ${seed}: same steps`);
  }
  const story = buildMission(f, 1, {}, { seed: 1 }).steps.find(s => s.fmt === 'STORY');
  assert.match(story.narr.t, /Paillette trouve une page du Grand Livre/);
  assert.equal(buildMission(f, 1, {}, { seed: 1 }).steps.find(s => s.fmt === 'HOOK').hook.t, fable.episodes['1'].hook);
  assert.deepEqual(sessionProblems(f), []);
});

test('revisions of 1-14 in the fable layer say only what the missions said, and ask the fable\'s questions', () => {
  const f = load();
  applyStories(f, 'fables', { usable: () => true });
  const qs = new Set(Object.values(fable.episodes).map(e => e.q.a));
  let fableQ = 0;
  for (let d = 1; d <= 14; d++) for (const n of [1, 2]) {
    const r = buildRevision(f, d, n, {}, { seed: 3 });
    const allowed = revisionAudio(f, d);
    for (const k of keysIn(r.steps)) if (!f.prompts || !Object.values(f.prompts).includes(k)) assert.ok(allowed.has(k), `R${n} of M${d} says ${k}`);
    fableQ += r.steps.filter(s => s.fmt === 'STORY' && qs.has(s.q?.a)).length;
    assert.ok(!r.steps.some(s => s.fmt === 'STORY' && /^PQ:00\d$|^PQ:010$/.test(s.q?.a) && !qs.has(s.q?.a)), 'no Paillette question of 1-10');
  }
  assert.ok(fableQ >= 1, 'the revisions ask fable questions');
});

test('the album rereads what she read: captions are recordings of missions 1-10, told pages are the episodes\' clips', () => {
  const read = new Set();
  for (const m of content.missions.slice(0, 10)) keysIn([m.words.map(w => w.a), m.pseudo.map(w => w.a), m.story.map(s => s.a)], read);
  for (const p of fable.album.pages) {
    assert.ok(read.has(p.caption.a), `caption « ${p.caption.t} » (${p.caption.a}) was read in 1-10`);
    assert.deepEqual(p.told.map(t => t.a), p.episodes.map(d => fable.episodes[d].tale.a));
  }
  const pages = albumPages(fable);
  assert.deepEqual(pages.map(p => p.kind), ['cover', ...Array(8).fill('page'), 'question']);
  assert.equal(pages[0].told[0].a, 'PFA:intro');
});

test('the bedtime story plays the intro, the ten episodes in order, the question and good night; never the original', () => {
  const list = bedtime(fable).filter(x => typeof x === 'string');
  assert.equal(list[0], fable.album.intro.a);
  assert.deepEqual(list.slice(1, 11), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(d => fable.episodes[d].tale.a));
  assert.deepEqual(list.slice(-2), [fable.album.question.a, fable.album.end.a]);
  assert.ok(!list.includes(fable.original.a));
  assert.ok(!albumKeys(fable).has(fable.original.a));
});

test('the album opens after mission 10 (all in the adults\' test mode); the parents\' events stay small', () => {
  assert.equal(albums(content, { done: {} })[0].open, false);
  assert.equal(albums(content, { done: { 10: { at: 1 } } })[0].open, true);
  assert.equal(albums(content, { done: {} }, { all: true })[0].open, true);
  const p = {};
  for (let i = 0; i < 40; i++) logEvent(p, 'lievre-tortue', 'opened', i);
  assert.equal(p.fables['lievre-tortue'].opened.length, 30);
  assert.deepEqual(Object.keys(EVENTS), ['opened', 'read', 'bedtime', 'original']);
  assert.equal(OBSERVATIONS.length, 4);
  assert.deepEqual(pilotNumbers(content, { done: { 1: { firstOk: 4, scored: 5 }, 2: { firstOk: 3, scored: 5 }, 3: { placed: true }, 12: { firstOk: 1, scored: 1 } } }, fable),
    { missions: 2, scored: 10, accuracy: 0.7 });
});

test('the switch: Fables by default, kept in the profile, old saves get the default', () => {
  const mem = new Map(), store = createStore({ getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)) });
  const p = store.createProfile({});
  assert.equal(p.settings.stories, 'fables');
  assert.deepEqual(p.fables, {});
  assert.equal(storyMode(p), 'fables');
  store.update(q => { q.settings.stories = 'paillette'; });
  assert.equal(storyMode(store.profile), 'paillette');
  const old = sanitize({ id: 'x', settings: { wheel: false, limit: 15 } });
  assert.equal(old.settings.stories, 'fables');
  assert.equal(storyMode({ settings: { stories: 'n’importe quoi' } }), 'fables');
});

test('every new line is in the voice plan for voice_build.py (dry run), one narrator, within the 13,000-character budget', () => {
  const plan = JSON.parse(readFileSync(join(ROOT, 'tools/parcours/voice-plan.json'), 'utf8'));
  const recorded = JSON.parse(readFileSync(join(ROOT, 'audio/parcours/manifest.json'), 'utf8'));
  const main = JSON.parse(readFileSync(join(ROOT, 'audio/manifest.json'), 'utf8'));
  const planned = new Map(plan.clips.map(c => [c.key, c]));
  const all = new Set([...fableKeys(fable), ...albumKeys(fable), fable.original.a]);
  for (const k of all) if (!k.startsWith('P:robin')) assert.ok(planned.has(k) || recorded[k] || main[k], `${k} planned or recorded`);
  const fresh = [...all].filter(k => !recorded[k] && !main[k]);
  assert.ok(fresh.every(k => !k.startsWith('R')), 'no new reading-voice clip (captions reuse what she read)');
  const chars = fresh.reduce((t, k) => t + planned.get(k).text.length, 0);
  assert.ok(chars <= 13000, `${chars} characters`);
  for (const a of Object.values(ART[fable.id].pages).concat(ART[fable.id].cover)) {
    assert.ok(existsSync(join(ROOT, a.bg)) && existsSync(join(ROOT, a.fg)), a.fg);
    assert.ok(!/<text|mickey|donald|olaf/i.test(readFileSync(join(ROOT, a.fg), 'utf8')), 'no text, no licensed character in ' + a.fg);
  }
});
