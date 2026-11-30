// Review p1 rules (missions 1-30 mainly): one new thing per mission, review without rote recognition, curated
// blending, look-alike letters kept apart, stops heard only in syllables, the story opening every mission.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMission, FORMAT_FROM } from '../../js/parcours/session.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/parcours/parcours-v3.json')));
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const fmtOf = s => (s.fmt === 'F2' ? 'F2:' + (s.kind === 'fusion' ? 'fusion' : s.kind) : s.fmt);
// teaching steps and the story ritual are part of every mission, not exercise formats
const RITUAL = new Set(['HOOK', 'MODEL', 'F3', 'STORY', 'VOCAB', 'VOCABR', 'BOOK', 'HELDOUT']);

test('a new exercise format never comes on the day of a new letter, and at most two come on one day', () => {
  const first = new Map();
  for (let d = 1; d <= 30; d++) for (const seed of SEEDS)
    for (const s of buildMission(content, d, {}, { seed }).steps) if (!first.has(fmtOf(s))) first.set(fmtOf(s), d);
  const byDay = new Map();
  for (const [f, d] of first) if (!RITUAL.has(f) && d > 1) byDay.set(d, [...(byDay.get(d) || []), f]);
  for (const [d, fs] of byDay) {
    const m = content.missions[d - 1];
    assert.ok(m.kind !== 'NEW', `mission ${d} teaches ${m.new} and brings ${fs}`);
    assert.ok(fs.length <= 2, `mission ${d} brings ${fs}`);
  }
  for (const [f, d] of Object.entries(FORMAT_FROM)) if (first.has(f)) assert.ok(first.get(f) >= d, f);
});

test('a word is shown by picture (F4), and a sentence by scene (F8P), at most once in any five missions', () => {
  for (const seed of SEEDS.slice(0, 4)) {
    const lastWord = new Map(), lastSentence = new Map();
    for (const m of content.missions) {
      const st = buildMission(content, m.day, {}, { seed }).steps.filter(s => !s.retry);
      for (const s of st.filter(x => x.fmt === 'F4')) {
        const w = s.answer;
        if (lastWord.has(w)) assert.ok(m.day - lastWord.get(w) >= 5, `« ${w} » by picture on days ${lastWord.get(w)} and ${m.day} (seed ${seed})`);
        lastWord.set(w, m.day);
      }
      for (const s of st.filter(x => x.fmt === 'F8P')) {
        const t = s.sentence.t;
        if (lastSentence.has(t) && lastSentence.get(t) !== m.day) assert.ok(m.day - lastSentence.get(t) >= 5, `« ${t} » by scene on days ${lastSentence.get(t)} and ${m.day}`);
        lastSentence.set(t, m.day);
      }
    }
  }
});

test('missions 1-30: scenes change one word of the sentence, the blending item is the curated one, played as one clip', () => {
  for (let d = 1; d <= 30; d++) {
    const m = content.missions[d - 1];
    const st = buildMission(content, d, {}, { seed: 1 }).steps;
    for (const s of st.filter(x => x.fmt === 'F8P')) assert.ok(s.sentence.scene, `D${d} F8P without a scene`);
    const blend = st.filter(x => x.kind === 'fusion');
    assert.ok(blend.length === 1, `D${d} blending items: ${blend.length}`);
    const it = m.blend.items[0];
    assert.deepEqual(blend[0].parts, it.parts);
    assert.equal(it.parts.length, 1);
    assert.ok(/^RB:/.test(it.parts[0]), it.parts[0]);
    assert.equal(blend[0].prompt, it.syll ? 'f2_fusion_syll' : 'f2_fusion');
    // a held glide: continuous sounds only (never p, t, k, b, d, g)
    if (!it.syll) assert.ok(!/[ptkbdgq]/.test(it.spec), it.spec);
  }
});

test('look-alike letters (m/n, u/n) never side by side in missions 1-30; close sounds stay apart on their first day', () => {
  for (let d = 1; d <= 30; d++) for (const seed of SEEDS) {
    for (const s of buildMission(content, d, {}, { seed }).steps.filter(x => x.fmt === 'F1')) {
      const ids = s.options.map(o => o.id);
      assert.ok(!(ids.includes('m') && ids.includes('n')), `D${d} m/n together`);
      assert.ok(!(ids.includes('u') && ids.includes('n')), `D${d} u/n together`);
      if (d === 19 && s.answer === 'e') assert.ok(!ids.includes('é'), 'e/é on the day of e');
      if (d === 21 && s.answer === 'ch') assert.ok(!ids.includes('s'), 'ch/s on the day of ch');
    }
  }
});

test('a stop is never heard alone: its letter card says its syllable (« pa »)', () => {
  const stops = Object.values(content.graphemes).filter(g => g.stop);
  assert.ok(stops.some(g => g.g === 'p' && g.syl === 'SY:pa'));
  const alone = new Set(stops.map(g => g.s));
  for (const d of [29, 30, 31, 40]) for (const seed of SEEDS) {
    for (const s of buildMission(content, d, {}, { seed }).steps) {
      if (s.fmt === 'F1') { assert.ok(!alone.has(s.sound), `D${d} F1 plays ${s.sound}`); s.options.forEach(o => assert.ok(!alone.has(o.audio), `D${d} option ${o.audio}`)); }
    }
  }
});

test('every mission opens on its story: the hook is said first, then what the games are for', () => {
  for (const m of content.missions) {
    if (m.kind === 'CHECK') continue;
    const st = buildMission(content, m.day, {}, { seed: 1 }).steps;
    assert.equal(st[0].fmt, 'HOOK', 'D' + m.day);
    assert.ok(st[0].hook.a && st[0].frame, 'D' + m.day);
    assert.equal(st.at(-1).fmt === 'VOCAB' ? st.at(-2).fmt : st.at(-1).fmt, 'STORY');
  }
});

test('the word of the day is recalled among words already met, never among words still to come', () => {
  for (let d = 2; d <= 30; d++) {
    const r = buildMission(content, d, {}, { seed: 1 }).steps.find(s => s.fmt === 'VOCABR');
    if (!r) continue;
    const future = new Set(content.missions.slice(d - 1).map(m => m.vocab?.pic));
    for (const o of r.options) if (o.id !== 'ok') assert.ok(!future.has(o.pic), `D${d} recall shows ${o.pic}`);
  }
});
