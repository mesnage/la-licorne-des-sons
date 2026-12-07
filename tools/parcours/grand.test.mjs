/* « Avec un grand » (owner, 6 Dec): five words of each mission, written by a grown-up and read aloud by the child.
 * Content (built from tools/parcours/content_grand.py, checked by validate.py too), the step that closes every mission
 * in both told layers, the saved marks and the card's helpers. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMission, childSteps } from '../../js/parcours/session.js';
import { stepSeconds } from '../../js/parcours/estimate.js';
import { keysIn, isOptional } from '../../js/parcours/voicecheck.js';
import { applyStories } from '../../js/parcours/fables.js';
import { sanitize, emptyProfile } from '../../js/parcours/store.js';
import { grandItems, grandSummary, wordClip, GRAND_TEXT } from '../../js/parcours/grand.js';

const load = () => JSON.parse(readFileSync(new URL('../../content/parcours/parcours-v3.json', import.meta.url)));
const content = load();
const low = s => String(s).toLowerCase();
const toks = t => low(t).split(/\s+/).filter(Boolean);
/** Each listed word of missions 1-d (its tiles), each word of their sentences: what she has read by mission d. */
function readBy(d) {
  const words = new Map(), said = new Set();
  for (const m of content.missions.slice(0, d)) {
    for (const w of m.words) if (!words.has(low(w.t))) words.set(low(w.t), w);
    for (const s of m.story) for (const t of s.tokens || []) said.add(low(String(t).replace(/\+$/, '')));
  }
  return { words, said };
}
const GROUP = { 'è': ['è', 'ê'], ai: ['ai', 'ei'], ain: ['ain', 'ein'], oin: ['oin', 'ien'], s_z: ['s_z', 'ss'], c_soft: ['c_soft', 'ç'], er_final: ['er_final', 'ez_final'] };

test('every mission has its card: five different items (missions 1-2: the letters taught)', () => {
  assert.equal(content.missions.length, 100);
  for (const m of content.missions) {
    const g = m.grand;
    assert.ok(g && Array.isArray(g.items), `D${m.day}: no card`);
    assert.ok(GRAND_TEXT[g.kind], `D${m.day}: kind ${g.kind}`);
    assert.equal(new Set(g.items.map(low)).size, g.items.length, `D${m.day}: an item twice`);
    if (m.day <= 2) { assert.equal(g.kind, 'lettres'); assert.deepEqual([...g.items].sort(), ['a', 'i'].slice(0, m.day).sort()); }
    else assert.equal(g.items.length, 5, `D${m.day}: ${g.items.length} items`);
    for (const t of g.items) assert.ok(!/[+]/.test(t) && t.trim() === t && t.length > 0, `D${m.day}: « ${t} »`);
  }
});

test('every word is decodable on its day and read by then (listed words: every tile taught; sentences: validate.py)', () => {
  for (const m of content.missions) {
    const { words, said } = readBy(m.day);
    for (const item of m.grand.items) for (const t of toks(item)) {
      const w = words.get(t), fw = content.functionWords[t];
      if (fw !== undefined && fw <= m.day) continue;   // a little word taught whole (« un » M36, before the sound un)
      if (w) {
        const late = w.tiles.filter(x => x.k && (content.skills[x.k] ?? 0) > m.day);
        assert.deepEqual(late.map(x => x.g), [], `D${m.day}: « ${t} » needs ${late.map(x => x.k)}`);
      } else if (fw !== undefined) assert.ok(fw <= m.day || said.has(t), `D${m.day}: little word « ${t} » from ${fw}`);
      else assert.ok(said.has(t), `D${m.day}: « ${t} » is not read in missions 1-${m.day}`);
    }
  }
});

test('the new grapheme first: a new sound\'s card opens on a word that has it', () => {
  let checked = 0;
  for (const m of content.missions) {
    if (m.kind !== 'NEW' || !m.new || m.day <= 2) continue;
    const first = m.grand.items[0];
    const { words } = readBy(m.day);
    if (m.new.startsWith('FW:')) { assert.ok(m.new.slice(3).split('/').includes(low(first)), `D${m.day}: ${first}`); checked++; continue; }
    if (m.new.startsWith('CL')) { assert.ok(m.words.some(w => low(w.t) === low(first)), `D${m.day}: ${first} is a word of the day`); checked++; continue; }
    const want = GROUP[m.new] || [m.new];
    const has = toks(first).some(t => (words.get(t)?.tiles || []).some(x => want.includes(x.k)));
    assert.ok(has, `D${m.day}: « ${first} » does not show ${m.new}`);
    checked++;
  }
  assert.ok(checked >= 45, `${checked} new sounds checked`);
});

