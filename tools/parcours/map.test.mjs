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
