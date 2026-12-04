// node --test tools/parcours/map.test.mjs — the path as the child sees it (UX r1 plan: worlds, stones, test mode)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { worldModel, currentWorld, letterOf, thumb, panorama } from '../../js/parcours/map.js';
import { onDoors, region } from '../../js/parcours/layout.js';

const content = JSON.parse(readFileSync(new URL('../../content/parcours/parcours-v3.json', import.meta.url)));
const done = n => ({ done: Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, { at: 1 }])) });
const root = new URL('../../', import.meta.url);

test('seven worlds, one stone per mission in order, 14 stones (16 for the castle), each world ends with its book', () => {
  const m = worldModel(content, {}, { next: 1 });
  assert.equal(m.length, 7);
  assert.deepEqual(m.map(w => w.total), [14, 14, 14, 14, 14, 14, 16]);
  assert.deepEqual(m.flatMap(w => w.stones.map(s => s.day)), Array.from({ length: 100 }, (_, i) => i + 1));
  for (const w of m) assert.equal(w.stones.at(-1).kind, 'BOOK', `world ${w.n}`);
  assert.equal(m[0].lumis.total, 8, 'the eight Lumis of the meadow');
});

test('Paillette stands on the next mission; done stones keep their letter; later worlds sleep', () => {
  const m = worldModel(content, done(17), { next: 18 });
  const w = currentWorld(m);
  assert.equal(w.n, 2);
  assert.equal(m.flatMap(x => x.stones).filter(s => s.status === 'current').map(s => s.day).join(), '18');
  assert.deepEqual(m.map(x => x.state), ['done', 'current', 'asleep', 'asleep', 'asleep', 'asleep', 'asleep']);
  assert.equal(w.done, 3);
  assert.equal(w.lumis.on, 2);
  assert.equal(w.stones[0].letter, 's');
  assert.equal(m[2].open, false);
  assert.ok(worldModel(content, done(17), { next: 18, open: true }).every(x => x.open), 'test mode opens every world');
});

test('every new sound with a single spelling shows it on its stone', () => {
  assert.equal(letterOf(content, content.missions[20]), 'ch');
  assert.equal(letterOf(content, content.missions[3]), null, 'practice missions show a picture');
  const m = worldModel(content, done(100), { next: 100 });
  assert.ok(m.every(w => w.state === 'done'));
  assert.equal(currentWorld(m).n, 7, 'everything finished: the castle');
  assert.equal(m.flatMap(w => w.stones).filter(s => s.status === 'current').length, 0);
});

test('the pictures of every world exist (thumbnail, grey thumbnail, panorama)', () => {
  for (const w of content.worlds) for (const f of [thumb(w.habitat), thumb(w.habitat, true), panorama(w.habitat)]) assert.ok(existsSync(new URL(f, root)), f);
});

test('scene pictures (F8P) stay on the doors at every size where doors fit (one answer place per stop)', () => {
  const step = { fmt: 'F8P', options: [{}, {}, {}] };
  assert.equal(region(step, 390, 844), 'top');
  assert.equal(region(step, 1024, 768), 'top');
  assert.equal(onDoors(step), true);
});

/* ---------- Fables mode: ten chapters of ten stones (owner, 3 Dec) ---------- */
import { chapterModel, chapterThumb } from '../../js/parcours/map.js';
test('ten chapters of ten stones, one per fable, the album stone after the tenth; the book missions keep their day', () => {
  const m = chapterModel(content, done(12), { next: 13 });
  assert.equal(m.length, 10);
  assert.deepEqual(m.map(c => c.total), Array(10).fill(10));
  assert.deepEqual(m.flatMap(c => c.stones.map(s => s.day)), Array.from({ length: 100 }, (_, i) => i + 1));
  assert.deepEqual(m.map(c => c.label), Array.from({ length: 10 }, (_, i) => `Fable ${i + 1}`));
  assert.equal(m[0].name, 'Le Lièvre et la Tortue');
  assert.deepEqual(m.map(c => c.state), ['done', 'current', ...Array(8).fill('asleep')]);
  assert.equal(currentWorld(m).n, 2);
  assert.deepEqual(m[0].album, { ready: true, open: true, unlock: 10 });
  assert.equal(m[1].album.open, false);
  assert.equal(m[1].stones[3].kind, 'BOOK', 'mission 14 is still the book of the meadow, inside fable 2');
  assert.deepEqual(m.flatMap(c => c.stones).filter(s => s.kind === 'BOOK').map(s => s.day), [14, 28, 42, 56, 70, 84, 100]);
  assert.ok(m.flatMap(c => c.stones).filter(s => s.chest).length === 20, 'a chest every five missions, two a fable');
  assert.ok(chapterModel(content, done(12), { next: 13, open: true }).every(c => c.open && (c.album.open === c.album.ready)), 'test mode');
});
test('each chapter has a picture (its album cover once drawn, else its habitat) and a grey copy', () => {
  for (const c of content.chapters) for (const f of [chapterThumb(c), chapterThumb(c, true), panorama(c.habitat)]) assert.ok(existsSync(new URL(f, root)), f);
  assert.match(chapterThumb(content.chapters[0]), /assets\/fables\/lievre-tortue\/vignette\.webp/);
});