test('a card does not repeat the previous one (missions 2-5 have four letters only), two names at most', () => {
  for (const m of content.missions.slice(1)) {
    const prev = new Set(content.missions[m.day - 2].grand.items.map(low));
    const again = m.grand.items.filter(t => prev.has(low(t)));
    if (m.day > 5) assert.deepEqual(again, [], `D${m.day} repeats ${again}`);
    assert.ok(m.grand.items.filter(t => /^\p{Lu}/u.test(t)).length <= 2, `D${m.day}: names ${m.grand.items}`);
  }
});

test('no held-out test word is ever written on a card', () => {
  const held = new Set(['H1', 'H7'].flatMap(k => [...content.heldout[k].real, ...content.heldout[k].invented]).map(low));
  for (const m of content.missions) for (const item of m.grand.items) for (const t of toks(item)) assert.ok(!held.has(t), `D${m.day}: ${t}`);
});

test('« Avec un grand » closes every mission, in both told layers, after the story and the word of the day', () => {
  const fabled = load();
  applyStories(fabled, 'fables', { usable: () => true });
  for (const c of [content, fabled]) for (const m of c.missions) for (const seed of [1, 7]) {
    const steps = buildMission(c, m.day, {}, { seed }).steps, last = steps.at(-1);
    assert.equal(last.fmt, 'GRAND', `D${m.day}`);
    assert.equal(steps.filter(s => s.fmt === 'GRAND').length, 1);
    assert.deepEqual(last.grand, c.missions[m.day - 1].grand);
    assert.equal(last.day, m.day);
    assert.equal(last.scored, false, 'never scored');
    assert.equal(childSteps(steps).length, steps.length - 1);
    const kid = childSteps(steps);
    if (m.kind !== 'CHECK') assert.ok(['STORY', 'VOCAB', 'BOOK'].includes(kid.at(-1).fmt) || kid.some(s => s.fmt === 'STORY'), `D${m.day}`);
    assert.equal(stepSeconds(c, last), 0, 'the grown-up\'s time is not in the mission\'s length');
  }
});

test('the card says nothing but its two optional lines: the five words are never spoken to her', () => {
  const step = buildMission(content, 40, {}, { seed: 1 }).steps.at(-1);
  assert.deepEqual([...keysIn(step)], [], 'no clip key inside the step');
  for (const k of ['grand_call', 'grand_done']) {
    const key = content.prompts[k];
    assert.ok(key && isOptional(content, key), `${k} is optional (never locks a mission)`);
    assert.ok(content.voiceOptional[key], `${k} has a recorded fallback`);
  }
  assert.equal(content.captions[content.prompts.grand_call], 'Maintenant, va chercher un grand ! Il va t\'écrire des mots, et tu vas les lire à voix haute.');
});

test('a parent\'s « Écouter » plays the word\'s own clip from the missions, or nothing', () => {
  assert.equal(wordClip(content, 12, 'mur'), content.missions[11].words.find(w => w.t === 'mur').a);
  assert.equal(wordClip(content, 96, 'les chats mangent'), null);
  assert.equal(wordClip(content, 3, 'mur'), null, 'never a word from a later mission');
});

test('marks: saved per mission, kept through sanitize, broken entries dropped', () => {
  const card = content.missions[11].grand;
  const items = grandItems(card, { items: [{ t: card.items[0], ok: true }, { t: card.items[1], ok: false }, { t: 'autre', ok: true }] });
  assert.deepEqual(items.map(x => x.ok), [true, false, null, null, null]);
  assert.equal(grandSummary(null), 'à faire');
  assert.equal(grandSummary({ done: true, items }), 'fait · 1 ✓ · 1 à revoir');
  assert.equal(grandSummary({ done: false, items: [] }), 'à faire (plus tard)');
  const p = { ...emptyProfile('k', '🦄'), grand: { 12: { at: 1, done: true, items }, x: { items: [] }, 13: null, 14: { done: true } } };
  assert.deepEqual(Object.keys(sanitize(p).grand), ['12']);
  assert.deepEqual(sanitize({ id: 'old', avatar: '🦄' }).grand, {}, 'an older save gets an empty map');
});
