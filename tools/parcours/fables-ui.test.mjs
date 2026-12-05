/* UI F1 (fables round 1): the scene of each mission follows its fable (with the BIBLE's moves), the answer pictures of
 * the fables are the album's drawings (never an emoji too new for older iPads), the offline list stays ≤ 6 MB. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chapterHabitat, chapters } from '../../js/parcours/fables.js';
import { drawnPics, FABLE_PICS } from '../../js/parcours/fable-pics.js';
import { collectFiles } from './offline_files.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const content = JSON.parse(readFileSync(join(ROOT, 'content/parcours/parcours-v3.json'), 'utf8'));

test('each mission of Fables mode is set in its chapter, with the BIBLE\'s moves', () => {
  const want = { 1: 'meadow', 11: 'meadow', 14: 'meadow', 15: 'forest', 29: 'forest', 30: 'forest', 35: 'jungle', 41: 'ice', 44: 'ice', 45: 'fairy',
    49: 'fairy', 50: 'ice', 51: 'ice', 52: 'beach', 60: 'beach', 61: 'forest', 70: 'forest', 75: 'forest', 85: 'peluches', 90: 'peluches',
    91: 'meadow', 98: 'meadow', 99: 'fairy', 100: 'fairy' };
  for (const [d, h] of Object.entries(want)) assert.equal(chapterHabitat(content, Number(d)), h, `M${d}`);
  // every mission has a habitat the live world knows, and a chapter's first mission is in the chapter's own habitat (fables 2 and 6 begin elsewhere: summer meadow, snowy top)
  for (let d = 1; d <= 100; d++) assert.ok(['meadow', 'forest', 'jungle', 'beach', 'ice', 'peluches', 'fairy'].includes(chapterHabitat(content, d)), `M${d}`);
  for (const c of chapters(content)) if (!['renard-raisins', 'cigale-fourmi'].includes(c.id)) assert.equal(chapterHabitat(content, c.days[0]), c.habitat, c.id);
});

test('the fables\' answer pictures are drawn: the stork, the crow, the wing, Nina the cicada', () => {
  for (const e of ['🦩', '🐦‍⬛', '🪽', '🦗', '🦊', '🧀', '🏺', '🍽']) assert.ok(FABLE_PICS[e]?.startsWith('<svg'), e);
  assert.match(drawnPics('🍽️'), /^<svg/);                       // with the emoji-style selector
  assert.equal(drawnPics('😴'), '😴');                            // an emoji without a drawing stays
  assert.ok(!drawnPics('🦉🧱', { nina: true }).includes('🦉'));   // Nina is never an owl
  assert.equal(drawnPics('🌾', { fable: 'cigale-fourmi' }), '🌾'); // the reed only in its own fable
  for (const svg of Object.values(FABLE_PICS)) assert.ok(!/<text|filter|pattern|Gradient/.test(svg), 'flat drawings only');
  // no answer picture of a fable keeps an emoji newer than iPadOS 15 knows (Unicode 15: 🐦‍⬛, 🪽, 🫎, 🪿 …)
  const NEW = /\u{1F426}‍⬛|[\u{1FABD}\u{1FABF}\u{1FACE}\u{1FACF}\u{1FADA}\u{1FADB}\u{1FAE8}\u{1FA77}\u{1FA87}\u{1FA88}]/u;
  for (const f of content.fables) for (const [d, ep] of Object.entries(f.episodes)) for (const o of ep.options || []) {
    if (o.pic) assert.ok(!NEW.test(drawnPics(o.pic, { fable: f.id })), `M${d} ${o.pic}`);
  }
});

test('the offline list stays ≤ 6 MB: the 512 px install icons are left to the browser, the voice texts are kept', () => {
  const files = collectFiles();
  assert.ok(files.includes('audio/parcours/texts.json') && files.includes('assets/icons/icon-192.png') && files.includes('js/parcours/fable-pics.js'));
  assert.ok(!files.some(f => /icon(-maskable)?-512\.png$/.test(f)));
  const bytes = files.reduce((a, f) => a + readFileSync(join(ROOT, f)).length, 0);
  assert.ok(bytes <= 6e6, `${(bytes / 1e6).toFixed(2)} MB`);
});

// Round 2 (design r2 P1-2): a story question is all drawn or all emoji. The content holds the rule (C); this lists the
// questions that still mix, for the content developer, without failing (fable-pics.js canDraw).
test('story questions that still mix drawings and emoji (reported)', async t => {
  const { canDraw } = await import('../../js/parcours/fable-pics.js');
  const c = JSON.parse(readFileSync(join(ROOT, 'content/parcours/parcours-v3.json'), 'utf8'));
  const mixed = [];
  for (const f of c.fables || []) for (const [d, ep] of Object.entries(f.episodes || {})) {
    if (ep.picStyle === 'emoji') continue;
    const pics = (ep.options || []).map(o => o.pic || '');
    const drawn = pics.map(p => canDraw(p, { fable: f.id }) && [...p].some(ch => FABLE_PICS[ch]));
    if (drawn.some(Boolean) && !pics.every(p => canDraw(p, { fable: f.id }))) mixed.push(Number(d));
  }
  t.diagnostic(`mixed story questions: ${mixed.length} (${mixed.join(', ')})`);
  assert.ok(Array.isArray(mixed));
});
