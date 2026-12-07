// I2 (Fables F1 merged): the album reader's pages (pages open with their episodes, La Fontaine's moral on its own page
// before the question) and the drawn crow of the fables' answers. node --test tools/parcours/fables-i2.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readerPages } from '../../js/parcours/album.js';
import { applyStories, artOf } from '../../js/parcours/fables.js';
import { drawnPics } from '../../js/parcours/fable-pics.js';

const content = JSON.parse(readFileSync(new URL('../../content/parcours/parcours-v3.json', import.meta.url)));
applyStories(content, 'fables');
const done = days => ({ done: Object.fromEntries(days.map(d => [d, { at: 1, firstOk: 1, scored: 1 }])) });

test('every album: cover, its pages, the moral, then the question; the moral page carries the PFM clip alone', () => {
  for (const f of content.fables) {
    f.art ??= artOf(content, f.id);
    const pages = readerPages(f);
    assert.equal(pages[0].kind, 'cover');
    // round 2: an epilogue page (album 10: the Grand Livre) comes after the question
    const main = pages.filter(p => !p.epilogue), epi = pages.filter(p => p.epilogue);
    assert.deepEqual(pages.slice(main.length).map(p => p.kind), epi.map(() => 'page'), f.id);
    assert.deepEqual(main.slice(-2).map(p => p.kind), ['moral', 'question'], f.id);
    assert.deepEqual(main.at(-2).told.map(t => t.a), [f.album.moral.a], f.id);
    assert.deepEqual(main.at(-1).told.map(t => t.a), [f.album.question.a], `${f.id}: the question page no longer repeats the moral`);
    assert.equal(pages.length, f.album.pages.length + 3);
  }
});

test('pages open with their episodes; the moral and the question wait for the last mission', () => {
  const f = content.fables.find(x => x.id === 'loup-chien');
  const first = f.days[0];
  const some = readerPages(f, { profile: done([first]) });
  const open = some.filter(p => p.kind === 'page' && !p.locked).map(p => p.n);
  assert.deepEqual(open, [1], 'only the first episode\'s page');
  assert.ok(some.at(-1).locked && some.at(-2).locked);
  const all = readerPages(f, { profile: done([...Array(10)].map((_, i) => first + i)) });
  assert.ok(all.every(p => !p.locked));
  assert.ok(readerPages(f, { profile: done([]), all: true }).every(p => !p.locked), 'adults\' test mode');
});

test('the crow of the fables is drawn where a fable names it, never elsewhere', () => {
  assert.notEqual(drawnPics('🐦', { fable: 'corbeau-renard' }), '🐦');
  assert.notEqual(drawnPics('🐦', { fable: 'renard-cigogne' }), '🐦');
  assert.equal(drawnPics('🐦', { fable: 'lievre-tortue' }), '🐦');
  assert.notEqual(drawnPics('🦩', { fable: 'renard-cigogne' }), '🦩', 'the stork is drawn');
});
