// Fables F1 (fix round 1, content & pedagogy: /home/claude/fables/r1/PLAN-C.md, notes in C-NOTES.md): the reading layer
// is protected (a fable's line never pushes out the day's grapheme word, never joins an unrelated « Je relis » text),
// the fables' own words of the day, Nina drawn as a cicada, revisions that open on the fable's page, the recap after a
// break, album pages that open episode by episode, album « more » lines, short tellings and the « œu » note.
//   node --test tools/parcours/fables-f1.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyStories, albums, albumPages, openPages, recapFor, fableRevision, fableKeys, albumKeys, bedtime, RECAP_GAP_DAYS } from '../../js/parcours/fables.js';
import { buildMission } from '../../js/parcours/session.js';
import { buildRevision } from '../../js/parcours/revision.js';
import { fableGraphemeProblems } from './session_check.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const load = () => JSON.parse(readFileSync(join(ROOT, 'content/parcours/parcours-v3.json'), 'utf8'));
const fabled = () => { const c = load(); applyStories(c, 'fables', { usable: () => true }); return c; };
const DAY = 86400000;
const done = (days, at) => Object.fromEntries(days.map(d => [d, { at }]));

test('a new sound from 31 keeps a scored word with its grapheme in the Fables layer, on every seed', () => {
  assert.deepEqual(fableGraphemeProblems(fabled(), [1, 2, 3, 4]), []);
});

test('the fable lines stay out of the mission\'s own « Je relis » text (M48, M97, M98)', () => {
  const c = fabled();
  for (const d of [48, 97, 98]) {
    for (const seed of [1, 2, 3]) {
      const st = buildMission(c, d, {}, { seed }).steps.find(s => s.fmt === 'REREAD');
      if (!st) continue;
      const fableLines = c.missions[d - 1].story.filter(x => x.fable).map(x => x.t);
      assert.ok(fableLines.length, `M${d} has a fable line`);
      for (const p of st.pages) assert.ok(!fableLines.includes(p.t), `M${d}: « ${p.t} » is not in the reread text`);
    }
  }
});

test('the « œu » note is heard right before the sentence that reads « bœuf » (M92, Fables)', () => {
  const c = fabled();
  for (const seed of [1, 2, 3]) {
    const steps = buildMission(c, 92, {}, { seed }).steps;
    const at = steps.findIndex(s => /bœuf/.test(s.sentence?.t || ''));
    assert.ok(at > 0, 'the bœuf sentence is read');
    assert.equal(steps[at - 1].fmt, 'MODEL'); assert.ok(steps[at - 1].note, 'the note comes just before');
    assert.match(c.missions[91].note.t, /peur/);
  }
  // and in a later revision that reads « bœuf », before that item
  const rev = [92, 93, 94, 95, 96].flatMap(d => [1, 2].map(n => buildRevision(c, d, n, {}, { seed: 1 })));
  const withBoeuf = rev.filter(r => r.steps.some(s => /bœuf/i.test(s.sentence?.t || s.word?.t || '')));
  for (const r of withBoeuf) {
    const at = r.steps.findIndex(s => /bœuf/i.test(s.sentence?.t || s.word?.t || ''));
    assert.ok(r.steps[at - 1]?.note, `revision ${r.day}.${r.rev}: the note before « bœuf »`);
  }
});

test('the fables\' own words of the day replace the Paillette word on their mission only (Fables layer)', () => {
  const plain = load(), c = fabled();
  assert.equal(plain.missions[17].vocab.w, 'un piquant');
  assert.equal(c.missions[17].vocab.w, 'des provisions');
  assert.match(c.missions[17].vocab.a, /^PFV:018/);
  assert.equal(c.missions[75].vocab.w, 'flatter');
  assert.equal(c.missions[92].vocab.w, 'se gonfler');
  // tomorrow's recall asks about the fable's word
  const r = buildMission(c, 19, {}, { seed: 1 }).steps.find(s => s.fmt === 'VOCABR');
  assert.equal(r?.vocab.w, 'des provisions');
  applyStories(c, 'paillette');
  assert.equal(c.missions[17].vocab.w, 'un piquant');
});

test('Nina is the cicada wherever « Nina est sur le mur. » is read in the Fables layer, the owl again in Paillette', () => {
  const c = fabled();
  const scenes = c.missions.flatMap(m => m.story).filter(s => s.t === 'Nina est sur le mur.').map(s => s.scene?.ok);
  assert.ok(scenes.length >= 1);
  assert.ok(scenes.every(x => x.includes('🦗')), JSON.stringify(scenes));
  applyStories(c, 'paillette');
  assert.ok(c.missions.flatMap(m => m.story).filter(s => s.t === 'Nina est sur le mur.').every(s => s.scene.ok.includes('🦉')));
});

