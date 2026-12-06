// Les Fables enchantées (pilot 3 Dec 2026, /home/claude/fables/PILOT-PLAN.md; ten fables: team/A-ARCHITECT.md), the
// game's only told layer since 6 Dec 2026 (the Paillette stories and the parents' switch were removed): « Le Lièvre et
// la Tortue » told over missions 1-10, its album, the bedtime story; the ten chapters (content.chapters) and the
// library. These tests check that every mission carries its fable's told layer (the build puts it there), that the
// voice guard asks for the fable's clips and no removed story clip, that the album reuses what she already read, and
// that every fable keeps the generic rules (no original autoplayed, art present).
//   node --test tools/parcours/fables.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyStories, fableKeys, albumKeys, albums, albumPages, bedtime, logEvent, pilotNumbers, artOf, chapters, toldOf, albumFiles, albumFilesToKeep, EVENTS, OBSERVATIONS } from '../../js/parcours/fables.js';
import { missionNeeds, keysIn } from '../../js/parcours/voicecheck.js';
import { buildMission } from '../../js/parcours/session.js';
import { buildRevision, revisionAudio } from '../../js/parcours/revision.js';
import { createStore, sanitize } from '../../js/parcours/store.js';
import { sessionProblems, scoredSignature, fableReadProblems } from './session_check.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const load = () => JSON.parse(readFileSync(join(ROOT, 'content/parcours/parcours-v3.json'), 'utf8'));
const content = load();
const fable = content.fables[0];
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];

