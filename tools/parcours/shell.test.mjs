// node --test tools/parcours/shell.test.mjs — round 2 (L2) limits of the mission shell (js/parcours/app.js).
// The timings themselves are measured in a browser by tools/parcours/play3-browser.py.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../../js/parcours/app.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const num = name => Number(new RegExp(`${name} = (\\d+)`).exec(app)?.[1]);

test('no stop cards, no spoken stop labels, no « Étape n sur 6 », no final walk', () => {
  assert.ok(!/stopCard|p-stopcard|Étape \$\{/.test(app));
  assert.ok(!/prompts\['stop_'/.test(app), 'stop cues are never played');
  assert.ok(!/world\.moveTo\(STOPS\.length\)/.test(app), 'no empty final walk');
  assert.ok(num('OPENING_WORLD_WAIT') <= 2500 && num('OPENING_TITLE_WAIT') <= 3000);
  assert.ok(num('STOP_WALK_MAX') <= 3000);
});
test('a first miss: no tap lock and no full replay', () => {
  assert.ok(!/coolUntil/.test(app));
  assert.ok(!/prompts\.again\]\)\.then/.test(app));
  assert.match(app, /const target = retryTarget\(step\)/);
});
test('the next item\'s clips are preloaded', () => assert.match(app, /warm\(\[\.\.\.keysIn\(following/));
test('end screen and home: one child button, no text systems, setup in two taps', () => {
  for (const id of ['endSticker', 'endGems', 'endChestBar', 'endGrown', 'endHome"', 'homeProgress', 'homeMap', 'setupWheel', 'setupLimit', 'setupSchool'])
    assert.ok(!html.includes(`id="${id}`), id);
  assert.ok(!/10 minutes</.test(html.slice(html.indexOf('screenSetup'), html.indexOf('screenHome'))));
  // Fables pilot (3 Dec): a third tab, « Histoires » (the switch Fables / Paillette, the bedtime story, the original);
  // parent test B (M4): a fourth, « Suivi » (answers per day / week, minutes, activities, CSV)
  assert.equal((html.match(/data-ptab=/g) || []).length, 4, 'four parents\' tabs');
  assert.ok(html.includes('data-ptab="suivi"'), 'the « Suivi » tab');
});