test('a revision opens and closes on its fable\'s page (Fables), on the world\'s Lumis otherwise', () => {
  const c = fabled();
  const r = fableRevision(c, 35);
  assert.match(r.open, /^PFR:04:open/); assert.match(r.close, /^PFR:04:close/);
  assert.match(c.fables[3].revision.open.t, /du lion et de Ratou/);
  for (const f of c.fables) for (const k of ['open', 'close']) assert.ok(fableKeys(f).has(f.revision[k].a));
  applyStories(c, 'paillette');
  assert.equal(fableRevision(c, 35), null);
});

test('the recap: after two days away, the previous episode is heard again before the next one', () => {
  const c = fabled(), now = new Date(2026, 11, 10, 17).getTime();
  const p = { done: done([21, 22, 23], now - 3 * DAY) };
  const r = recapFor(c, p, 24, { now });
  assert.equal(r.day, 23);
  assert.equal(r.tale, c.fables[2].episodes[23].tale.a);
  assert.equal(recapFor(c, { done: done([21, 22, 23], now - DAY) }, 24, { now }), null, 'one day: no recap');
  assert.equal(recapFor(c, { done: done([20], now - 5 * DAY) }, 21, { now }), null, 'first episode of a fable: no recap');
  assert.equal(recapFor(c, { done: done([21, 22, 23, 24], now - 5 * DAY) }, 24, { now }), null, 'a replay: no recap');
  // round 2 (alpha r2 bug 3): a revision or an « Entraînement » round yesterday counts minutes, not an episode heard
  assert.ok(recapFor(c, { done: done([21, 22, 23], now - 5 * DAY), minutes: { '2026-12-09': 4 } }, 24, { now }), 'a revision / training yesterday: the recap still plays');
  const replayed = done([21, 22, 23], now - 5 * DAY); replayed[22].last = { at: now - DAY };
  assert.equal(recapFor(c, { done: replayed }, 24, { now }), null, 'an episode replayed yesterday: no recap');
  assert.ok(RECAP_GAP_DAYS === 2 && c.prompts.fable_recap, 'the recap line exists');
  applyStories(c, 'paillette');
  assert.equal(recapFor(c, p, 24, { now }), null, 'Paillette layer: no recap');
});

test('album pages open as their episodes are played; the whole album, its question and its stone wait for day 10', () => {
  const c = fabled(), f = c.fables[2];   // Le Loup et le Chien, 21-30
  const p = { done: done([21, 22, 23], 1) };
  assert.deepEqual([...openPages(f, p)], [0, 1]);   // p1 [21], p2 [22, 23]
  const a = albums(c, p).find(x => x.id === f.id);
  assert.equal(a.open, false); assert.equal(a.readable, true); assert.equal(a.pagesOpen, 2);
  const pages = albumPages(f, f.art, { profile: p });
  assert.deepEqual(pages.filter(x => x.kind === 'page').map(x => x.locked), [false, false, true, true, true, true, true]);
  assert.equal(pages.at(-1).locked, true);
  const all = albumPages(f, f.art, { profile: { done: done([...Array(10)].map((_, i) => 21 + i), 1) } });
  assert.ok(all.every(x => !x.locked));
  assert.ok(albumPages(f).every(x => !x.locked), 'no profile (print, bedtime): nothing locked');
});

test('albums: a second line on pages of fables 7-10, short tellings, the « œu » hint in album 10', () => {
  const c = load();
  for (const f of c.fables.filter(x => x.n >= 7)) assert.ok(f.album.pages.filter(p => p.more?.length).length >= 2, `album ${f.n}: second lines`);
  for (const n of [3, 6, 7, 10]) assert.ok(c.fables[n - 1].album.pages.some(p => p.short?.a), `album ${n}: short tellings`);
  const f10 = c.fables[9], hint = f10.album.pages.find(p => p.hint);
  assert.match(hint.caption.t, /bœuf/); assert.match(hint.hint.t, /peur/);
  for (const f of c.fables) {
    const keys = albumKeys(f);
    for (const p of f.album.pages) for (const x of [...(p.more || []), p.short].filter(Boolean)) assert.ok(keys.has(x.a));
    const list = bedtime(f);
    for (const p of f.album.pages.filter(p => p.short)) assert.ok(list.includes(p.short.a), 'bedtime tells the short version');
  }
  assert.match(f10.album.question.t, /comme quelqu'un d'autre/);
});

