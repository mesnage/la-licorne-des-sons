// node --test tools/parcours/training.test.mjs — « La roue des trésors » (owner, 4–5 Dec; first « Entraînement »): the free practice lists
// (content/parcours/training.json, tools/parcours/training_build.py) and their sessions (js/parcours/training.js):
// sizes and levels, the main game's card rules on every question, Guillaume's clips only (each one recorded or in the
// voice plan, and in the captions for the voice guard), letters and syllables said in a full sentence, deterministic
// sessions apart from the path (no mission day, no mastery skill, their own tracker line).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildTraining, letterDistance, NASAL_FAMS, questionProblems, trainingKeys, trainingTrack, createHistory, sessionItems, listOf, TRAINING_STOPS, wordsClose, wordsNested, listState, listForToday, readable, trainingVoiced, voicedChain, close,
  createRound, checkpointFor, gagFor, createWorldMemory, ROUND, PER_WORLD, REFUGE, TRAINING_NAME, TRAINING_ICON } from '../../js/parcours/training.js';
import { GAG_IDS, gagById, fitsHabitat } from '../../js/meadow/gags.js';
import { PAINTED_WORLDS } from '../../js/meadow/themes.js';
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
  assert.deepEqual(data.lists.map(l => l.id), ['voyelles', 'consonnes', 'syllabes', 'nasales', 'muettes', 'mots-1', 'mots-2', 'mots-3', 'cachee']);
  for (const l of data.lists) {
    assert.ok(l.items.length >= (l.id.startsWith('mots-') || l.id === 'cachee' ? 30 : 15), `${l.id}: ${l.items.length} items`);
    assert.ok(!('after' in l) && !('unlock' in l), `${l.id} never waits for the path`);
  }
  assert.equal(data.session, 20, 'twenty questions a round, like the online phonics modes');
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
      // round 2 (owner, 5 Dec): never the three voices one after the other (F5), nor « touch the picture » (F4)
      assert.equal(st.fmt, 'F1', `${l.id}: ${st.fmt}`);
      if (l.kind === 'word') {
        assert.equal(st.q, 'mot');
        assert.deepEqual(st.sound, [data.mot, 200, listOf(data, l.id).items.find(w => w.t.toLowerCase() === st.answer).a], 'Trouve le mot… + the word');
        assert.ok(st.options.every(o => o.label && !o.audio && !o.pic), 'three written words');
      }
    }
    // no item twice; a letter at most twice, never twice in a row
    const items = sessionItems(s);
    assert.equal(new Set(items).size, items.length, `${l.id}: an item twice`);
    s.steps.forEach((st, i) => { if (i) assert.notEqual(st.answer, s.steps[i - 1].answer, `${l.id} seed ${seed}: same target twice in a row`); });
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
  const SENTENCE = /^(Trouve la lettre|Où est le son|Cherche bien le son), \S+( !| \?|, écrit, (\S, )+\S !)$/;
  for (const id of ['voyelles', 'consonnes', 'syllabes', 'nasales']) for (const it of listOf(data, id).items) for (const chain of [it.sound, it.sound0].filter(Boolean)) {
    const line = caption(chain[0]);
    // r2: C and G are said by their sound (Guillaume's phoneme); parent test B (m1): after the letters' own carrier
    // « Trouve la lettre… », the F1 instruction only as the fallback chain
    if (it.g === 'c' || it.g === 'g') { assert.equal(chain[0], chain === it.sound ? 'PE:i:lettre' : 'PI:f1'); assert.match(chain[2], /^P:robin:[kg]$/); continue; }
    if (it.g === 'h') { assert.equal(line, 'Trouve la lettre, H ! Elle ne chante pas.'); continue; }
    // r3: a carrier line (« Cherche bien le son… », « Trouve la lettre… », or the F1 instruction until it is recorded)
    // and then the owner's approved phoneme: the sound itself is never left to the text-to-speech
    if (/^P:robin:/.test(chain[2])) {
      assert.ok(['PE:i:cherche', 'PE:i:lettre', 'PI:f1'].includes(chain[0]), `${it.id}: ${chain[0]}`);
      assert.match(main[chain[2]], /^phonemes-guillaume\/[^/]+\.mp3$/, `${it.id}: an approved isolated phoneme`);
      if (chain[4] !== 'PE:i:comme') assert.equal(caption(chain[4]), `écrit, ${[...it.g].join(', ')} !`, `${it.id}: spelled`);
      continue;
    }
    // r3: a few syllables said again with a text that gives the plain syllable (« Où est le son… tôt ? »)
    if (chain[0].startsWith('PE:S2:')) { assert.match(line, /^Où est le son… \S+ \?$/); continue; }
    assert.match(line, SENTENCE, `${it.id}: « ${line} »`);
    assert.ok(line.length > 15);
  }
  // the word that follows « Comme dans… » starts with the consonant it illustrates
  for (const it of listOf(data, 'consonnes').items) assert.ok(it.word.startsWith(it.g), it.id);
  for (const it of listOf(data, 'nasales').items) assert.ok(it.word.includes(it.g), it.id);
});

