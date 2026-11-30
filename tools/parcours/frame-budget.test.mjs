// node --test tools/parcours/frame-budget.test.mjs — the scene's automatic light mode (js/meadow/frame-budget.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { createFrameBudget, p95 } from '../../js/meadow/frame-budget.js';

const run = (gap, n, playing = true) => { const b = createFrameBudget(); let v; for (let i = 0; i < n; i++) v = b.feed(typeof gap === 'function' ? gap(i) : gap, playing); return v; };

test('a smooth device keeps the full scene', () => assert.equal(run(16.7, 400), 'full'));
test('an old tablet (p95 over 33 ms) switches to the light scene', () => assert.equal(run(i => (i % 4 === 0 ? 120 : 30), 200), 'lite'));
test('a few slow frames (under 5 %) do not', () => assert.equal(run(i => (i % 40 === 0 ? 200 : 16.7), 400), 'full'));
test('it waits five seconds of play; pauses and hidden-tab gaps do not count', () => {
  assert.equal(run(60, 50), 'watch');
  assert.equal(run(60, 400, false), 'watch');
  assert.equal(run(5000, 10), 'watch');
});
test('the verdict never changes afterwards', () => {
  const b = createFrameBudget();
  for (let i = 0; i < 400; i++) b.feed(16.7);
  for (let i = 0; i < 400; i++) b.feed(100);
  assert.equal(b.verdict, 'full');
  assert.equal(p95([1, 2, 3, 100]), 100);
});
