// node --test tools/parcours/training.test.mjs — « Entraînement » (owner, 4 Dec): the free practice lists
// (content/parcours/training.json, tools/parcours/training_build.py) and their sessions (js/parcours/training.js):
// sizes and levels, the main game's card rules on every question, Guillaume's clips only (each one recorded or in the
// voice plan, and in the captions for the voice guard), letters and syllables said in a full sentence, deterministic
// sessions apart from the path (no mission day, no mastery skill, their own tracker line).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildTraining, questionProblems, trainingKeys, trainingTrack, createHistory, sessionItems, listOf, TRAINING_STOPS, wordsClose, wordsNested, listState, listForToday, readable, trainingVoiced, itemKeys } from '../../js/parcours/training.js';
import { sessionNeeds } from '../../js/parcours/voicecheck.js';
import { region } from '../../js/parcours/layout.js';

const read = f => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const data = read('../../content/parcours/training.json');
const content = read('../../content/parcours/parcours-v3.json');
const main = read('../../audio/manifest.json');
const recorded = read('../../audio/parcours/manifest.json');
const planned = new Set(read('./voice-plan.json').clips.map(c => c.key));
const SEEDS = Array.from({ length: 60 }, (_, i) => i * 7 + 1);
const GUILLAUME = /^(parcours-mots-guillaume|phonemes-guillaume)\//;

test('the lists: three headed groups, every list open from the start, enough items (words ≥ 30 a level, others ≥ 15)', () => {
  assert.deepEqual(data.groups.map(g => g.title), ['Les lettres', 'Les sons', 'Les mots']);
  assert.deepEqual(data.lists.map(l => l.id), ['voyelles', 'consonnes', 'syllabes', 'nasales', 'muettes', 'mots-1', 'mots-2', 'mots-3']);
  for (const l of data.lists) {
    assert.ok(l.items.length >= (l.id.startsWith('mots-') ? 30 : 15), `${l.id}: ${l.items.length} items`);
    assert.ok(!('after' in l) && !('unlock' in l), `${l.id} never waits for the path`);
  }
  assert.ok(data.session >= 10 && data.session <= 15);
  // the owner's examples are there
  const has = (id, f) => listOf(data, id).items.some(f);
  for (const s of ['fa', 'cha', 'do', 'lo', 'zo', 'co', 'pu']) assert.ok(has('syllabes', x => x.g === s), s);
  for (const w of ['chat', 'lit', 'pied', 'nid', 'riz']) assert.ok(has('muettes', x => x.t === w), w);
  for (const g of ['on', 'an', 'en', 'in', 'ain', 'ein', 'un']) assert.ok(has('nasales', x => x.g === g), g);
  for (const w of ['pipi', 'caca', 'papa', 'dodu']) assert.ok(has('mots-1', x => x.t === w), w);
  for (const g of 'aeiouéè') assert.ok(has('voyelles', x => x.g === g), g);
});

test('word levels: 1 = simple syllables only, 2 = at most two syllables and no nasal, 3 = nasal vowels or longer', () => {
  const V = new Set(['a', 'i', 'o', 'y', 'u', 'e', 'E', '@', '2', 'O~', 'A~', 'E~']), N = new Set(['O~', 'A~', 'E~']);
  const ph = w => w.ph.split(' ');
  for (const w of listOf(data, 'mots-1').items) {
    const p = ph(w);
    assert.ok(p.every((x, i) => !i || V.has(x) !== V.has(p[i - 1])) && V.has(p.at(-1)) && p.length >= 4 - (V.has(p[0]) ? 1 : 0), `${w.t}: consonant + vowel syllables`);
    assert.equal(w.t.replace(/ch/g, '').length, p.length - (w.t.includes('ch') ? 1 : 0), `${w.t}: one letter a sound (ch aside)`);
  }
  for (const w of listOf(data, 'mots-2').items) {
    assert.ok(ph(w).filter(x => V.has(x)).length <= 2, `${w.t}: two syllables at most`);
    assert.ok(!ph(w).some(x => N.has(x)), `${w.t}: no nasal vowel`);
  }
  const l3 = listOf(data, 'mots-3').items;
  for (const w of l3) assert.ok(ph(w).some(x => N.has(x)) || ph(w).filter(x => V.has(x)).length >= 3, `${w.t}: nasal or longer`);
  assert.ok(l3.filter(w => ph(w).some(x => N.has(x))).length >= 20);
});