test('the first fable, missions 1-10, the album opens at 10, eight pages, every episode told once', () => {
  assert.ok(content.fables.length >= 1);
  assert.equal(fable.id, 'lievre-tortue');
  assert.deepEqual(fable.days, [1, 10]);
  assert.equal(fable.unlock, 10);
  assert.deepEqual(Object.keys(fable.episodes).map(Number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(fable.album.pages.length, 8);
  assert.deepEqual(fable.album.pages.flatMap(p => p.episodes), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (const p of fable.album.pages) assert.ok(artOf(content, fable.id).pages[p.art], 'a picture for ' + p.art);
});

test('every mission tells its fable: the build put each episode into its mission (no swap, no other story)', () => {
  const c = load(), st = applyStories(c, { usable: () => true });
  assert.deepEqual(st[0], { id: 'lievre-tortue', title: 'Le Lièvre et la Tortue', active: true, ready: true, missing: 0 });
  for (const f of c.fables) for (const [d, e] of Object.entries(f.episodes)) {
    const m = c.missions[d - 1];
    assert.equal(m.fable, f.id, `M${d}`);
    for (const k of ['title', 'titleAudio', 'hook', 'hookAudio', 'frame', 'qtype']) assert.deepEqual(m[k], e[k], `M${d} ${k}`);
    for (const k of ['narr', 'q', 'options']) assert.deepEqual(m[k], e[k], `M${d} ${k}`);
    if (e.vocab) assert.deepEqual(m.vocab, e.vocab, `M${d} vocab`);
    if (e.bridge) assert.deepEqual(m.model.bridge, e.bridge, `M${d} bridge`);
  }
  assert.equal(c.missions[0].title, 'La page de la prairie');   // Fables F1: the title no longer names the answer
  assert.match(c.missions[9].narr.t, /Lola arrive la première/);
  assert.match(c.missions[12].narr.t, /Lili le lièvre|Nina|Fifi/);
  assert.ok(!/coccinelle/.test(JSON.stringify(c.missions.slice(0, 13).map(m => [m.narr, m.hook, m.q, m.options]))), 'no ladybird called Lili in 1-13');
  assert.equal(c.missions[2].model.bridge.t, "Le Lumi chante un son. Il s'écrit avec une lettre.", 'M3 bridge no longer speaks of the light thread');
  // nothing of the removed Paillette stories: every caption (and so every clip the voice plan asks for) is said by the
  // game (a clip may keep an older key when its recorded text is the fable's own, voice_build.py's reuse by text)
  const said = new Set([...keysIn(c), ...keysIn(JSON.parse(readFileSync(join(ROOT, 'content/parcours/training.json'), 'utf8')))]);
  const unused = Object.keys(c.captions).filter(k => !said.has(k) && !k.startsWith('P:robin:glide:'));
  assert.deepEqual(unused, [], 'captions of lines nothing says');
  const plan = JSON.parse(readFileSync(join(ROOT, 'tools/parcours/voice-plan.json'), 'utf8')).clips;
  assert.deepEqual(plan.filter(x => !said.has(x.key)).map(x => x.key), [], 'voice plan lines nothing says');
});

test('a fable clip not recorded yet keeps its mission waiting (voice guard); the parents see the fable\'s state', () => {
  const c = load(), key = fable.episodes['1'].tale.a;
  assert.ok(missionNeeds(c, 1).has(key), 'the voice guard asks for the fable\'s narration');
  const st = applyStories(c, { usable: k => k !== key });
  assert.equal(st[0].active, true); assert.equal(st[0].ready, false); assert.equal(st[0].missing, 1);
  assert.equal(c.missions[0].narr.a[0], key, 'the mission keeps its fable (no other story to fall back on)');
});

test('sessions of 1-14 tell the fable; the session rules hold (eight seeds)', () => {
  const f = load();
  applyStories(f);
  const story = buildMission(f, 1, {}, { seed: 1 }).steps.find(s => s.fmt === 'STORY');
  assert.match(story.narr.t, /Paillette trouve une page du Grand Livre/);
  assert.equal(buildMission(f, 1, {}, { seed: 1 }).steps.find(s => s.fmt === 'HOOK').hook.t, fable.episodes['1'].hook);
  for (let d = 1; d <= 14; d++) for (const seed of SEEDS) assert.ok(scoredSignature(buildMission(f, d, {}, { seed }).steps), `M${d} seed ${seed}`);
  assert.deepEqual(sessionProblems(f), []);
});

test('revisions of 1-14 say only what the missions said, and ask the fable\'s questions', () => {
  const f = load();
  applyStories(f);
  const qs = new Set(Object.values(fable.episodes).map(e => e.q.a));
  let fableQ = 0;
  for (let d = 1; d <= 14; d++) for (const n of [1, 2]) {
    const r = buildRevision(f, d, n, {}, { seed: 3 });
    const allowed = revisionAudio(f, d);
    for (const k of keysIn(r.steps)) if (!f.prompts || !Object.values(f.prompts).includes(k)) assert.ok(allowed.has(k), `R${n} of M${d} says ${k}`);
    fableQ += r.steps.filter(s => s.fmt === 'STORY' && qs.has(s.q?.a)).length;
    assert.ok(!r.steps.some(s => s.fmt === 'STORY' && !qs.has(s.q?.a) && !f.missions.some(m => m.q?.a === s.q?.a)), 'only the missions\' own questions');
  }
  assert.ok(fableQ >= 1, 'the revisions ask fable questions');
});

test('the album rereads what she read: captions are recordings of missions 1-10, told pages are the episodes\' clips', () => {
  const read = new Set();
  for (const m of content.missions.slice(0, 10)) keysIn([m.words.map(w => w.a), m.pseudo.map(w => w.a), m.story.map(s => s.a)], read);
  for (const p of fable.album.pages) {
    assert.ok(read.has(p.caption.a), `caption « ${p.caption.t} » (${p.caption.a}) was read in 1-10`);
    assert.ok(!p.told, 'the build does not repeat the told text in the album (offline size)');
    assert.deepEqual(toldOf(fable, p).map(t => t.a), p.episodes.map(d => fable.episodes[d].tale.a));
  }
  const pages = albumPages(fable, artOf(content, fable.id));
  assert.deepEqual(pages.map(p => p.kind), ['cover', ...Array(8).fill('page'), 'question']);
  assert.ok(pages.every(p => p.kind === 'question' || (p.art && p.art.bg && p.art.fg)), 'every page has its picture (content.chapters)');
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

test('no story switch any more: a new profile and an old save that chose the Paillette stories just play the fables', () => {
  const mem = new Map(), store = createStore({ getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)) });
  const p = store.createProfile({});
  assert.ok(!('stories' in p.settings));
  assert.deepEqual(p.fables, {});
  for (const stories of ['paillette', 'fables', 'n’importe quoi']) assert.ok(!('stories' in sanitize({ id: 'x', settings: { wheel: false, limit: 15, stories } }).settings), stories);
  const app = readFileSync(join(ROOT, 'js/parcours/app.js'), 'utf8'), parent = readFileSync(join(ROOT, 'js/parcours/parent.js'), 'utf8');
  assert.doesNotMatch(app + parent, /storyMode|setMode|p-stories-switch|data-stories/);
  // a mission begun with the Paillette stories resumes with its fable (syncToldLayer)
  assert.match(app, /sess\.stories === 'fables'/);
});

test('every new line of the pilot is in the voice plan for voice_build.py (dry run), one narrator', () => {
  const plan = JSON.parse(readFileSync(join(ROOT, 'tools/parcours/voice-plan.json'), 'utf8'));
  const recorded = JSON.parse(readFileSync(join(ROOT, 'audio/parcours/manifest.json'), 'utf8'));
  const main = JSON.parse(readFileSync(join(ROOT, 'audio/manifest.json'), 'utf8'));
  const planned = new Map(plan.clips.map(c => [c.key, c]));
  const all = new Set([...fableKeys(fable), ...albumKeys(fable), fable.original.a]);
  for (const k of all) if (!k.startsWith('P:robin')) assert.ok(planned.has(k) || recorded[k] || main[k], `${k} planned or recorded`);
  const fresh = [...all].filter(k => !recorded[k] && !main[k]);
  assert.ok(fresh.every(k => !k.startsWith('R')), 'no new reading-voice clip (captions reuse what she read)');
  const art = artOf(content, fable.id);
  for (const a of Object.values(art.pages).concat(art.cover)) {
    assert.ok(existsSync(join(ROOT, a.bg)) && existsSync(join(ROOT, a.fg)), a.fg);
    assert.ok(!/<text|mickey|donald|olaf/i.test(readFileSync(join(ROOT, a.fg), 'utf8')), 'no text, no licensed character in ' + a.fg);
  }
});

/* ---------- ten fables: chapters, library, generic rules (team step A) ---------- */
test('ten chapters of ten missions, in the owner\'s order, each with a known habitat; written fables are in content.fables', () => {
  const ch = chapters(content);
  assert.equal(ch.length, 10);
  assert.deepEqual(ch.map(c => c.days), Array.from({ length: 10 }, (_, i) => [i * 10 + 1, i * 10 + 10]));
  assert.deepEqual(ch.map(c => c.id), ['lievre-tortue', 'cigale-fourmi', 'loup-chien', 'lion-rat', 'rat-ville-champs', 'renard-raisins',
    'chene-roseau', 'corbeau-renard', 'renard-cigogne', 'grenouille-boeuf']);
  for (const c of ch) {
    assert.equal(c.unlock, c.days[1]);
    assert.ok(['meadow', 'forest', 'jungle', 'beach', 'ice', 'peluches', 'fairy'].includes(c.habitat), c.habitat);
    assert.equal(c.written, content.fables.some(f => f.id === c.id), c.id);
    if (c.thumb) for (const f of c.thumb) assert.ok(existsSync(join(ROOT, f)), f);
  }
  assert.ok(ch[0].thumb, 'the pilot has its cover thumbnail');
});

test('the library: ten albums, a written fable opens after its last mission, a fable to write is « bientôt »', () => {
  const list = albums(content, { done: { 10: { at: 1 } } });
  assert.equal(list.length, 10);
  assert.deepEqual(list.map(a => a.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(list[0].open, true);
  for (const a of list) if (!a.ready) { assert.equal(a.open, false, a.id); assert.equal(a.fable, null); }
  assert.ok(albums(content, {}, { all: true }).every(a => a.open === a.ready), 'test mode opens every written album, never an unwritten one');
});

test('every written fable: the original is never played by itself (not in the told layer, the album or the bedtime story)', () => {
  for (const f of content.fables) {
    const list = bedtime(f).filter(x => typeof x === 'string');
    assert.ok(!list.includes(f.original.a) && !albumKeys(f).has(f.original.a) && !fableKeys(f).has(f.original.a), f.id);
    // owner (4 Dec, F1): the moral is told once, quoted exactly, in its own clip (episode.moral / album.moral), never
    // inside an episode's tale or the album's other texts
    const strip = x => { const { moral, ...rest } = x; return rest; };
    const told = JSON.stringify(Object.values(f.episodes).map(e => ({ ...strip(e), narr: e.narr.a.slice(0, -1) }))) + JSON.stringify(strip(f.album));
    assert.ok(!told.includes(f.original.moral), `${f.id}: the moral is not told elsewhere`);
    for (const d of Object.keys(f.episodes).map(Number)) assert.ok(d >= f.days[0] && d <= f.days[1], `${f.id} episode ${d}`);
  }
});

test('a fable\'s own decoded lines are sentences of its mission, after the mission\'s own, marked `fable`', () => {
  const c = load();
  const marked = c.missions.filter(m => m.story.some(x => x.fable));
  assert.ok(marked.length >= 50, `${marked.length} missions with a fable line`);
  for (const m of marked) {
    const i = m.story.findIndex(x => x.fable);
    assert.ok(m.story.slice(i).every(x => x.fable), `M${m.day}: the fable's lines come last`);
    for (const x of m.story.filter(y => y.fable)) assert.ok(missionNeeds(c, m.day).has(x.a), `M${m.day}: the voice guard asks for « ${x.t} »`);
  }
  assert.ok(c.fables.every(f => Object.values(f.episodes).every(e => !e.more && !e.story)), 'stored once, in the missions');
});

test('team step I: album pictures are kept when the album opens, not installed; a fable line is stored once (`more`)', () => {
  const c = load();
  const f2 = chapters(c).find(x => x.n === 2);
  const files = albumFiles(c, f2.id);
  assert.ok(files.length >= 8 && files.some(f => f.endsWith('/cast.svg')) && files.some(f => /\/p1\.svg$/.test(f)), files.join(' '));
  // nothing before the album opens but the thumbnails of the chapters reached
  const none = albumFilesToKeep(c, { done: {} }, { next: 1 });
  assert.deepEqual(none, chapters(c)[0].thumb || []);
  const p = { done: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, { at: 1 }])) };
  const keep = new Set(albumFilesToKeep(c, p, { next: 21 }));
  for (const f of [...albumFiles(c, chapters(c)[0].id), ...files, ...(chapters(c)[2].thumb || [])]) assert.ok(keep.has(f), f);
  assert.ok(!albumFiles(c, chapters(c)[2].id).some(f => f.startsWith('assets/fables/') && keep.has(f)), 'album 3 waits for mission 30');
});

test('team step I: every fable\'s new line is read on its own day (12 seeds), the mission\'s first sentence stays, ≤ 22 steps', () => {
  const fabled = load();
  const seeds = Array.from({ length: 12 }, (_, i) => i + 1);
  assert.deepEqual(fableReadProblems(fabled, seeds), []);
  // the rule bites: without the mark the line comes last with a low priority and is cut on some days (26, 33, 96…)
  const unmarked = JSON.parse(JSON.stringify(fabled));
  delete unmarked._index;   // session.js's cached index (Maps) does not survive the copy
  unmarked.missions.forEach(m => (m.story || []).forEach(x => { delete x.fable; }));
  assert.ok(fableReadProblems(unmarked, [1, 2], fabled).some(x => /not read/.test(x)));
});
