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
// teaching steps and the story ritual are part of every mission, not exercise formats
const RITUAL = new Set(['HOOK', 'MODEL', 'F3', 'STORY', 'VOCAB', 'VOCABR', 'BOOK', 'HELDOUT']);

// review p2: one new thing a mission (M4, M7, M11 had two); each listening game and the held glide count as their own
// format; on the day of a new letter only a listening game (no reading) may be new
// review p3: held glides and syllables are one blending game (one instruction); invented words (F7) are the
// three-voice game (F5) on words that do not exist; et / est chosen in writing is a letter-card question (F1)
const novelty = s => (s.fmt === 'READ' ? 'F8' : s.fmt === 'F7' ? 'F5' : s.fmt === 'F2' ? 'F2:' + s.kind : s.fmt);
test('one new exercise format a mission at most; on a new letter day only a listening game may be new', () => {
  const first = new Map();
  for (let d = 1; d <= 30; d++) for (const seed of SEEDS)
    for (const s of buildMission(content, d, {}, { seed }).steps) if (!first.has(novelty(s))) first.set(novelty(s), d);
  const byDay = new Map();
  for (const [f, d] of first) if (!RITUAL.has(f) && d > 1) byDay.set(d, [...(byDay.get(d) || []), f]);
  for (const [d, fs] of byDay) {
    const m = content.missions[d - 1];
    assert.ok(fs.length <= 1, `mission ${d} brings ${fs}`);
    if (m.kind === 'NEW') assert.ok(fs.every(f => f.startsWith('F2:')), `mission ${d} teaches ${m.new} and brings ${fs}`);
  }
  assert.equal(first.get('F2:syllabes'), 1, 'syllable clapping on day 1 (review p3)');
  assert.equal(first.get('F5'), 5, 'three voices from mission 5');
  assert.equal(first.get('F2:dernier son'), 10, 'last sound in mission 10, not on the day of u');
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

test('missions 1-30: scenes change one word of the sentence; two or three curated blending items, each one clip', () => {
  for (let d = 1; d <= 30; d++) {
    const m = content.missions[d - 1];
    const st = buildMission(content, d, {}, { seed: 1 }).steps;
    for (const s of st.filter(x => x.fmt === 'F8P')) assert.ok(s.sentence.scene, `D${d} F8P without a scene`);
    const blend = st.filter(x => x.kind === 'fusion');
    assert.ok(blend.length >= 2 && blend.length <= 3, `D${d} blending items: ${blend.length}`);
    const models = new Set((m.model?.a ? [m.model.a].flat() : []));
    for (const b of blend) {
      const it = m.blend.items.find(x => x.t === b.options.find(o => o.id === 'ok') && x.t) || m.blend.items.find(x => x.parts[0] === b.parts[0]);
      assert.ok(it, `D${d} blending item not curated`);
      assert.deepEqual(b.parts, it.parts);
      assert.equal(it.parts.length, 1);
      assert.ok(/^RB:/.test(it.parts[0]), it.parts[0]);
      assert.equal(b.prompt, 'f2_fusion');   // one instruction for syllables and glides (review p3)
      assert.ok(!models.has(it.parts[0]), `D${d} blending replays the model's clip ${it.parts[0]}`);
      // a held glide: continuous sounds only (never p, t, k, b, d, g), never a schwa
      if (!it.syll) assert.ok(!/[ptkbdgq]|(^|~)e(~|-|$)/.test(it.spec), it.spec);
    }
  }
  assert.ok(!/dit tout doucement/.test(content.captions[content.prompts.f2_fusion]), 'the fusion instruction says « dit », heard « dis »');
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

test('review p2: e/é never side by side before the model of mission 20, which comes first in that mission', () => {
  for (let d = 19; d <= 20; d++) for (const seed of SEEDS) {
    const st = buildMission(content, d, {}, { seed }).steps;
    const model = st.findIndex(x => x.fmt === 'MODEL');
    st.forEach((s, i) => {
      if (s.fmt !== 'F1') return;
      const ids = s.options.map(o => o.id);
      if (d === 19 || i < model) assert.ok(!(ids.includes('e') && ids.includes('é')), `D${d} e/é together before the model`);
    });
  }
});

test('review p2: never three letter questions on the same three letters in a mission', () => {
  for (const seed of SEEDS) for (let d = 1; d <= 30; d++) {
    const n = new Map();
    for (const s of buildMission(content, d, {}, { seed }).steps.filter(x => x.fmt === 'F1' && !x.testout)) {
      const k = s.options.map(o => o.id).sort().join('|');
      n.set(k, (n.get(k) || 0) + 1);
      assert.ok(n.get(k) <= 2, `D${d} seed ${seed}: ${k} three times`);
    }
  }
});

test('review p2: yesterday\'s word is a riddle: the definition is said, the pictures are silent, the word comes after', () => {
  for (let d = 2; d <= 100; d++) {
    const r = buildMission(content, d, {}, { seed: 1 }).steps.find(s => s.fmt === 'VOCABR');
    if (!r) continue;
    assert.ok(r.vocab.ra && content.captions[r.vocab.ra], `D${d} riddle clip`);
    assert.ok(!content.captions[r.vocab.ra].includes(r.vocab.w), `D${d} the riddle says the word « ${r.vocab.w} »`);
    for (const o of r.options) assert.equal(o.audio, null, `D${d} a recall picture speaks`);
  }
});

test('review p2: missions 1-30 open with their own second line; a new letter has a bridge line before it appears', () => {
  const generic = new Set([content.prompts.frame_new, content.prompts.frame]);
  for (let d = 1; d <= 30; d++) {
    const m = content.missions[d - 1];
    assert.ok(!generic.has(m.frame), `D${d} generic second line`);
    if (m.kind === 'NEW') assert.ok(m.model.bridge?.a, `D${d} no bridge line`);
  }
});

test('review p2: p is read and heard by pieces (« pa | pi »), never alone; « commence par pa, comme papa ? »', () => {
  const alone = new Set(['p', 't', 'k', 'b', 'd', 'g'].map(x => 'P:robin:' + x));
  for (const d of [29, 30]) for (const seed of SEEDS) {
    const st = buildMission(content, d, {}, { seed }).steps;
    for (const s of st) {
      if (s.fmt === 'F3') s.word.tiles.forEach(t => assert.ok(!alone.has(t.s), `D${d} F3 « ${s.word.t} » plays ${t.s}`));
      if (s.fmt === 'F3' && s.word.t.includes('p')) assert.equal(s.prompt, 'f3_syl');
      if (s.fmt === 'F6') s.tiles.forEach(t => assert.ok(!alone.has(t.s), `D${d} F6 stone plays ${t.s}`));
      if (s.fmt === 'F1' && s.answer === 'p') assert.equal(s.prompt, 'f1_syl');
    }
  }
  const ask = buildMission(content, 29, {}, { seed: 1 }).steps.find(s => s.ask);
  assert.match(content.captions[ask.ask], /commence par pa, comme papa/);
});

test('review p2: u is never taught with « bisou » (it has the sound ou)', () => {
  for (const d of [12, 23]) assert.ok(!/bisou/.test(content.missions[d - 1].model.t), `D${d} bisou`);
  assert.ok(!/bisou/.test(content.missions[11].narr.t));
});

// ---------- review p3 (missions 1-30) ----------
const isReading = s => ['F4', 'F5', 'F7', 'F8', 'F8P', 'F9'].includes(s.fmt) || !!s.fw;
test('review p3: at most three new correspondences in any five missions of 1-30 (CSEN: two or three a week)', () => {
  const news = content.missions.slice(0, 30).filter(m => m.kind === 'NEW' || m.kind === 'FUNC').map(m => m.day);
  for (let a = 1; a <= 26; a += 5) assert.ok(news.filter(d => d >= a && d < a + 5).length <= 3, `missions ${a}-${a + 4}: ${news.filter(d => d >= a && d < a + 5)}`);
  assert.deepEqual(news, [1, 2, 3, 6, 7, 9, 11, 12, 15, 16, 18, 19, 21, 22, 24, 26, 29]);
});

test('review p3: at most three letter questions a mission; from mission 8, four scored reading items or more', () => {
  for (let d = 1; d <= 30; d++) for (const seed of SEEDS) {
    const st = buildMission(content, d, {}, { seed }).steps;
    const letters = st.filter(s => s.fmt === 'F1' && !s.fw && !s.testout).length;
    assert.ok(letters <= 3, `D${d} seed ${seed}: ${letters} letter questions`);
    if (d >= 8 && content.missions[d - 1].kind !== 'BOOK') {
      const reads = st.filter(s => s.scored && isReading(s)).length;
      assert.ok(reads >= 4, `D${d} seed ${seed}: ${reads} reading items`);
    }
  }
});

test('review p3: every new letter of 1-30 is blended on its day; the u and ou models are the words heard right', () => {
  const PH = { a: 'a', i: 'i', l: 'l', r: 'r', o: 'o', m: 'm', 'é': 'é', u: 'u', s: 's', f: 'f', n: 'n', ch: 'ch', ou: 'ou', v: 'v', p: 'p' };
  for (const m of content.missions.slice(0, 30).filter(x => x.kind === 'NEW' && PH[x.new])) {
    const ok = m.blend.items.some(it => it.spec.replace(/[~-]/g, ' ').split(' ').some(p => p.includes(PH[m.new])) || it.t.includes(PH[m.new]));
    assert.ok(ok, `D${m.day} blends nothing with ${m.new}`);
  }
  assert.ok(content.missions[11].model.a.flat().includes('RB:l~u~n'), 'u: the glide « lune »');
  assert.ok(content.missions[21].model.a.flat().includes('RB:ch~ou'), 'ou: the glide « chou »');
});

test('review p3: et and est are told apart in writing in mission 24, by the meaning of the phrase', () => {
  const m = content.missions[23];
  assert.equal(m.kind, 'FUNC');
  for (const seed of SEEDS) {
    const fw = buildMission(content, 24, {}, { seed }).steps.filter(s => s.fw);
    assert.ok(fw.length >= 2, 'two written choices');
    assert.deepEqual(new Set(fw.map(s => s.answer)), new Set(['et', 'est']));
    for (const s of fw) {
      assert.ok(s.options.some(o => o.id === 'et') && s.options.some(o => o.id === 'est'), 'et and est side by side');
      assert.ok(s.options.every(o => o.audio === null), 'the written words are silent');
      assert.ok(content.captions[s.sound], 'the phrase is recorded');
    }
  }
});

test('review p3: review sentences of 29-30 belong to the jungle (no Momo, no lama); mission 29 has 22 steps at most', () => {
  for (const d of [29, 30]) for (const seed of SEEDS) {
    const st = buildMission(content, d, {}, { seed }).steps;
    for (const s of st.filter(x => x.sentence)) assert.ok(!/Momo|lama|Lulu|Lili/.test(s.sentence.t), `D${d} reads « ${s.sentence.t} »`);
    if (d === 29) assert.ok(st.length <= 22, `D29 seed ${seed}: ${st.length} steps`);
  }
});

test('review p3: a wake-up letter question never shows a letter taught later in the mission', () => {
  for (let d = 2; d <= 30; d++) for (const seed of SEEDS) {
    const m = content.missions[d - 1];
    const later = Object.values(content.graphemes).filter(g => g.day === d).map(g => g.g);
    for (const s of buildMission(content, d, {}, { seed }).steps.filter(x => x.stop === 'warm' && x.fmt === 'F1' && !x.fw))
      assert.ok(!s.options.some(o => later.includes(o.id)), `D${d} wake-up shows ${later}`);
    void m;
  }
});