test('every question of every list follows the card rules (60 sessions a list)', () => {
  let questions = 0;
  for (const l of data.lists) for (const seed of SEEDS) {
    const s = buildTraining(data, l.id, { seed });
    assert.equal(s.kind, 'TRAINING'); assert.equal(s.day, 0); assert.equal(s.list, l.id);
    assert.equal(s.steps.length, data.session, `${l.id} seed ${seed}: ${s.steps.length} questions`);
    for (const st of s.steps) {
      questions++;
      assert.equal(st.options.length, 3, `${l.id} ${st.id}: three doors`);
      assert.deepEqual(questionProblems(l, st), [], `${l.id} seed ${seed} ${st.id}: ${st.options.map(o => o.id)}`);
      assert.ok(st.scored && TRAINING_STOPS.includes(st.stop));
      assert.deepEqual(st.skills, [], 'no mastery skill');
      assert.equal(region(st, 1024, 768), 'top', 'on the doors on a tablet');
      if (st.fmt === 'F4') assert.ok(st.options.every(o => o.pic) && new Set(st.options.map(o => o.pic)).size === 3);
      if (st.fmt === 'F5') assert.ok(st.options.every(o => o.audio) && st.word.tiles.length, 'voices and the bulb\'s tiles');
      if (l.kind !== 'word') assert.equal(st.fmt, 'F1');
    }
    // no item twice; a letter at most twice, never twice in a row
    const items = sessionItems(s);
    assert.equal(new Set(items).size, items.length, `${l.id}: an item twice`);
    if (l.kind !== 'word') s.steps.forEach((st, i) => { if (i) assert.notEqual(st.answer, s.steps[i - 1].answer, `${l.id} seed ${seed}: same letter twice in a row`); });
    if (l.kind === 'word') assert.ok(new Set(s.steps.map(x => x.fmt)).size >= 2, `${l.id}: formats vary`);
  }
  assert.ok(questions > 5000);
});

test('the rules themselves: close sounds, homophones, a word inside another', () => {
  assert.ok(wordsClose({ ph: 'p a p a', hk: 'p a p a' }, { ph: 'b a b a', hk: 'b a b a' }) === false, 'two sounds apart');
  assert.ok(wordsClose({ ph: 'p a p a', hk: 'p a p a' }, { ph: 'p a b a', hk: 'p a b a' }), 'p / b one sound apart');
  assert.ok(wordsNested({ t: 'moto', ph: 'm o t o' }, { t: 'mot', ph: 'm o' }));
  const vow = listOf(data, 'voyelles');
  const bad = { fmt: 'F1', answer: 'é', options: ['é/café', 'è/chèvre', 'o/moto'].map(id => ({ id: id.split('/')[0], item: id })) };
  assert.ok(questionProblems(vow, bad).length, 'two « e » family cards are refused');
  const nas = listOf(data, 'nasales');
  const twin = { fmt: 'F1', answer: 'an', options: ['an/panda', 'en/dent', 'on/mouton'].map(id => ({ id: id.split('/')[0], item: id })) };
  assert.ok(questionProblems(nas, twin).length, 'an and en (one sound) are refused');
});

test('deterministic, and the least met items come first', () => {
  const a = buildTraining(data, 'mots-2', { seed: 42 }), b = buildTraining(data, 'mots-2', { seed: 42 });
  assert.deepEqual(a, b);
  const store = new Map(), storage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const h = createHistory(storage, 'k');
  const first = sessionItems(buildTraining(data, 'consonnes', { seed: 3, seen: h.seen('consonnes') }));
  h.mark('consonnes', first);
  const second = sessionItems(buildTraining(data, 'consonnes', { seed: 4, seen: h.seen('consonnes') }));
  assert.ok(second.filter(x => first.includes(x)).length <= Math.max(0, first.length * 2 - listOf(data, 'consonnes').items.length), 'the next session takes the items not met yet');
});