test('apart from the path: its own tracker line, no mission day', () => {
  const s = buildTraining(data, 'mots-3', { seed: 9 });
  const t = trainingTrack(data, s);
  assert.equal(t.id, 'entrainement:mots-3');
  assert.equal(t.info.label, 'La roue des trésors · Mots · Niveau 3');
  assert.equal(trainingTrack(data, buildTraining(data, 'voyelles', { seed: 1 })).info.label, 'La roue des trésors · Lettres · Voyelles');
  assert.equal(trainingTrack(data, buildTraining(data, 'syllabes', { seed: 1 })).info.label, 'La roue des trésors · Sons · Syllabes');
  assert.equal(s.day, 0);
  assert.ok(s.steps.every(x => x.id.startsWith('Tmots-3-')));
});

test('r2: rounds draw first what she can read at the mission she has reached, topped up with « listen and find »', () => {
  for (const reached of [0, 10, 30, 50, 70, 90, Infinity]) for (const l of data.lists) for (const seed of SEEDS.slice(0, 20)) {
    const s = buildTraining(data, l.id, { seed, reached });
    const all = [...l.items, ...(l.words || [])];
    const items = s.steps.map(st => all.find(it => (it.id ?? it.t) === st.options.find(o => o.id === st.answer).item));
    const ok = items.map(it => readable(it, reached));
    // readable items first, then the top-ups (never a readable one after an unreadable one); the nasal round mixes its
    // three sounds instead, a sound she cannot read yet being a smaller share
    // (round 2: a top-up of the same letter as the one before it moves back a place or two: never twice in a row)
    // La lettre cachée: readable first inside each of its three parts (the page's levels come in their order)
    if (l.kind !== 'nasal' && l.kind !== 'cachee') { const first = ok.indexOf(false); assert.ok(first < 0 || ok.slice(first).filter(Boolean).length <= 2, `${l.id} @${reached}: order`); }
    // (La lettre cachée: a word once a round, whatever the letter hidden)
    const want = Math.min(s.steps.length, new Set(l.items.filter(it => readable(it, reached)).map(it => (l.kind === 'cachee' ? it.t : it.id ?? it.t))).size);
    if (l.kind !== 'nasal') assert.ok(ok.filter(Boolean).length >= Math.min(want, Math.ceil(s.steps.length / 2)), `${l.id} @${reached}: too few readable`);
    else if (want >= 3) assert.ok(ok.filter(Boolean).length >= 6, `${l.id} @${reached}: too few readable`);
    s.steps.forEach((st, i) => {
      if (!ok[i]) { assert.equal(st.fmt, 'F1', `${l.id} @${reached}: a word she cannot read is only « listen and find »`); assert.ok(st.coming); }
      assert.deepEqual(questionProblems(l, st), []);
    });
    if (l.id === 'mots-1') assert.ok(!['pipi', 'caca'].includes(items[0].t), 'pipi / caca never open a round');
  }
  // h, k, z are never taught: never in a round while something else remains
  const c = buildTraining(data, 'consonnes', { seed: 3, reached: 60 });
  assert.ok(!sessionItems(c).some(id => /^[hkz]\//.test(id)));
  // science's counts: at M30 nothing readable in Lettres muettes or Niveau 3 (owner, 6 Dec: still open, « listen and find »)
  assert.equal(listState(data, 'muettes', 30).ready, 0);
  assert.equal(listState(data, 'muettes', 30).soon, 53);
  assert.ok(listState(data, 'mots-3', 30).soon > 30);
  assert.equal(listState(data, 'voyelles', 30).soon, null);
  assert.equal(listState(data, 'muettes', Infinity).soon, null);
});

test('owner, 6 Dec: nothing is locked — every list plays a full round from the very first lesson, no padlock, no « Bientôt »', () => {
  for (const l of data.lists) {
    for (const reached of [0, 1, 5]) {
      const s = buildTraining(data, l.id, { seed: 11 + reached, reached });
      assert.equal(s?.steps.length, 20, `${l.id} @${reached}`);
      for (const st of s.steps) assert.deepEqual(questionProblems(l, st), [], `${l.id} @${reached}`);
    }
  }
  // without « Trouve le mot… » recorded a word round still plays: the word alone
  const words = data.lists.find(l => l.kind === 'word');
  const s = buildTraining(data, words.id, { seed: 4, usable: k => k !== data.mot });
  assert.equal(s.steps.length, 20);
  assert.ok(s.steps.every(st => !st.sound.includes(data.mot)));
  const ui = readFileSync(new URL('../../js/parcours/training.js', import.meta.url), 'utf8').split('export function renderTrainingScreen')[1].split('\n}\n')[0];
  assert.doesNotMatch(ui, /tr-lock|locked|Bientôt|tr-soon/);
  const app = readFileSync(new URL('../../js/parcours/app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /trainingLocked|trainingVoiced/);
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
    const s = buildTraining(data, l.id, { seed: 2, usable, voiced: usable });
    assert.equal(s.steps.length, 20, l.id);
    for (const st of s.steps) {
      const it = l.items.find(x => (x.id ?? x.t) === st.options.find(o => o.id === st.answer).item);
      // r3: the preferred chain once recorded, else the one recorded today: either way every clip it says is there
      const now = voicedChain(it, usable);
      assert.ok(now, `${l.id}: ${it.id ?? it.t} has a missing clip`);
      if (st.sound) assert.ok(st.sound.filter(k => typeof k === 'string').every(usable), `${l.id}: ${st.sound}`);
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

/* ---------- « La roue des trésors » (owner, 5 Dec): the online adventure ---------- */
test('the new name everywhere the child or the parents see it', () => {
  assert.equal(TRAINING_NAME, 'La roue des trésors');
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  assert.match(html, /id="btnTraining"[^>]*>.*<span>La roue des trésors<\/span>/);
  assert.match(html, /id="trainingTitle">La roue des trésors</);
  assert.ok(!/>Entraînement</.test(html), 'no « Entraînement » label left');
  const app = readFileSync(new URL('../../js/parcours/app.js', import.meta.url), 'utf8');
  assert.ok(!/Autre liste|listes d’entraînement/.test(app));
  assert.ok(TRAINING_ICON.startsWith('<svg') && !/[\u{1F000}-\u{1FAFF}]/u.test(TRAINING_ICON), 'a drawn wheel, no emoji');
});

test('a round is the online adventure: 20 crystals, refuge at 5, mistakes go back to the refuge or the world start', () => {
  assert.equal(ROUND, 20); assert.equal(PER_WORLD, 20); assert.equal(REFUGE, 5);
  assert.deepEqual([0, 3, 4, 5, 9, 10, 14, 15, 19].map(checkpointFor), [0, 0, 0, 5, 5, 10, 10, 15, 15]);
  const r = createRound(20);
  for (let i = 0; i < 7; i++) { assert.deepEqual(r.grade(true), { correct: true, firstTry: true, firstCompletion: true, last: false }); assert.ok(r.next()); }
  assert.equal(r.index, 7); assert.equal(r.inWorld, 7); assert.equal(r.world, 0);
  // a mistake at question 7 → back to the refuge, its questions asked again
  assert.deepEqual(r.grade(false), { correct: false, firstMistake: true, checkpoint: 5, from: 7 });
  assert.equal(r.phase, 'returning'); assert.equal(r.checkpoint, 5);
  assert.equal(r.grade(true), null, 'no answer while walking back');
  assert.ok(r.recover()); assert.equal(r.index, 5); assert.equal(r.phase, 'question');
  // replayed questions are no new first-try credit; the missed one is not first-try any more
  r.grade(true); r.next(); r.grade(true); r.next();
  const again = r.grade(true); assert.equal(again.firstTry, false); r.next();
  assert.equal(r.score, 7, 'seven first-try answers (0-6), never counted twice');
  // a mistake after halfway returns to the second refuge
  while (r.index < 12) { r.grade(true); r.next(); }
  assert.equal(r.world, 0); assert.equal(r.inWorld, 12);
  const miss = r.grade(false); assert.deepEqual(miss, { correct: false, firstMistake: true, checkpoint: 10, from: 12 });
  r.recover();
  assert.equal(r.grade(false).firstMistake, true, 'question 10 missed for the first time');
  r.recover(); assert.equal(r.index, 10);
  while (!r.finished) { const g = r.grade(true); if (r.index === 19) assert.ok(g.last); r.next(); }
  assert.equal(r.index, 20); assert.equal(r.inWorld, 20); assert.equal(r.world, 0); assert.equal(r.grade(true), null);
});

test('the online comic beats on the walks fit each painted world', () => {
  for (const t of PAINTED_WORLDS) for (let c = 1; c <= 20; c++) {
    const g = gagFor(c, t.habitat);
    if (!g) continue;
    assert.ok(GAG_IDS.includes(g), g);
    assert.ok(fitsHabitat(gagById(g), t.habitat), `${g} in ${t.habitat}`);
  }
  assert.equal(gagFor(2, 'meadow'), 'prout'); assert.equal(gagFor(6, 'moon'), 'moonhop'); assert.equal(gagFor(16, 'beach'), 'splash');
  assert.equal(gagFor(10, 'meadow'), null, 'the portal walk has no beat');
  assert.equal(PAINTED_WORLDS.length, 14);
});

test('the chosen world is kept (the online game\'s key), else the next world after those crossed', () => {
  const m = new Map(), storage = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const w = createWorldMemory(storage);
  assert.equal(w.start, 0);
  w.complete(2); assert.equal(w.completed, 2); assert.equal(w.start, 2);
  w.complete(2); w.complete(2); w.complete(2); w.complete(2); w.complete(2); assert.equal(w.start, 12);
  w.complete(1); assert.equal(PAINTED_WORLDS[w.start].habitat, 'noel');
  w.complete(1); assert.equal(w.start, 0);
  w.choose(10); assert.equal(m.get('licorne.world-choice.v1'), '10'); assert.equal(w.start, 10, 'her choice wins');
  w.choose(11); w.choose(12); w.choose(13); w.choose(14); w.choose(-1); w.choose(2.5); assert.equal(w.chosen, 13, 'never a world that does not exist');
  m.set('licorne.world-choice.v1', '"x"'); assert.equal(w.chosen, null);
  const t = createWorldMemory(storage, { suffix: '.test' }); t.choose(3);
  assert.equal(m.get('licorne.world-choice.v1.test'), '3'); assert.equal(createWorldMemory(storage).chosen, null, 'adults\' tests keep their own');
  assert.equal(createWorldMemory({ getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }).start, 0);
});

test('the round\'s own lines are Guillaume\'s, planned, captioned, optional (never needed to open a list)', () => {
  const names = ['roue-menu', 'ouverture', 'refuge', 'retour-refuge', 'retour-debut', 'monde', 'fin', 'fin-roue'];
  assert.deepEqual(Object.keys(data.lines).sort(), [...names].sort());
  assert.equal(data.menu, data.lines['roue-menu']);
  for (const k of Object.values(data.lines)) {
    assert.match(k, /^PE:i:/);
    assert.ok(planned.has(k) || k in recorded, `${k} in the voice plan`);
    assert.ok(content.captions[k], `${k} captioned`);
    assert.ok(data.keys.includes(k));
  }
  assert.match(content.captions[data.lines['fin-roue']], /roue des trésors/);
  for (const l of data.lists) {
    const s = buildTraining(data, l.id, { seed: 3 });
    const needs = sessionNeeds(content, s);
    for (const k of Object.values(data.lines)) assert.ok(!needs.has(k), `${l.id}: ${k} would lock the round until recorded`);
    assert.ok(trainingVoiced(data, l.id, k => !Object.values(data.lines).includes(k)), `${l.id} opens without the new lines`);
  }
});

/* ---------- La lettre cachée (owner, 6 Dec: the standalone page becomes a list of the wheel) ---------- */
test('La lettre cachée: twenty questions in the page\'s three levels, one word once, a model in the first part, letters that make no word', () => {
  const l = listOf(data, 'cachee');
  assert.equal(l.group, 'mots');
  assert.deepEqual(data.cacheeParts.map(p => [p.level, p.name, p.n]), [[1, 'Je découvre', 6], [2, 'Je cherche', 7], [3, 'Je lis', 7]]);
  for (const it of l.items) {
    assert.equal(it.gap.replace('_', it.g), it.t, it.id);
    assert.equal(it.foils.length, 2, it.id);
    assert.ok(!it.foils.includes(it.g) && new Set(it.foils).size === 2, it.id);
    assert.ok(it.pic, `${it.id}: a picture says which word it is`);
    assert.equal(it.level === 1 ? it.at === 0 : it.level === 2 ? it.at === 1 : it.at >= 2, true, `${it.id}: level ${it.level}, letter ${it.at}`);
  }
  for (const reached of [0, 10, 40, Infinity]) for (const seed of SEEDS.slice(0, 40)) {
    const s = buildTraining(data, 'cachee', { seed, reached });
    assert.equal(s.steps.length, 20);
    assert.deepEqual(s.steps.map(st => st.level), [...Array(6).fill(1), ...Array(7).fill(2), ...Array(7).fill(3)]);
    assert.equal(new Set(s.steps.map(st => st.gap.replace('_', st.answer))).size, 20, 'a word once a round');
    assert.ok(s.steps.every((st, i) => !!st.model === (i < 6)), 'the model only in « Je découvre »');
    assert.ok(s.steps.every(st => st.fmt === 'F1' && st.q === 'cachee' && st.options.length === 3 && st.pic && st.reveal.length === 1));
    for (const st of s.steps) assert.deepEqual(questionProblems(l, st), []);
  }
  // until « Il manque une lettre… » is recorded, the word alone; never a lock
  const s = buildTraining(data, 'cachee', { seed: 5, usable: k => k !== 'PE:i:cachee', voiced: k => k !== 'PE:i:cachee' });
  assert.equal(s.steps.length, 20);
  assert.ok(s.steps.every(st => st.sound.length === 1 && st.sound[0] === st.reveal[0]));
  // its rounds count in the parents' tracker like the other lists
  assert.deepEqual(trainingTrack(data, s), { id: 'entrainement:cachee', info: { label: 'La roue des trésors · Mots · La lettre cachée', category: 'path' } });
});

/* ---------- round 2 (owner, 5 Dec): accurate sounds, a varied nasal round, « Trouve le mot, X », variety ---------- */
const voicePlan = Object.fromEntries(read('./voice-plan.json').clips.map(c => [c.key, c.text]));
const wordPlan = read('../../audio/parcours-mots-guillaume/plan.json');
/** The text of a clip: what Guillaume says (the captions, the voice plan, or the recorded word's own plan). */
const said = k => content.captions[k] ?? voicePlan[k] ?? wordPlan[k]?.text ?? null;
const LEVELS = [10, 30, 60, 100, Infinity];
const nasal = listOf(data, 'nasales');
const itemOf = (l, st) => [...l.items, ...(l.words || [])].find(x => (x.id ?? x.t) === st.options.find(o => o.id === st.answer).item);
const SPELL = g => [...g].join(', ');
const texts = read('../../audio/parcours/texts.json');
// the syllables said again with a text that gives the plain sound (training_lists.py SYL_SAY)
const SYL_SAY = { to: 'Où est le son… tôt ?', no: 'Où est le son… nos ?', gu: 'Où est le son… gu ?', chi: 'Où est le son… chi ?', ji: "Où est le son… j'y ?" };

test('round 2/3 audit: what she hears is what the right card shows, for every item of every list', () => {
  for (const l of data.lists) for (const it of l.items) for (const chain of [it.sound || [data.mot, 200, it.a], it.sound0].filter(Boolean)) {
    for (const k of chain.filter(x => typeof x === 'string')) assert.ok(said(k) || /^P:robin:/.test(k), `${l.id} ${it.id ?? it.t}: ${k} has no text`);
    if (l.kind === 'word') { assert.equal(said(it.a).toLowerCase(), it.t.toLowerCase(), `${l.id}: the clip of « ${it.t} » says « ${said(it.a)} »`); continue; }
    if (l.kind === 'syllable') { assert.ok([`Où est le son, ${it.g} ?`, SYL_SAY[it.g]].includes(said(chain[0])), it.g); continue; }
    if (l.kind === 'cachee') {
      // « Il manque une lettre ! Écoute bien le mot… » (until recorded: nothing) + the word's own recording
      assert.equal(said(chain.at(-1)).toLowerCase(), it.t.toLowerCase(), `${it.id}: the clip says « ${said(chain.at(-1))} »`);
      if (chain.length > 1) assert.equal(said(chain[0]), 'Il manque une lettre ! Écoute bien le mot…');
      continue;
    }
    // « Comme dans… » + the example word, whose clip says that word, which holds the letter (or spelling) of the card
    assert.equal(said(chain.at(-1)).toLowerCase(), it.word, `${it.id}: example clip`);
    assert.equal(chain.at(-2), 'PE:i:comme');
    assert.ok(it.word.includes(it.g), `${it.id}: « ${it.word} » has no « ${it.g} »`);
    if (l.kind === 'nasal') {
      // the sound is the approved phoneme of the card's sound (an for an/en, in for in/ain/ein, un for un) or a round-2
      // line the acoustic audit heard right; owner, 6 Dec: a second spelling is never spelled out (« pas besoin de dire
      // "écrit, e, n" »)
      const ph = chain.find(k => /^P:robin:/.test(k));
      const line = said(chain[0]), sound = { on: 'on', an: 'an', in: 'in' }[it.fam];
      if (ph) assert.equal(ph, 'P:robin:' + (it.g === 'un' ? 'un' : sound), it.id);
      else if (it.g === sound || it.g === 'un') assert.equal(line, `Cherche bien le son, ${it.g} !`);
      else assert.equal(line, `Cherche bien le son, ${sound}, écrit, ${SPELL(it.g)} !`);
      assert.ok(!chain.some(k => /écrit, /.test(said(k) || '')), `${it.id}: spelled`);
    } else if (!['c', 'g', 'h'].includes(it.g) && !/^P:robin:/.test(chain[2])) assert.equal(said(chain[0]), `Trouve la lettre, ${l.id === 'consonnes' ? it.g.toUpperCase() : it.g} !`);
  }
  // words left out of the nasal examples: their recordings were heard with another vowel (re-listen first)
  assert.ok(!nasal.items.some(x => ['ange', 'parfum', 'pain'].includes(x.word)));
});

test('round 3: the sound lists show sounds only: letters, spellings, syllables on every door, never a word', () => {
  assert.ok(!('words' in nasal) && !('hear' in nasal) && !('mix' in nasal), 'no word questions planned in Voyelles nasales');
  for (const id of ['voyelles', 'consonnes', 'syllabes', 'nasales']) {
    const l = listOf(data, id);
    for (const it of l.items) { assert.ok(it.g && it.label && !it.t && !it.pic, `${id}: ${it.id} is a sound card`); assert.equal(it.label.replace(/^(\S) \1$/i, '$1').toLowerCase(), it.g, it.id); }
    for (const reached of LEVELS) for (const seed of SEEDS.slice(0, 30)) for (const st of buildTraining(data, id, { seed, reached }).steps) {
      assert.equal(st.fmt, 'F1');
      assert.ok(!st.q || st.q === 'son', `${id}: a « ${st.q} » question`);
      for (const o of st.options) {
        assert.ok(!o.pic && !o.caption, `${id}: a picture on a door`);
        const it = l.items.find(x => x.id === o.item);
        assert.ok(it && o.label === it.label && o.id === it.g, `${id}: « ${o.label} » is not a sound card`);
      }
      // the example word is only heard, after « Comme dans… »
      if (id !== 'syllabes') assert.ok(st.sound.includes('PE:i:comme'));
    }
  }
  // the word lists keep their « Trouve le mot… » written words
  for (const id of ['muettes', 'mots-1', 'mots-2', 'mots-3']) assert.ok(buildTraining(data, id, { seed: 1 }).steps.every(st => st.q === 'mot' && st.options.every(o => o.label)));
});

test('round 3: every isolated sound is an approved phoneme or a line whose text says it and whose take was heard right', () => {
  const sounds = read('./training-sounds.json');
  // the takes the acoustic audit heard wrong are never played again (« Cherche bien le son, an ! » ended in [n])
  const NEVER = ['PE:N:an', 'PE:N:on', 'PE:N:en', 'PE:N:ein', 'PE:N:ou-an', 'PE:N:ou-on', 'PE:N:ou-in', 'PE:S:to', 'PE:S:no', 'PE:S:gu', 'PE:S:chi'];
  for (const id of ['voyelles', 'consonnes', 'syllabes', 'nasales']) for (const it of listOf(data, id).items) for (const chain of [it.sound, it.sound0].filter(Boolean)) {
    const keys = chain.filter(k => typeof k === 'string');
    for (const k of keys) assert.ok(!NEVER.includes(k), `${it.id}: ${k} is a take heard wrong`);
    const ph = keys.filter(k => /^P:robin:/.test(k));
    for (const k of ph) assert.match(main[k], /^phonemes-guillaume\/[a-z-]+\.mp3$/, `${it.id}: ${k} is one of the owner's approved isolated phonemes`);
    // a line that says the sound itself: its acoustic verdict (when its take is recorded) is not « another sound »
    const line = keys.find(k => /^PE:(L|S|S2|N):/.test(k) && !/^PE:N:ecrit-/.test(k));
    if (!ph.length) assert.ok(line, `${it.id}: no sound in ${keys}`);
    if (line && sounds[line] && texts[line] === said(line)) {
      const v = sounds[line];
      const nasalName = /^PE:L:[mn]$/.test(line) || /^PE:S:[mn]/.test(line);
      assert.ok(v.ok !== false || nasalName || ['ma', 'na', 'mi', 'ni'].includes(it.g), `${it.id}: ${line} heard as /${v.heard_as}/ (${JSON.stringify(v.bank)})`);
      if (!nasalName) assert.ok((v.extra_n_ms ?? 0) < 60, `${it.id}: ${line} ends in a nasal murmur (${v.extra_n_ms} ms)`);
    }
    if (id === 'nasales') assert.ok(ph.length || ['PE:N:in', 'PE:N:un', 'PE:N:ain'].includes(keys[0]), `${it.id}: a nasal vowel left to the text-to-speech`);
  }
  // the verdicts that sent the round-2 nasal takes away are kept (an: the « ane » the owner heard)
  assert.ok(sounds['PE:N:an'] && sounds['PE:N:an'].extra_n_ms >= 100, 'PE:N:an: the [n] after « an »');
});

test('round 3: the doors never sound alike (an/en, in/ain/ein/un, c/k/q, s/z…) and never hold a sound of the example', () => {
  const sound = (l, it) => (l.kind === 'syllable' ? it.fam : { on: 'O~', an: 'A~', in: 'E~' }[it.fam] ?? it.fam);
  for (const id of ['voyelles', 'consonnes', 'syllabes', 'nasales']) {
    const l = listOf(data, id);
    for (const reached of LEVELS) for (const seed of SEEDS) for (const st of buildTraining(data, id, { seed, reached }).steps) {
      const its = st.options.map(o => l.items.find(x => x.id === o.item)), target = its[st.options.findIndex(o => o.id === st.answer)];
      const ss = its.map(it => sound(l, it));
      assert.equal(new Set(ss).size, 3, `${id}: ${st.options.map(o => o.label)} (two doors of one sound)`);
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
        if (l.kind === 'syllable') { const [a, b] = [its[i], its[j]]; assert.ok(!(a.c === b.c && close(a.v, b.v)) && !(a.v === b.v && close(a.c, b.c)), `${id}: ${a.g} / ${b.g}`); }
        else assert.ok(!close(ss[i], ss[j]) || l.kind === 'nasal', `${id}: ${its[i].g} / ${its[j].g} sound close`);
      }
      if (target.word) for (const it of its) if (it !== target) {
        assert.ok(!target.word.includes(it.g), `${id}: « ${it.g} » is written in the example « ${target.word} »`);
        assert.ok(!target.wph.split(' ').includes(sound(l, it)), `${id}: « ${it.g} » is heard in the example « ${target.word} »`);
      }
    }
  }
});

test('round 3: every example word holds the target sound, made by the card\'s own letters', () => {
  const NAS = { on: 'O~', an: 'A~', in: 'E~' };
  for (const id of ['voyelles', 'consonnes', 'nasales']) for (const it of listOf(data, id).items) {
    const ph = it.wph.split(' ').filter(Boolean);
    if (it.g === 'h') { assert.ok(it.word.startsWith('h') && ph[0] !== 'h', it.id); continue; }
    assert.ok(ph.length, `${it.id}: no phonemes for « ${it.word} »`);
    if (id === 'consonnes') assert.equal(ph[0], it.fam, `${it.id}: « ${it.word} » starts with /${ph[0]}/`);
    else if (id === 'nasales') assert.ok(ph.includes(NAS[it.fam]), `${it.id}: no /${NAS[it.fam]}/ in « ${it.word} »`);
    else assert.ok(ph.includes(it.fam), `${it.id}: no /${it.fam}/ in « ${it.word} » (${it.wph})`);
    // the vowel letter is in the word (é, è with their accent) and the word has no other spelling of a nasal
    assert.ok(it.word.includes(it.g), `${it.id}: « ${it.g} » not written in « ${it.word} »`);
    if (id === 'nasales') assert.equal(ph.filter(p => /~$/.test(p)).length >= 1 && new Set(ph.filter(p => /~$/.test(p))).size, 1, `${it.id}: one nasal sound`);
  }
});

test('round 2/3: a nasal round is balanced: each sound about a third, never twice in a row, ein and un rare', () => {
  for (const [reached, usable] of [[100, null], [Infinity, null], [Infinity, k => k in main || k in recorded]]) {
    const fam = {}, g = {};
    let n = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const s = buildTraining(data, 'nasales', { seed, reached, usable, voiced: usable });
      assert.equal(s.steps.length, 20);
      const ex = {};
      s.steps.forEach((st, i) => {
        const it = itemOf(nasal, st); n++;
        fam[it.fam] = (fam[it.fam] || 0) + 1; g[it.g] = (g[it.g] || 0) + 1; ex[it.id] = (ex[it.id] || 0) + 1;
        assert.equal(st.q, 'son'); assert.equal(st.answer, it.g);
        assert.equal(new Set(st.options.map(o => nasal.items.find(x => x.id === o.item).fam)).size, 3, 'one card per sound');
        if (i) assert.notEqual(itemOf(nasal, s.steps[i - 1]).fam, it.fam, `${seed}: the same sound twice in a row`);
      });
      // an example word at most twice a round (once when all the spellings are recorded)
      assert.ok(Math.max(...Object.values(ex)) <= (usable ? 2 : 1), `seed ${seed}: ${JSON.stringify(ex)}`);
    }
    for (const f of NASAL_FAMS) assert.ok(fam[f] / n > 0.27 && fam[f] / n < 0.4, `${reached}: ${f} ${fam[f] / n}`);
    assert.ok(((g.ein || 0) + (g.un || 0)) / n < 0.08, `ein + un ${((g.ein || 0) + (g.un || 0)) / n}`);
  }
  // owner, 6 Dec: no spelled line at all; « en », « ain », « ein » use the approved « an » / « in » sound
  for (const seed of SEEDS) for (const st of buildTraining(data, 'nasales', { seed }).steps) assert.ok(!st.sound.some(k => /écrit, /.test(said(k) || '')), st.answer);
});

test('round 2: « Trouve le mot, X » doors: three written words, clearly different, a plausible length', () => {
  assert.equal(letterDistance('papa', 'pipi'), 2); assert.equal(letterDistance('chat', 'chats'), 1); assert.equal(letterDistance('été', 'ete'), 2);
  for (const l of data.lists.filter(x => x.kind === 'word')) for (const reached of LEVELS) for (const seed of SEEDS.slice(0, 30)) {
    for (const st of buildTraining(data, l.id, { seed, reached }).steps) {
      const ws = st.options.map(o => o.label);
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.ok(letterDistance(ws[i], ws[j]) >= 2, `${l.id}: ${ws}`);
      const t = st.options.find(o => o.id === st.answer).label.length;
      assert.ok(ws.every(w => Math.abs(w.length - t) <= 3), `${l.id}: ${ws} (target ${t} letters)`);
    }
  }
});

test('round 2: variety of every list at M10, M30, M60, M100 and the test mode (200 rounds each)', () => {
  for (const l of data.lists) for (const reached of LEVELS) {
    let worst = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const s = buildTraining(data, l.id, { seed, reached });
      const t = s.steps.map(st => st.answer);
      t.forEach((x, i) => { if (i) assert.notEqual(x, t[i - 1], `${l.id} @${reached} seed ${seed}: ${x} twice in a row`); });
      const c = {}; t.forEach(x => { c[x] = (c[x] || 0) + 1; });
      worst = Math.max(worst, ...Object.values(c));
      const groups = new Set(l.items.map(x => x.g ?? x.t)).size;
      // never more than twice, unless the list has fewer than ten targets (seven vowels: three times); the nasal round
      // has three sounds (a third each): « on », its only spelling, up to seven times, each time with another example
      // La lettre cachée: the target is the word (once a round); a hidden letter may come three times
      const cap = l.kind === 'nasal' ? 7 : l.kind === 'cachee' ? 3 : Math.max(2, Math.ceil(20 / groups));
      assert.ok(Math.max(...Object.values(c)) <= cap, `${l.id} @${reached}: ${JSON.stringify(c)}`);
      if (groups >= 10 && l.kind !== 'nasal') assert.ok(Object.keys(c).length >= 10, `${l.id} @${reached}: only ${Object.keys(c).length} targets`);
    }
  }
});

test('round 2: the opening line keeps its recorded text (a changed text would close every list until a new take)', () => {
  assert.equal(content.captions[data.opening], texts[data.opening], 'PE:i:open as recorded');
  for (const k of [data.opening, data.mot, 'PE:i:comme']) assert.equal(content.captions[k], texts[k], k);
  assert.equal(content.captions[data.lines.ouverture], 'En route vers les trésors ! Écoute bien, et choisis la bonne réponse.');
});
