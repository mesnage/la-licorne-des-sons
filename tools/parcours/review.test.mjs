// Review p1 rules (missions 1-30 mainly): one new thing per mission, review without rote recognition, curated
// blending, look-alike letters kept apart, stops heard only in syllables, the story opening every mission.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMission, childSteps, FORMAT_FROM } from '../../js/parcours/session.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/parcours/parcours-v3.json')));
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
// review p5: the version of each held glide the game plays (glides-plan.json `source`: assembled file or Robin's TTS take)
const GPLAN = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/parcours/glides-plan.json')));
const GLIDE_SRC = Object.fromEntries(GPLAN.glides.map(g => [g.spec, g.source]));
const glideKey = spec => (GLIDE_SRC[spec] === 'tts' ? 'RB:' : 'P:robin:glide:') + spec;
// teaching steps and the story ritual are part of every mission, not exercise formats
const RITUAL = new Set(['HOOK', 'MODEL', 'F3', 'STORY', 'VOCAB', 'VOCABR', 'BOOK', 'HELDOUT']);

// review p2: one new thing a mission (M4, M7, M11 had two); each listening game and the held glide count as their own
// format; on the day of a new letter only a listening game (no reading) may be new
// review p3: held glides and syllables are one blending game (one instruction); invented words (F7) are the
// three-voice game (F5) on words that do not exist; et / est chosen in writing is a letter-card question (F1)
// review p5: a sentence read with three voices (F8, or read alone, READ) is the same game too (read, hear three voices,
// choose): the rhymes, a listening game, are what mission 8 brings (one block after a spoken example)
const novelty = s => (['READ', 'F8', 'F7'].includes(s.fmt) ? 'F5' : s.fmt === 'F2' ? 'F2:' + s.kind : s.fmt);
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
  // review p6: reading before spelling: three voices from mission 4, dictation from 5; the last sound waits for the day
  // of u (a listening game, the only novelty a new letter day may bring), so mission 10 brings nothing new
  assert.equal(first.get('F5'), 4, 'three voices from mission 4');
  assert.equal(first.get('F6'), 5, 'dictation from mission 5');
  assert.equal(first.get('F2:dernier son'), 12, 'last sound in mission 12');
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
      // review p4: syllables are Robin's recordings (RB:), held glides are assembled from the approved sounds
      // review p5: a glide plays the version chosen in glides-plan.json (assembled file or the Robin TTS take)
      const src = GLIDE_SRC[it.spec];
      assert.ok(it.syll ? /^RB:/.test(it.parts[0]) : it.parts[0] === (src === 'tts' ? 'RB:' : 'P:robin:glide:') + it.spec, it.parts[0]);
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
    const all = buildMission(content, m.day, {}, { seed: 1 }).steps, st = childSteps(all);
    assert.equal(all.at(-1).fmt, 'GRAND', 'D' + m.day + ': « Avec un grand » closes the mission');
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
      if (s.fmt === 'F3' && s.word.t.includes('p')) assert.equal(s.prompt, s.word.syl ? 'f3_syl_morceau' : 'f3_syl');   // review p9: « pa » is a piece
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
    if (d >= 8) {   // review p4: the books of worlds 1-2 too (mission 14 had two)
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
  assert.ok(content.missions[11].model.a.flat().includes(glideKey('l~u~n')), 'u: the glide « lune »');
  assert.ok(content.missions[21].model.a.flat().includes(glideKey('ch~ou')), 'ou: the glide « chou »');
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
    if (d === 29) assert.ok(childSteps(st).length <= 22, `D29 seed ${seed}: ${st.length} steps`);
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

// ---------------------------------------------------------------- review p4
const READ_FMT = new Set(['F4', 'F5', 'F7', 'F8', 'F8P', 'F9']);
const itemKey = s => {
  const target = (s.word?.t || s.sentence?.t || s.answer || '').toLowerCase();
  const foils = s.fmt === 'F8P' ? s.options.map(o => o.pic).sort() : s.fmt === 'F8' ? s.options.map(o => o.audio).sort()
    : s.options.map(o => o.id).filter(i => i !== s.answer && i !== 'ok').map(x => x.toLowerCase()).sort();
  return `${s.fmt}${s.fw ? ':fw' : ''}|${target}|${foils.join(',')}`;
};

test('review p4: no reading item comes back identical (same target, same choices) in two missions of 1-30', () => {
  const seen = new Map(), momo = new Set();
  for (const seed of SEEDS) for (let d = 1; d <= 30; d++) {
    for (const s of buildMission(content, d, {}, { seed }).steps) {
      if (!READ_FMT.has(s.fmt) && !s.fw) continue;
      const k = itemKey(s);
      if (seen.has(k)) assert.equal(seen.get(k), d, `${k} in missions ${seen.get(k)} and ${d} (seed ${seed})`);
      seen.set(k, d);
      if (s.fmt === 'F5' && s.answer === 'momo') momo.add(d);
    }
  }
  assert.ok(momo.size <= 2, `« Momo » read with three voices in missions ${[...momo]}`);
});

test('review p4: contrast days read where the contrast decides; et / est with the phrase and its gap', () => {
  const decides = (d, a, b) => SEEDS.some(seed => buildMission(content, d, {}, { seed }).steps.some(s =>
    ['F5', 'F7'].includes(s.fmt) && s.options.some(o => o.id !== s.answer && o.id.replace(b, a) === s.answer.replace(b, a) && o.id !== s.answer)));
  assert.ok(decides(23, 'u', 'ou'), 'mission 23: u / ou decides a reading (roulé / rulé, mur / mour)');
  assert.ok(decides(20, 'é', 'e'), 'mission 20: e / é decides a reading (nefa / néfa)');
  for (const seed of SEEDS) {
    for (const s of buildMission(content, 24, {}, { seed }).steps.filter(x => x.fw)) {
      const x = content.missions[23].fw.find(f => f.answer === s.answer && f.gap === s.gap);
      assert.ok(x && /___/.test(s.gap), 'the phrase is shown with its gap');
      assert.equal(x.gap.replace('___', x.answer), x.t);
    }
  }
  assert.ok(!/dedans/.test(content.captions[content.prompts.f1_fw]), 'the et / est instruction points at the gap');
});

test('review p4/p5: every held glide is assembled (glides.py); the game plays the version chosen in glides-plan.json', () => {
  const plan = GPLAN;
  const want = new Set(plan.glides.map(g => glideKey(g.spec)));
  const used = new Set();
  const isGlide = v => v.startsWith('P:robin:glide:') || (v.startsWith('RB:') && v.includes('~'));
  const walk = v => { if (typeof v === 'string') { if (isGlide(v)) used.add(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  content.missions.forEach(walk);
  assert.deepEqual([...used].sort(), [...want].sort());
  for (const g of plan.glides) {
    for (const id of g.sounds.flat()) assert.ok(fs.existsSync(path.join(ROOT, 'audio/phonemes-robin', id + '.mp3')), id);
    assert.ok(['tts', 'assembled'].includes(g.source), g.spec);
    if (g.source === 'tts') assert.ok(g.tts === 'RB:' + g.spec, g.spec + ': a TTS version only where Robin recorded it');
  }
  // a TTS take the speech check heard wrongly is never the default (lait = l + è is assembled: there is no TTS take)
  for (const s of ['l~o', 'r~é', 'f~é', 'm~é-m~é']) assert.notEqual(GLIDE_SRC[s], 'tts', s);
  assert.ok(content.missions[7].blend.items.some(it => it.t === 'lait' && it.parts[0] === 'P:robin:glide:l~è'));
});

// ---- review p5 (missions 1-30): reports in reviews/p5, plan items 1-7
import { oneSound, readBefore } from '../../js/parcours/session.js';
const P5 = [];
for (const seed of SEEDS) for (let d = 1; d <= 30; d++) P5.push({ d, seed, m: content.missions[d - 1], st: buildMission(content, d, {}, { seed }).steps });
const PH = new Map();
for (const m of content.missions) for (const w of [...m.words, ...m.pseudo]) { PH.set(w.t.toLowerCase(), w); for (const f of w.foils || []) PH.set(f.t.toLowerCase(), f); }

test('review p5: rhymes start in mission 8, one block after a spoken example; never on a new letter day of 1-30', () => {
  for (const { d, m, st } of P5) {
    const at = st.map((s, i) => (s.kind === 'rime' ? i : -1)).filter(i => i >= 0);
    if (!at.length) continue;
    assert.ok(d >= 8 && m.kind !== 'NEW', `D${d}: rhymes on a ${m.kind} day`);
    if (d === 8) {
      assert.equal(st[at[0] - 1].fmt, 'MODEL', 'the example comes right before the rhymes');
      assert.ok(st[at[0] - 1].model.pics.length >= 2, 'the example shows its words');
      assert.deepEqual(at, at.map((_, i) => at[0] + i), 'one block');
    }
  }
  assert.ok(!P5.some(x => x.d < 8 && x.st.some(s => s.kind === 'rime')));
});

test('review p5: ≤ 22 steps in 1-30; reading starts before the eleventh listening item', () => {
  for (const { d, seed, st } of P5) {
    assert.ok(childSteps(st).length <= 22, `D${d} seed ${seed}: ${st.length} steps`);
    const first = st.findIndex(s => ['F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F8P', 'F9'].includes(s.fmt) || s.fw);
    if (first >= 0) assert.ok(st.slice(0, first).filter(s => s.fmt === 'F2').length <= 10, `D${d}: listening items before reading`);
  }
});

test('review p5: a « read the word » item is a word (never « ar », « po »), its voices one sound away; no memory items', () => {
  for (const { d, seed, m, st } of P5) {
    const heard = new Set();
    for (const s of st) {
      if (s.fmt === 'F5' || s.fmt === 'F7') {
        // review p8: in missions 4-8 a new syllable is read « as a piece of word » (its own prompt), never as a word
        if (s.fmt === 'F5') assert.ok(!s.word.syl || (d <= 8 && s.prompt === 'f5_syl'), `D${d}: « ${s.word.t} » is a piece of word read « as a word »`);
        for (const o of s.options) if (o.id !== s.answer) assert.ok(oneSound(s.word, PH.get(o.id)), `D${d} seed ${seed}: « ${o.id} » for « ${s.answer} »`);
      }
      // a word heard in the mission (a listening game, a blending item or its pictures, a voice) is not then read
      if (['F5', 'F7', 'F9'].includes(s.fmt)) assert.ok(!heard.has(s.word.t.toLowerCase()), `D${d} seed ${seed}: « ${s.word.t} » was just heard`);
      if (s.fmt === 'F2') [s.item?.t, s.ref?.t, ...(s.kind === 'fusion' ? s.options.map(o => o.id) : [])].forEach(x => x && heard.add(String(x).toLowerCase()));
      if (s.fmt === 'F5' || s.fmt === 'F7') s.options.forEach(o => heard.add(o.id));
      // guided blending is on a word never read before (a checkpoint may blend old words)
      if (s.fmt === 'F3' && m.kind !== 'CHECKPOINT') assert.ok(!readBefore(s.word, d), `D${d}: « ${s.word.t} » blended again`);
      // « vrai mot ? » of 1-30 never shows an invented word met before
      if (s.fmt === 'F9' && s.answer !== 'vrai') assert.ok(m.pseudo.some(p => p.t === s.word.t), `D${d}: « ${s.word.t} » met before`);
    }
    // the read-stop items say the day: its words, its story, or its new sound (no « ami » to fill in)
    const told = new Set([m.hook, m.narr?.t, ...m.story.map(x => x.t)].join(' ').toLowerCase().split(/[^\p{L}]+/u));
    for (const s of st.filter(x => x.fmt === 'F5' && x.stop === 'read'))
      assert.ok(m.words.some(w => w.t === s.word.t) || told.has(s.word.t.toLowerCase()) || (m.kind === 'NEW' && s.word.skills.includes(m.new)), `D${d}: filler « ${s.word.t} »`);
  }
});

test('review p5: the wake-up never replays a listening item of the mission before', () => {
  for (const { d, st } of P5) {
    const y = content.missions[d - 2];
    if (!y) continue;
    const before = new Set([y.oral, y.oral2, y.blend].flatMap(g => (g?.items || []).map(it => it.t)));
    for (const s of st.filter(x => x.stop === 'warm' && x.fmt === 'F2' && x.kind !== 'fusion' && x.kind !== content.missions[d - 1].oral?.kind)) assert.ok(!before.has(s.item?.t), `D${d}: « ${s.item?.t} » again`);
  }
});

test('review p5: sentences true to the day, items the reviewers asked for', () => {
  const story = d => content.missions[d - 1].story.map(x => x.t);
  // review p7: M25 no longer reads « Lulu a lu. » again (M12); M13 Momo mimes (no fall, no « a mal »)
  assert.ok(story(25).includes('Lulu a lu et relu.') && !story(25).includes('Lulu a lu.') && !story(25).includes('Nina a lu.'));
  assert.ok(story(13).includes('Momo a mimé Rémi.'));
  assert.ok(story(20).includes('Nono a fini !'));
  assert.ok(story(19).includes('Lulu a relu.'));
  for (const d of [6, 9, 14, 19]) assert.ok(!content.missions[d - 1].words.some(w => w.t === 'ar'), `D${d}: « ar »`);
  const papa = P5.filter(x => x.d === 29).flatMap(x => x.st).find(s => s.fmt === 'F4' && s.answer === 'papa');
  if (papa) assert.ok(!papa.options.some(o => o.id === 'panda'), 'no panda beside papa');
  assert.equal(content.missions[23].fw.length, 4, 'M24: four sentences with a gap');
  const m7 = P5.filter(x => x.d === 7);
  for (const { st } of m7) assert.ok(st.filter(s => s.scored && ['F4', 'F5', 'F7', 'F8', 'F8P', 'F9'].includes(s.fmt)).length >= 2, 'M7: two scored reading items');
});

// review p6 (reviews/p6/PLAN.md): the session rules (three real reading items from mission 4, nothing read the day before
// from mission 7, no sentence again within three missions, one-sound voices) and the items the reviewers asked for
import { sessionProblems } from './session_check.mjs';
test('review p6: session rules of 1-30 (session_check.mjs) and the reviewers\' items', () => {
  assert.deepEqual(sessionProblems(content), []);
  const M = d => content.missions[d - 1];
  assert.match(M(6).narr.t, /éclabousse Lara/);
  assert.match(M(23).narr.t, /Lu-lu, je te vois.*Loup ! Loup/);   // review p7: the gag heard as « Loup ! Loup ! »
  assert.ok(M(29).story.some(x => x.t === 'Papa a loupé !') && !M(29).story.some(x => / a ri\b/.test(x.t)));
  assert.ok(!M(29).oral.items.some(it => it.t === 'poule'), 'no poule in « commence par pa ? »');
  for (const { d, st } of P5.filter(x => x.d === 29)) for (const s of st.filter(x => x.fmt === 'F4' && x.answer === 'papa')) assert.equal(s.options.find(o => o.id === 'papa').pic, '🐻', `D${d}`);
  assert.ok(M(3).blend.items.some(it => it.t === 'lit'), 'the glide l~i on the day of l');
  assert.ok(!M(19).words.some(w => w.t === 'lama'), 'no lama with voices on the day of e');
  const counted = d => [M(d).oral, M(d).oral2].filter(g => g?.kind === 'phrase').flatMap(g => g.items.map(it => it.t));
  for (let d = 1; d <= 30; d++) for (const t of counted(d)) assert.ok(!M(d).story.some(x => x.t === t), `D${d}: « ${t} » counted then read`);
});

test('review p7: rereading books, sentences read once, contrast voices, the reviewers\' items', () => {
  const M = d => content.missions[d - 1];
  const norm = t => t.toLowerCase().replace(/[^\p{L}\s]/gu, '').replace(/\s+/g, ' ').trim();
  const worldOf = d => (d <= 14 ? 1 : d <= 28 ? 2 : 3);
  // a book page is a sentence read before in the same world, or today's story (Rémi takes the oars in M14)
  for (const d of [14, 28]) {
    const before = new Set(content.missions.filter(m => m.day < d && m.kind !== 'BOOK' && worldOf(m.day) === worldOf(d)).flatMap(m => m.story.map(x => norm(x.t))));
    const fresh = M(d).story.filter(x => !before.has(norm(x.t))).map(x => x.t);
    assert.ok(fresh.length <= 2, `D${d}: pages not read before: ${fresh}`);
  }
  assert.match(M(14).narr.t, /Rémi prend les rames/);
  assert.match(M(14).hook, /au bord de l'étang/);
  assert.ok(!M(28).story.some(x => /sur Nono|Fifi a roulé|cheval est ravi|sur le vélo/.test(x.t)), 'M28: pages that never happened');
  // a sentence is read once in 1-30 (books apart)
  const seen = new Map();
  for (const m of content.missions.slice(0, 30)) if (m.kind !== 'BOOK') for (const t of [...m.story.map(x => x.t), ...(m.fw || []).map(f => f.t)]) {
    assert.ok(!seen.has(norm(t)) || seen.get(norm(t)) === m.day, `« ${t} » read in M${seen.get(norm(t))} and M${m.day}`); seen.set(norm(t), m.day);
  }
  // fewer « a lu » / « a mal »: two missions a world at most, books apart
  for (const verb of ['ri', 'lu', 'mal']) for (const w of [1, 2]) {
    const days = content.missions.slice(0, 28).filter(m => m.kind !== 'BOOK' && worldOf(m.day) === w && m.story.some(x => new RegExp(`\\ba ${verb}\\b`).test(x.t))).map(m => m.day);
    assert.ok(days.length <= 2, `« a ${verb} » in ${days}`);
  }
  // the voices of the contrast days (session_check.mjs checks every seed): le / lé, Lulu / Lulou, Sami / fami
  const voices = (d, t) => M(d).words.concat(M(d).pseudo).find(w => w.t === t)?.foils.map(f => f.t) || [];
  assert.ok(voices(20, 'le').includes('lé') && voices(23, 'Lulu').includes('Lulou') && voices(17, 'Sami').includes('fami') && voices(23, 'somu').includes('somou'));
  // M27 reads the story's words (vol, mou), no cheval or ravi; M29's scene has no bear with glasses before Papi
  assert.deepEqual(M(27).words.map(w => w.t).sort(), ['Momo', 'vol']);   // review p8: Momo (spaced), not mou a third time
  assert.ok(!M(29).story.find(x => x.t === 'Papa a loupé !').scene.foils.some(f => f.includes('👓')));
  assert.match(M(29).narr.t, /se réveille/);
  assert.match(M(30).q.t, /tout doux/);
  // M12: the first « finit par… » game has its spoken example; the yes / no answers of M29 alternate
  assert.ok(M(12).oral.demo?.a, 'M12: a spoken example before « finit par… »');
  for (const seed of [1, 2, 3]) {
    const yn = buildMission(content, 29, {}, { seed }).steps.filter(s => s.fmt === 'F2' && s.kind === 'premier son').map(s => s.answer);
    assert.ok(yn.every((a, i) => !i || a !== yn[i - 1]), `M29 seed ${seed}: ${yn}`);
  }
});

// review p8 (reviews/p8/PLAN.md items 1-7)
import { sentNouns } from './session_check.mjs';
test('review p8: the question is told, week 1, spaced builds, five reading items, varied sentences, the reviewers\' items', () => {
  const M = d => content.missions[d - 1];
  const norm = t => t.toLowerCase().replace(/[^\p{L}\s]/gu, '').replace(/\s+/g, ' ').trim();
  // 1. M28: the soup Paillette takes three times is in the story the question asks about (validate.py checks 1-100)
  assert.match(M(28).narr.t, /Paillette en reprend trois fois/);
  assert.match(M(28).q.t, /trois fois/);
  // 6. the sentence check catches a common noun read in two days' sentences: « vélo » M26 -> M27 (p8's exact case)
  const broken = JSON.parse(JSON.stringify({ ...content, _index: undefined }));
  const old = broken.missions[26].story[0];
  broken.missions[26].story[0] = { ...old, t: 'Momo est sur le vélo.', tokens: ['Momo', 'est', 'sur', 'le', 'vélo'], scene: null };
  assert.deepEqual(sentNouns('Momo est sur le vélo.'), ['vélo']);
  assert.ok(sessionProblems(broken).some(x => /D27: « vélo » of a sentence was in a sentence of mission 26/.test(x)), 'vélo M26 -> M27 is caught');
  assert.ok(!M(27).story.some(x => /vélo/.test(x.t)));
  for (const { d, st } of P5.filter(x => x.d === 27)) assert.ok(!st.some(s => s.fmt === 'F5' && s.answer === 'mou'), `D${d}: mou`);
  // 2. week 1: Ali is not read in M6, M8 reads none of M6's words; « la » / « il » twice at most (session_check.mjs)
  for (const { d, st } of P5.filter(x => [6, 8].includes(x.d))) {
    const read = st.filter(s => s.scored && s.fmt === 'F5').map(s => s.answer);
    if (d === 6) assert.ok(!read.includes('ali'), 'M6 reads Ali again');
    if (d === 8) assert.ok(!read.some(w => ['lara', 'ali', 'ri', 'lili'].includes(w) && w !== 'ali') && !read.includes('lara'), `M8: ${read}`);
  }
  assert.equal(M(5).pprompt, 'f7_clown');
  assert.match(M(5).narr.t, /lilala/);
  // 3. no « four » (never read), each word built twice at most (session_check.mjs)
  assert.ok(!content.missions.slice(0, 30).some(m => m.build.some(b => b.t === 'four')));
  // 4. from mission 20 five scored reading items (books apart); M13 reads a sentence in two parts and « mimé »
  assert.ok(M(13).story.some(x => x.t === 'Lili a lu, Momo a mimé.') && !M(13).story.some(x => x.t === 'Lili a lu.'));
  for (const { d, st } of P5.filter(x => x.d === 13)) assert.ok(st.some(s => s.fmt === 'F5' && s.answer === 'mimé'), 'M13: mimé read with voices');
  // 5. sentences: from mission 24 one « X a … » sentence a mission at most; « X est sur le Y » three times at most in 1-30
  let estSur = 0;
  for (const m of content.missions.slice(0, 30)) {
    if (m.kind === 'BOOK') continue;
    const lines = [...m.story.map(x => x.t), ...(m.fw || []).map(f => f.t)];
    estSur += lines.filter(t => /\best sur le\b/.test(t)).length;
    if (m.day >= 24) assert.ok(m.story.filter(x => /^\S+(?: \S+)? a \p{L}+/u.test(x.t)).length <= 1, `D${m.day}: two « X a … » sentences`);
  }
  assert.ok(estSur <= 3, `« est sur le » read ${estSur} times`);
  // 7. small fixes
  assert.ok(!/cabossé|ravi/.test(M(24).hook) && !/ravi/.test(M(24).frame?.t || ''), 'M24: no cabossé, no ravi before it is taught');
  const loupe = M(29).story.find(x => x.t === 'Papa a loupé !').scene;
  assert.ok(!loupe.ok.includes('🐟') && loupe.foils.some(f => f.includes('🐻') && f.includes('🐟')), 'M29: the caught fish is the wrong picture');
  assert.equal(M(14).story.filter(x => /ramé/.test(x.t)).length, 2, 'M14: two « ramé » pages');
  for (const d of [26, 27]) for (const seed of [1, 2, 3]) {
    const yn = buildMission(content, d, {}, { seed }).steps.filter(s => s.fmt === 'F2' && ['premier son', 'dernier son', 'rime'].includes(s.kind));
    for (const kind of new Set(yn.map(s => s.kind))) {
      const a = yn.filter(s => s.kind === kind).map(s => s.answer);
      assert.ok(a.every((x, i) => i < 1 || x !== a[i - 1] || kind === 'rime'), `M${d} seed ${seed} ${kind}: ${a}`);
    }
  }
  const pairs = M(23).oral.items;
  assert.equal(pairs.filter(it => it.same).length, 2, 'M23: two « pareil »');
  assert.ok(!/se cogne/.test(M(23).narr.t), 'M23: no second « se cogne »');
  for (const [d, w] of [[1, 'ananas'], [2, 'île']]) assert.ok(!M(d).oral.items.some(it => it.t === w), `M${d}: the model's word is not asked`);
  for (const { d, st } of P5.filter(x => [10, 30].includes(x.d))) for (const s of st.filter(x => x.fmt === 'F5')) {
    if (s.answer === 'il') assert.ok(!s.options.some(o => o.id === 'im'), 'M10: no « im »');
    if (s.answer === 'pou') assert.ok(s.options.some(o => o.id === 'po'), 'M30: « po » for pou');
  }
});

// review p9 (reviews/p9/PLAN.md items 1-20); validate.py checks the content rules (model words, « a ri », « roulé »,
// consecutive foils, dictation stones, short openings), session_check.mjs the session rules (pieces of words, rhymes, names)
import { pieceWording, PIECE_OK } from './session_check.mjs';
test('review p9: « petit morceau », model words never asked, caps, the reviewers\' items', () => {
  const M = d => content.missions[d - 1];
  const say = name => content.captions[content.prompts[name]];
  const clone = () => JSON.parse(JSON.stringify({ ...content, _index: undefined }));
  // 1-2. a piece of word is « un petit morceau (de mot) » in every instruction; the check catches « Écoute le mot »
  for (const k of ['f3_morceau', 'f3_syl_morceau', 'f6_morceau', 'f5_syl']) assert.ok(pieceWording(say(k)) && PIECE_OK.test(say(k)), k);
  assert.ok(!pieceWording(say('f6')) && !pieceWording(say('f3')) && !pieceWording(say('f3_syl')));
  const steps = d => SEEDS.slice(0, 3).flatMap(seed => buildMission(content, d, {}, { seed }).steps);
  for (const [d, w, fmt, prompt] of [[5, 'li', 'F5', 'f5_syl'], [6, 'ri', 'F6', 'f6_morceau'], [6, 'ra', 'F3', 'f3_morceau'], [29, 'pa', 'F3', 'f3_syl_morceau'], [7, 'lo', 'F6', 'f6_morceau']]) {
    const s = steps(d).filter(x => x.fmt === fmt && x.word?.t === w);
    assert.ok(s.length && s.every(x => x.prompt === prompt), `M${d} ${fmt} ${w}: ${s.map(x => x.prompt)}`);
  }
  const broken = clone(); broken.captions[broken.prompts.f6_morceau] = 'Écoute le mot. Construis-le avec les pierres, dans l\'ordre.';
  assert.ok(sessionProblems(broken).some(x => /« ri » is a piece of word/.test(x)), 'the wording check catches « mot »');
  // 3. the model's words are not asked (M12 plume, M22 hibou / kangourou)
  assert.ok(/plume/.test(M(12).model.t) && !/tutu/.test(M(12).model.t) && M(12).oral.items.some(it => it.t === 'tutu'));
  assert.ok(!M(22).oral.items.some(it => ['loup', 'chou'].includes(it.t)) && M(22).oral.items.some(it => it.t === 'hibou'));
  // 4-7. « a ri » twice in 1-30, not on consecutive days; « roulé » three times; M15 / M16 tested differently
  const ari = content.missions.slice(0, 30).filter(m => m.kind !== 'BOOK' && m.story.some(x => /\ba ri\b/.test(x.t))).map(m => m.day);
  assert.ok(ari.length <= 2 && ari.every((d, i) => !i || d - ari[i - 1] > 1), `« a ri »: ${ari}`);
  const roule = content.missions.slice(0, 30).filter(m => [...m.words, ...m.build, ...m.story].some(x => /\broulé\b/.test(x.t))).map(m => m.day);
  assert.ok(roule.length <= 3, `roulé: ${roule}`);
  assert.equal(M(16).story[0].t, 'Fifi a filé !'); assert.match(M(16).narr.t, /La feuille file dans le vent/);
  const v = d => M(d).story[0].variants.map(x => x.t);
  assert.ok(!v(27).includes('Lulu a roulé.') && !v(16).some(x => / a ri\b/.test(x)), `${v(16)} / ${v(27)}`);
  // 6. Lili three times at most in missions 1-10 (session_check.mjs: names)
  // 8-20. the reviewers' items
  assert.ok(M(7).oral.items.some(it => it.t === 'os') && !M(7).oral.items.some(it => it.t === 'auto'));
  const rh8 = M(8).oral.items.slice(1).map(it => it.yes);
  assert.deepEqual([rh8.filter(Boolean).length, rh8.filter(x => !x).length], [1, 2], 'M8: one « oui », two « non »');
  assert.ok(!M(10).words.some(w => w.t === 'il') && M(10).pseudo.some(p => p.t === 'rimal'));
  assert.ok(M(13).build.some(b => b.t === 'Rémi') && M(13).build.every(b => b.t === 'Rémi' || !/Momo|Lili/.test(b.t)));
  assert.ok(M(24).build.some(b => b.t === 'Momo'), 'M24 builds a word of its story (Momo)');
  assert.ok(M(16).build.some(b => b.t === 'Fifi') && !M(16).build.some(b => b.t === 'fil'), 'M16: Fifi built, fil read only');
  assert.match(M(19).hook, /mais Rémi a mal aux pattes/);
  const frame20 = content.captions[M(20).frame];
  assert.ok(frame20.split(/[.!?] /).length <= 2 && frame20.split(' ').length <= 21, frame20);
  assert.match(M(22).narr.t, /du fond du chou sort un Lumi tout étourdi/);
  assert.ok(M(25).words.find(w => w.t === 'le').foils.some(f => f.t === 'lé'), 'M25: « le » has the voice « lé »');
  assert.ok(M(25).build.every(b => b.tiles.length >= 3) && !M(25).build.some(b => b.t === 'lu'));
  assert.ok(M(5).build.every(b => b.t !== 'li' && b.tiles.length >= 3) && M(5).build[0].distractors.length, 'M5: Ali, with a second l');
  const pages = M(28).story.map(x => x.t);
  assert.equal(pages.filter(t => /^Le chou est/.test(t)).length, 1, 'M28: one « Le chou est… » page');
  const doll = M(29).blend.items.find(it => it.t === 'poupée');
  assert.ok(doll && /<svg/.test(doll.pic), 'M29: the doll is drawn (🪆 is a Russian doll)');
  assert.ok(M(30).oral.items.every(it => it.n >= 2) && !M(30).oral.items.some(it => ['pain', 'ananas'].includes(it.t.replace(/-/g, ''))));
  assert.equal(M(30).story[0].t, 'Papi a lu.');
});

// review p10 (reviews/p10/PLAN.md items 1-6); validate.py checks the content rules (three openers in a row, the same
// wrong sentence or foil pattern two days running, authored « vrai mot ? » items), session_check.mjs the sessions
// (identical scored content on seeds 1-3, the same « vrai mot ? » items on every seed, balanced wake-up pairs)
import { balancePairs } from '../../js/parcours/session.js';
test('review p10: M17 / M18 sentences, M30 fixed « vrai mot ? », balanced pairs, M26 / M27 blends', () => {
  const M = d => content.missions[d - 1];
  const clone = () => JSON.parse(JSON.stringify({ ...content, _index: undefined }));
  // 1-2. M17 « Sami a mimé. » (Lulu / limé); M18 tested by « Fifi a filé ! », not « Fifi a ri ! » again
  assert.equal(M(17).story[0].t, 'Sami a mimé.');
  assert.deepEqual(M(17).story[0].variants.map(x => x.t).sort(), ['Lulu a mimé.', 'Sami a limé.']);
  assert.match(M(17).narr.t, /Sami le serpent mime/);
  assert.deepEqual(M(18).story[0].variants.map(x => x.t).sort(), ['Fifi a filé !', 'Sami a fini !']);
  // 3a. never the same opener three days running in 1-30 (books apart)
  const open = m => new Set(m.kind === 'BOOK' ? [] : m.story.map(x => x.t.split(' ')[0].toLowerCase()));
  for (let d = 3; d <= 30; d++) for (const w of open(M(d))) assert.ok(!(open(M(d - 1)).has(w) && open(M(d - 2)).has(w)), `D${d}: « ${w} » opens three days running`);
  // 4. M30: lama, pifou, fipo on every seed, all after the dictation; papi built, not salé; two syllable items
  for (const seed of SEEDS) {
    const st = buildMission(content, 30, {}, { seed }).steps;
    assert.deepEqual(st.filter(s => s.fmt === 'F9').map(s => `${s.word.t}=${s.answer}`).sort(), ['fipo=licorne', 'lama=vrai', 'pifou=licorne']);
    assert.ok(st.filter(s => s.fmt === 'F9').every(s => s.stop === 'mystery'));
    assert.ok(st.filter(s => s.stop === 'warm' && !['HOOK', 'VOCABR'].includes(s.fmt)).length <= 7, `M30 seed ${seed}: wake-up too long`);
  }
  assert.ok(M(30).build.some(b => b.t === 'papi') && !M(30).build.some(b => b.t === 'salé'));
  assert.deepEqual(M(30).oral.items.map(it => it.t), ['pa-pi-llon', 'pou-ssin']);
  const loose = clone(); delete loose.missions[29].f9;
  assert.ok(sessionProblems(loose).some(x => /« vrai mot \? » items differ/.test(x)), 'the seed check sees F9 items drawn at random');
  // 5. a wake-up with two pairs has a « pareil » and a « pas pareil »
  for (const d of [19, 25]) for (const seed of SEEDS) {
    const a = buildMission(content, d, {}, { seed }).steps.filter(s => s.stop === 'warm' && s.kind === 'paires').map(s => s.answer);
    assert.ok(a.length < 2 || new Set(a).size === 2, `M${d} seed ${seed}: ${a}`);
  }
  const p = (t, answer) => ({ fmt: 'F2', kind: 'paires', pair: t.split('-'), item: { t }, answer });
  const fixed = balancePairs([p('sa-fa', 'different'), p('so-fo', 'different')], [p('sa-sa', 'pareil')]);
  assert.deepEqual(fixed.map(s => s.answer).sort(), ['different', 'pareil']);
  // 6. M26 blends vache (its opening talks about the bike), M27 vélo; no « vache » in M26's first-sound game
  assert.ok(M(26).blend.items.some(it => it.t === 'vache') && !M(26).blend.items.some(it => it.t === 'vélo'));
  assert.ok(M(27).blend.items.some(it => it.t === 'vélo') && !M(26).oral.items.some(it => it.t === 'vache'));
  for (const spec of ['v~a~ch', 'v~é-l~o']) assert.ok(GLIDE_SRC[spec], `${spec} keeps its source`);
});
