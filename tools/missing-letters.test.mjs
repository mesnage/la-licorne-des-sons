import assert from 'node:assert/strict';
import { LEVELS, WORDS, createRound } from '../js/missing-letters/model.js';
import { seededRandom } from '../js/random.js';

assert.equal(LEVELS.length, 3);
for (const item of WORDS) {
  assert.ok(item.index >= 0 && item.index < item.word.length);
  assert.equal(new Set([item.word[item.index], ...item.distractors]).size, 3);
  assert.ok(item.picture && item.label);
}
for (const level of LEVELS) {
  const positions = new Set();
  const random = seededRandom(level.id);
  for (let i = 0; i < 100; i++) {
    const words = createRound(level.id, random);
    assert.equal(words.length, level.words);
    assert.equal(new Set(words.map(item => item.word)).size, level.words);
    for (const item of words) {
      assert.equal(item.choices.length, 3);
      assert.equal(item.choices.filter(letter => letter === item.answer).length, 1);
      assert.equal(item.word.slice(0, item.index) + item.answer + item.word.slice(item.index + 1), item.word);
      assert.ok(level.id === 3 ? item.tier >= 2 : item.tier <= level.id);
      positions.add(item.choices.indexOf(item.answer));
    }
  }
  assert.equal(positions.size, 3, 'La bonne réponse change de place');
}
assert.throws(() => createRound(4), RangeError);
console.log('Missing letters: three levels, valid word completion and shuffled choices passed.');
