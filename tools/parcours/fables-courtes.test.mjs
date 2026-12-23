import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const books = JSON.parse(read('./fables/courtes.json'));
const game = JSON.parse(read('../../content/parcours/parcours-v3.json'));
const page = read('../../docs/fables-courtes.html');

test('short fables match all ten units with two choices and no recurring side characters', () => {
  assert.equal(books.length, 10);
  books.forEach(({ id, cast, episodes }, i) => {
    assert.equal(id, game.fables[i].id);
    assert.ok(cast.length >= 1 && cast.length <= 2);
    assert.equal(episodes.length, 10);
    episodes.forEach(({ day, tale, question, correct, other }, j) => {
      assert.equal(day, 10*i + j + 1);
      assert.ok(tale.split(/\s+/).length <= [18,20,23,25,30][Math.floor(i/2)], 'mission ' + day);
      assert.ok(question.endsWith('?') && correct && other && correct !== other);
      assert.doesNotMatch([tale, question, correct, other].join(' '), /\b(Paillette|Momo|Lili|Lola|Ali|Lara|Rémi|Lulu|Ratou|Filou|Pacha|Sami|Margot|Biquette|Loulou|Nina|Fifi)\b/);
      assert.ok(page.includes('id="m'+day+'"') && page.includes('<p>'+tale+'</p>') && page.includes('<b>'+question+'</b>'));
      assert.ok(page.includes('<span>✓ '+correct+'</span> <span>'+other+'</span>'));
    });
  });
});
