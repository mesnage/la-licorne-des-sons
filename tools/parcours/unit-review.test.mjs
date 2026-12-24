import { itemKey } from '../../js/parcours/revision.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildUnitReview, unitReady, recentReviews } from '../../js/parcours/unit-review.js';
import { sessionNeeds, usableClips } from '../../js/parcours/voicecheck.js';
import { check } from '../../js/parcours/session.js';

const read = path => JSON.parse(readFileSync(new URL('../../' + path, import.meta.url)));
const content = read('content/parcours/parcours-v3.json');
const main = read('audio/manifest.json'), parcours = read('audio/parcours/manifest.json');
const { files } = usableClips(content, { main: main.clips || main, parcours: parcours.clips || parcours, texts: read('audio/parcours/texts.json') });
const profile = { done: {}, rev: {} };
for (let d = 1; d <= 100; d++) {
  profile.done[d] = true;
  profile.rev[d] = { 1: 1, 2: 2 };
}

test('each fable unlocks independently after ten completed missions without revisions', () => {
  for (let unit = 1; unit <= 10; unit++) {
    const p = globalThis.structuredClone(profile);
    p.rev = {};
    assert.ok(buildUnitReview(content, unit, p, 1));
    delete p.done[unit * 10 - 4];
    assert.equal(buildUnitReview(content, unit, p, 1), null);
    assert.ok(unitReady(p, unit % 10 + 1));
  }
});

test('each round covers every mission twice with voiced, answerable questions', () => {
  const before = globalThis.structuredClone(profile);
  for (let unit = 1; unit <= 10; unit++) {
    const rounds = new Set();
    for (let seed = 1; seed <= 8; seed++) {
      const session = buildUnitReview(content, unit, profile, seed);
      assert.equal(session.kind, 'TRAINING');
      assert.equal(session.steps.length, 20);
      for (let day = unit * 10 - 9; day <= unit * 10; day++)
        assert.equal(session.steps.filter(s => s.sourceDay === day).length, 2);
      for (const step of session.steps)
        assert.equal(step.options.filter(o => check(step, o.id)).length, 1, step.fmt);
      assert.deepEqual([...sessionNeeds(content, session)].filter(k => !files.has(k)), []);
      rounds.add(JSON.stringify(session.steps.map(s => [s.sourceDay, s.fmt, s.answer])));
    }
    assert.ok(rounds.size > 1);
  }
  assert.deepEqual(profile, before);
});

test('home shows at most four unlocked fables by completion time', () => {
  const chapters = Array.from({ length: 10 }, (_, i) => ({ n: i + 1 }));
  assert.deepEqual(recentReviews({}, chapters), []);
  const p = globalThis.structuredClone(profile);
  p.done[7] = { at: 1000 };
  delete p.done[99];
  assert.deepEqual(recentReviews(p, chapters).map(c => c.n), [1, 9, 8, 7]);
});

test('a replay changes the targets themselves, not just their order', () => {
  for (let unit = 1; unit <= 10; unit++) {
    const first = buildUnitReview(content, unit, profile, 42);
    const seen = Object.fromEntries(first.steps.map(s => [itemKey(s), 1]));
    const replay = buildUnitReview(content, unit, profile, 43, seen);
    assert.ok(replay.steps.filter(s => !seen[itemKey(s)]).length >= 16);
    assert.deepEqual([...sessionNeeds(content, replay)].filter(k => !files.has(k)), []);
  }
});
