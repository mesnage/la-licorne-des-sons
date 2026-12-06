// node --test tools/parcours/stories.test.mjs — the told layer as the game uses it: Les Fables enchantées (the only
// stories since 6 Dec 2026), with the words of the day and the home activities of tools/parcours/stories_v2.py
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMission } from '../../js/parcours/session.js';
import { keysIn, missionNeeds } from '../../js/parcours/voicecheck.js';

const content = JSON.parse(readFileSync(new URL('../../content/parcours/parcours-v3.json', import.meta.url)));
const words = s => s.split(/\s+/).filter(t => /\w/.test(t));

test('every mission carries its hook, its question type and a narration of 30-55 words with Paillette', () => {
  for (const m of content.missions) {
    assert.ok(typeof m.hook === 'string' && m.hook.length > 10, 'hook ' + m.day);
    assert.ok(['literal', 'inference', 'vocabulary'].includes(m.qtype), 'qtype ' + m.day);
    // (the fable's last mission says La Fontaine's moral inside its narration, M100: not counted)
    const n = words(m.narr.t).length - (m.moral?.at === 'narr' ? words(m.moral.t).length : 0);
    assert.ok(n >= 30 && n <= 55, `D${m.day} narration has ${n} words`);
    // a story that ends on its sound (« … et son Lumi chante : /on/ ! ») is split: the sound is its own recording
    assert.ok(!/\/[^/\s]{1,5}\//.test(m.narr.t) || m.day <= 30 || m.narr.a.some(k => /^(P:robin:|RP:)/.test(k)), 'sound notation only where the voice is split ' + m.day);
  }
  assert.ok(content.missions.filter(m => m.qtype === 'inference').length >= 30, 'at least 30 % inference questions');
  assert.ok(content.missions.filter(m => m.narr.t.includes('Paillette')).length >= 80, 'Paillette in at least 80 stories');
});

test('worlds carry their name, landmark and story spine, on the painted habitats', () => {
  assert.deepEqual(content.worlds.map(w => w.habitat), ['meadow', 'forest', 'jungle', 'ice', 'beach', 'peluches', 'fairy']);
  for (const w of content.worlds) {
    for (const k of ['name', 'landmark', 'spine']) assert.ok(typeof w[k] === 'string' && w[k].length > 3, `world ${w.n} ${k}`);
  }
  assert.equal(content.worlds[5].name, 'La Bibliothèque des peluches');
});

test('story answers have a picture each in worlds 1-2, three different ones, and the answer is not given away', () => {
  for (const m of content.missions.filter(x => x.world <= 2)) {
    const pics = m.options.map(o => o.pic);
    assert.ok(pics.every(Boolean), 'pictures ' + m.day);
    assert.equal(new Set(pics).size, 3, 'different pictures ' + m.day);
    for (const seed of [1, 2]) {
      const step = buildMission(content, m.day, {}, { seed }).steps.find(s => s.fmt === 'STORY');
      assert.deepEqual(new Set(step.options.map(o => o.pic)), new Set(pics), 'the step shows the pictures ' + m.day);
      assert.ok(step.options.every(o => o.label && typeof o.audio === 'string'), 'heard before chosen ' + m.day);
    }
  }
  // no picture strategy: a picture that recurs is right in at most two thirds of its choices
  const seen = new Map(), right = new Map();
  for (const m of content.missions.filter(x => x.world <= 2)) {
    for (const o of m.options) { seen.set(o.pic, (seen.get(o.pic) || 0) + 1); if (o.ok) right.set(o.pic, (right.get(o.pic) || 0) + 1); }
  }
  for (const [pic, n] of seen) if (n >= 3) assert.ok((right.get(pic) || 0) * 3 <= n * 2, `${pic} right ${right.get(pic)} of ${n}`);
});

test('story options never repeat and are short enough to hold in mind', () => {
  for (const m of content.missions) {
    assert.equal(new Set(m.options.map(o => o.t.toLowerCase())).size, 3, 'options ' + m.day);
    assert.equal(m.options.filter(o => o.ok).length, 1, 'one answer ' + m.day);
    assert.ok(m.options.every(o => words(o.t).length <= 6), 'short options ' + m.day);
  }
});

test('the word of the day is shown with its picture and definition, and comes back the next day', () => {
  const pics = content.missions.map(m => m.vocab.pic);
  assert.equal(new Set(pics).size, pics.length, 'one picture per word of the day');
  for (const m of content.missions) {
    assert.ok(m.vocab.w && m.vocab.def && m.vocab.pic && m.vocab.a && m.vocab.wa, 'vocab ' + m.day);
    const { steps } = buildMission(content, m.day, {}, { seed: 3 });
    const shown = steps.find(s => s.fmt === 'VOCAB');
    assert.equal(shown?.vocab.w, m.vocab.w, 'today\'s word ' + m.day);
    if (m.day === 1) continue;
    for (const seed of [1, 2, 3]) {
      const s = buildMission(content, m.day, {}, { seed }).steps;
      const recall = s.find(x => x.fmt === 'VOCABR');
      const prev = content.missions[m.day - 2].vocab;
      assert.equal(recall?.vocab.w, prev.w, `D${m.day} recalls yesterday's word (seed ${seed})`);
      assert.equal(new Set(recall.options.map(o => o.pic)).size, 3, 'three pictures ' + m.day);
      assert.equal(recall.options.find(o => o.id === 'ok').pic, prev.pic);
      // nothing the child cannot play yet: every clip of the step is one the mission already waits for
      const need = missionNeeds(content, m.day);
      for (const k of keysIn(recall)) assert.ok(need.has(k), `D${m.day} recall plays ${k}`);
    }
  }
});

test('the welcome line presents Paillette: the narrator never speaks as her', () => {
  const t = content.captions[content.prompts.welcome];
  assert.ok(t.startsWith('Voici Paillette'), t);
  for (const m of content.missions) {
    const said = [m.narr.t, m.q.t, ...m.options.map(o => o.t)].join(' ').replace(/«[^»]*»/g, '');
    assert.ok(!/(?<!\p{L})(je|me|moi|mon|ma|mes|nous)(?!\p{L})|(?<!\p{L})[jm]['’]/iu.test(said), 'first person in D' + m.day);
  }
});