test('owner (4 Dec): La Fontaine\'s own moral closes each fable (last episode, album before the question, bedtime)', () => {
  const c = load();
  for (const f of c.fables) {
    const flat = f.original.t.replace(/\s+/g, ' ');
    const m = f.album.moral, ep = f.episodes[f.unlock];
    assert.ok(m?.a && /^PFM:/.test(m.a), `fable ${f.n}: moral clip`);
    const quote = m.t.match(/« (.*?)(…)? »$/)[1];
    assert.ok(flat.includes(quote), `fable ${f.n}: « ${quote} » is La Fontaine's exact words`);
    // round 2: said after the story question (`at: 'after'`, not in the narration: it gave answers away in M20, M70),
    // or inside the M100 narration before its own closing line (`at: 'narr'`)
    assert.equal(ep.moral?.a, m.a, `fable ${f.n}: the last episode carries the moral`);
    if (ep.moral.at === 'narr') assert.deepEqual(ep.narr.a.slice(-2), [m.a, ep.ending.a], `fable ${f.n}: moral, then the closing line`);
    else assert.ok(!ep.narr.a.includes(m.a), `fable ${f.n}: the moral is not in the narration`);
    assert.ok(Array.isArray(m.verses) && m.verses.length && m.by && !m.by.includes('«') && m.title, `fable ${f.n}: verses, attribution, title`);
    assert.ok(!Object.entries(f.episodes).some(([d, e]) => Number(d) !== f.unlock && e.moral), 'only on the last day');
    const list = bedtime(f);
    assert.ok(list.indexOf(m.a) < list.indexOf(f.album.question.a));
    assert.deepEqual(albumPages(f).filter(p => !p.epilogue).at(-1).told.map(t => t.a), [m.a, f.album.question.a]);
  }
});

test('round 2: album 10 ends on the Grand Livre after the question; bedtime keeps the same order', () => {
  const f = load().fables.find(x => x.n === 10);
  const pages = albumPages(f);
  assert.equal(pages.at(-1).epilogue, true);
  assert.equal(pages.at(-2).kind, 'question');
  const list = bedtime(f), epi = f.album.pages.find(p => p.epilogue);
  assert.ok(list.indexOf(f.album.question.a) < list.indexOf((epi.short || f.episodes[epi.episodes[0]].tale).a));
});

test('round 2: the morals of fables 1, 4, 6, 7 and 10 (editor r2 § 4)', () => {
  const by = Object.fromEntries(load().fables.map(f => [f.n, f.album.moral]));
  assert.match(by[1].t, /^Et La Fontaine nous dit :/);
  assert.match(by[4].t, /^Et La Fontaine nous dit :/);
  assert.match(by[6].t, /^Et La Fontaine, lui, trouve que le renard a bien fait de ne pas se plaindre :/);
  assert.equal(by[7].t, 'Et chez La Fontaine, le roseau dit : « Je plie, et ne romps pas. »');
  assert.equal(by[10].verses.at(-1), 'Tout marquis veut avoir des pages.');
  assert.match(by[10].t, /^Et pour la grenouille qui voulait être aussi grosse que le bœuf, La Fontaine conclut :/);
  assert.deepEqual([2, 3, 5, 7].map(n => by[n].isMoral), [false, false, false, false]);
});

test('round 2: the STORY step of a fable\'s last mission carries the moral; the Paillette layer has none; picStyle', () => {
  const c = load();
  applyStories(c, 'fables', { usable: () => true });
  const st = buildMission(c, 20, {}, { seed: 1 }).steps.find(s => s.fmt === 'STORY');
  assert.equal(st.moral?.a, 'PFM:02');
  assert.equal(st.moral.at, 'after');
  assert.ok(!st.narr.a.includes('PFM:02'));
  assert.equal(buildMission(c, 2, {}, { seed: 1 }).steps.find(s => s.fmt === 'STORY').picStyle, 'emoji');
  applyStories(c, 'paillette');
  assert.equal(c.missions[19].moral, undefined);
  assert.equal(c.missions[1].picStyle, undefined);
  assert.equal(buildMission(c, 20, {}, { seed: 1 }).steps.find(s => s.fmt === 'STORY').moral, undefined);
});