test('Guillaume only: every clip is his recording or planned for him, known to the voice guard', () => {
  const captions = content.captions;
  for (const l of data.lists) {
    for (const k of trainingKeys(data, l.id)) {
      if (k in main) assert.match(main[k], GUILLAUME, `${k}: ${main[k]} is not Guillaume`);
      else {
        assert.ok(planned.has(k) || k in recorded, `${k} not in the voice plan`);
        assert.ok(k in captions, `${k} not in the captions (voice guard)`);
      }
    }
    // a built session needs nothing else than the list's clips and the shared prompts
    const s = buildTraining(data, l.id, { seed: 5 });
    const extra = [...sessionNeeds(content, s)].filter(k => !trainingKeys(data, l.id).has(k) && !Object.values(content.prompts).includes(k));
    assert.deepEqual(extra, [], l.id);
  }
  assert.ok(data.keys.every(k => !/^(W|L|LN|F|S):/.test(k)), 'never a clip of the earlier game (Robin)');
});

test('letters and syllables are always said inside a full sentence (« Trouve la lettre, M ! »)', () => {
  const caption = k => content.captions[k] || '';
  for (const id of ['voyelles', 'consonnes', 'syllabes', 'nasales']) for (const it of listOf(data, id).items) {
    const line = caption(it.sound[0]);
    // r2: C and G are said by their sound: the parcours' F1 instruction, then Guillaume's phoneme
    if (it.g === 'c' || it.g === 'g') { assert.equal(it.sound[0], 'PI:f1'); assert.match(it.sound[2], /^P:robin:[kg]$/); continue; }
    if (it.g === 'h') { assert.equal(line, 'Trouve la lettre, H ! Elle ne chante pas.'); continue; }
    assert.match(line, /^(Trouve la lettre|Où est le son|Cherche bien le son), \S+ [!?]$/, `${it.id}: « ${line} »`);
    assert.ok(line.length > 15);
  }
  // the word that follows « Comme dans… » starts with the consonant it illustrates
  for (const it of listOf(data, 'consonnes').items) assert.ok(it.word.startsWith(it.g), it.id);
  for (const it of listOf(data, 'nasales').items) assert.ok(it.word.includes(it.g) || (it.g === 'un' && it.word.includes('um')), it.id);
});

test('apart from the path: its own tracker line, no mission day', () => {
  const s = buildTraining(data, 'mots-3', { seed: 9 });
  const t = trainingTrack(data, s);
  assert.equal(t.id, 'entrainement:mots-3');
  assert.equal(t.info.label, 'Entraînement · Mots · Niveau 3');
  assert.equal(trainingTrack(data, buildTraining(data, 'voyelles', { seed: 1 })).info.label, 'Entraînement · Lettres · Voyelles');
  assert.equal(trainingTrack(data, buildTraining(data, 'syllabes', { seed: 1 })).info.label, 'Entraînement · Sons · Syllabes');
  assert.equal(s.day, 0);
  assert.ok(s.steps.every(x => x.id.startsWith('Tmots-3-')));
});

