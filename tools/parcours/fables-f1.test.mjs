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
  assert.equal(recapFor(c, { done: done([21, 22, 23], now - 5 * DAY), minutes: { '2026-12-09': 4 } }, 24, { now }), null, 'played yesterday (a revision): no recap');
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
    assert.equal(ep.narr.a.at(-1), m.a, `fable ${f.n}: the last episode ends on the moral`);
    assert.ok(!Object.entries(f.episodes).some(([d, e]) => Number(d) !== f.unlock && e.moral), 'only on the last day');
    const list = bedtime(f);
    assert.ok(list.indexOf(m.a) < list.indexOf(f.album.question.a));
    assert.deepEqual(albumPages(f).at(-1).told.map(t => t.a), [m.a, f.album.question.a]);
  }
});
