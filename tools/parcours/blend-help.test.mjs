import test from 'node:test';
import assert from 'node:assert/strict';
import { helpTiles, helpParts, HELP_GAP } from '../../js/parcours/blend-help.js';
test('approved syllables replace the slow reconstructed Lili and lilala help', () => {
  for (const [t, keys] of [['Lili', ['SY:li','SY:li']], ['lilala', ['SY:li','SY:la','SY:la']]]) {
    const tiles = helpTiles({ t, tiles: [] });
    assert.equal(tiles.map(x => x.g).join(''), t);
    assert.deepEqual(tiles.map(x => x.s), keys);
    assert.equal(helpParts(tiles).filter(x => x === HELP_GAP).length, keys.length - 1);
  }
});
test('other words keep authored chunks and silent letters are silent', () => {
  const tiles = [{g:'l',s:'P:robin:long:l'}, {g:'i',s:'P:robin:long:i'}, {g:'t',s:null}];
  assert.equal(helpTiles({t:'lit', tiles}), tiles);
  assert.deepEqual(helpParts(tiles), ['P:robin:long:l',50,'P:robin:long:i']);
});