test('r2: rounds draw first what she can read at the mission she has reached, topped up with « listen and find »', () => {
  for (const reached of [0, 10, 30, 50, 70, 90, Infinity]) for (const l of data.lists) for (const seed of SEEDS.slice(0, 20)) {
    const s = buildTraining(data, l.id, { seed, reached });
    const items = s.steps.map(st => l.items.find(it => (it.id ?? it.t) === st.options.find(o => o.id === st.answer).item));
    const ok = items.map(it => readable(it, reached));
    // readable items first, then the top-ups (never a readable one after an unreadable one)
    assert.ok(ok.every((x, i) => !i || x <= ok[i - 1] || ok[i - 1]), `${l.id} @${reached}: order`);
    const want = Math.min(s.steps.length, l.items.filter(it => readable(it, reached)).length);
    assert.ok(ok.filter(Boolean).length >= Math.min(want, Math.ceil(s.steps.length / 2)), `${l.id} @${reached}: too few readable`);
    s.steps.forEach((st, i) => {
      if (!ok[i]) { assert.equal(st.fmt, 'F1', `${l.id} @${reached}: a word she cannot read is only « listen and find »`); assert.ok(st.coming); }
      assert.deepEqual(questionProblems(l, st), []);
    });
    if (l.id === 'mots-1') assert.ok(!['pipi', 'caca'].includes(items[0].t), 'pipi / caca never open a round');
  }
  // h, k, z are never taught: never in a round while something else remains
  const c = buildTraining(data, 'consonnes', { seed: 3, reached: 60 });
  assert.ok(!sessionItems(c).some(id => /^[hkz]\//.test(id)));
  // science's counts: at M30 nothing readable in Lettres muettes or Niveau 3 → « Bientôt »
  assert.equal(listState(data, 'muettes', 30).ready, 0);
  assert.equal(listState(data, 'muettes', 30).soon, 53);
  assert.ok(listState(data, 'mots-3', 30).soon > 30);
  assert.equal(listState(data, 'voyelles', 30).soon, null);
  assert.equal(listState(data, 'muettes', Infinity).soon, null);
});

test('r2: « Pour toi aujourd\'hui » follows her last missions', () => {
  assert.equal(listForToday(data, 0), null);
  assert.equal(listForToday(data, 35), 'nasales', 'on (M35)');
  assert.equal(listForToday(data, 53), 'muettes', 'silent final letters (M53)');
  for (const d of [5, 12, 20, 31, 45, 60, 75, 90, 100]) { const id = listForToday(data, d); if (id) assert.ok(listState(data, id, d).ready >= 6, `${d}: ${id}`); }
});

test('r2: an item whose clips are not recorded yet is left out; the list waits only for its own lines', () => {
  const have = new Set([...Object.keys(main), ...Object.keys(recorded)]);
  const usable = k => have.has(k);
  for (const l of data.lists) {
    assert.ok(trainingVoiced(data, l.id, usable), `${l.id} opens with what is recorded`);
    const s = buildTraining(data, l.id, { seed: 2, usable });
    for (const st of s.steps) {
      const it = l.items.find(x => (x.id ?? x.t) === st.options.find(o => o.id === st.answer).item);
      assert.ok([...itemKeys(it)].every(usable), `${l.id}: ${it.id ?? it.t} has a missing clip`);
    }
  }
  assert.equal(trainingVoiced(data, 'voyelles', k => k !== data.opening), false);
});

test('r2: no emoji newer than Unicode 13.1 in the lists (nid, roue are drawn)', () => {
  const tooNew = p => !p.startsWith('<svg') && [...p].some(ch => { const c = ch.codePointAt(0); return (c >= 0x1FA70 && c <= 0x1FAFF && !([[0x1FA70, 0x1FA74], [0x1FA78, 0x1FA7A], [0x1FA80, 0x1FA86], [0x1FA90, 0x1FAA8], [0x1FAB0, 0x1FAB6], [0x1FAC0, 0x1FAC2], [0x1FAD0, 0x1FAD6]].some(([a, b]) => c >= a && c <= b))) || (c >= 0x1F6DD && c <= 0x1F6DF); });
  for (const l of data.lists) for (const it of l.items) if (it.pic) assert.ok(!tooNew(it.pic), `${l.id}: ${it.t} ${it.pic}`);
  assert.ok(listOf(data, 'muettes').items.find(x => x.t === 'nid').pic.startsWith('<svg'));
  assert.ok(listOf(data, 'mots-2').items.find(x => x.t === 'roue').pic.startsWith('<svg'));
});
