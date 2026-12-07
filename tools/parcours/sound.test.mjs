// node --test tools/parcours/sound.test.mjs — music, effects, babble, comic beats, lanterns (pure parts)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WORLD_THEMES, PENTA, makeTheme, arrange, layerPlan, LINES, MAX_LAYERS, loopBeats, motifIndex, motifMidi, MOTIF,
  quietStep, audioSettings, saveAudioSettings, MUSIC_LEVELS, themeDef, degreeMidi } from '../../js/parcours/music.js';
import { EFFECTS, peakBound, PEAK, babblePattern, MOODS, BABBLE_BAND, rateLimiter, noteRecipe } from '../../js/parcours/sfx.js';
import { GAGS, nextGag, fitsHabitat, GAG_GAP, REACTIONS, reactionFor, REACTION_SOUND, REDUCED_CUES } from '../../js/meadow/gags.js';
import { lanternLayout, MAX_LANTERNS } from '../../js/meadow/lanterns.js';
import { createStore } from '../../js/parcours/store.js';
import { buildMission } from '../../js/parcours/session.js';

const content = JSON.parse(readFileSync(new URL('../../content/parcours/parcours-v3.json', import.meta.url)));
const HABITATS = content.worlds.map(w => w.habitat);
const pc = m => ((m % 12) + 12) % 12;

test('one theme per world of the path, in the path order', () => {
  assert.deepEqual(WORLD_THEMES.map(t => t.habitat), HABITATS);
  for (const [i, h] of HABITATS.entries()) { assert.equal(themeDef(h), WORLD_THEMES[i]); assert.equal(themeDef(i), WORLD_THEMES[i]); }
  assert.equal(themeDef('nowhere'), WORLD_THEMES[0]);
});

test('themes are deterministic, distinct, gentle and loopable', () => {
  const tunes = new Set();
  for (const def of WORLD_THEMES) {
    const a = makeTheme(def.habitat), b = makeTheme(def.habitat);
    assert.deepEqual(a, b, 'same seed, same theme: ' + def.habitat);
    assert.ok(def.tempo >= 70 && def.tempo <= 104, 'gentle tempo');
    const barE = a.barBeats * 2;
    for (let bar = 0; bar < 8; bar++) {
      const notes = a.melody.filter(n => n.bar === bar);
      assert.equal(notes.reduce((s, n) => s + n.d, 0), barE, `bar ${bar} of ${def.habitat} fills its bar`);
      assert.equal(notes[0].t, bar * barE, 'starts on the bar line');
    }
    assert.ok(a.melody.at(-1).deg % 5 === 0, 'the tune comes home to the root, so the loop closes');
    assert.ok([1, 3, 6].includes(a.melody.filter(n => n.bar === 3).at(-1).deg), 'half cadence in the middle');
    assert.deepEqual(a.melody.filter(n => n.bar === 6).map(n => n.deg), a.melody.filter(n => n.bar === 0).map(n => n.deg), 'the opening comes back');
    for (const n of a.melody) assert.ok(n.deg >= 0 && n.deg <= 8, 'singable range');
    tunes.add(JSON.stringify(a.melody.map(n => [n.d, n.deg])));
  }
  assert.equal(tunes.size, 7, 'seven different tunes');
});

test('every note of every arrangement is in the world pentatonic scale', () => {
  for (const def of WORLD_THEMES) {
    const scale = new Set(PENTA.map(s => pc(def.root + s)));
    for (let n = 0; n <= MAX_LAYERS; n++) for (const e of arrange(makeTheme(def.habitat), n)) {
      assert.ok(scale.has(pc(e.midi)), `${def.habitat} L${n} ${e.line} ${e.midi}`);
      assert.ok(e.t >= 0 && e.t < loopBeats(def) && e.d > 0, 'inside the loop');
      assert.ok(e.v > 0 && e.v <= 0.16, 'soft');
    }
  }
});

test('layers 0–8 add instruments step by step, never more than four voices', () => {
  let prev = -1;
  const th = makeTheme('meadow');
  for (let n = 0; n <= MAX_LAYERS; n++) {
    const plan = layerPlan(n), ev = arrange(th, n), lines = new Set(ev.map(e => e.line));
    assert.ok(lines.size <= 4 && [...lines].every(l => LINES.includes(l)), 'at most four lines');
    assert.ok(ev.length > prev, `layer ${n} adds notes (${ev.length} > ${prev})`);
    prev = ev.length;
    if (n > 0) for (const k of LINES) assert.ok(plan[k] >= layerPlan(n - 1)[k], `layer ${n} never removes ${k}`);
  }
  assert.deepEqual([...new Set(arrange(th, 0).map(e => e.line))], ['pad'], 'layer 0: a soft pad only');
  assert.deepEqual(new Set(arrange(th, 8).map(e => e.line)), new Set(LINES), 'layer 8: all four');
  assert.deepEqual(layerPlan(-3), layerPlan(0)); assert.deepEqual(layerPlan(99), layerPlan(8)); assert.deepEqual(layerPlan('x'), layerPlan(0));
  // registers: bass audible on small speakers, nothing shrill
  for (const def of WORLD_THEMES) for (const e of arrange(makeTheme(def.habitat), 8)) assert.ok(e.midi >= 45 && e.midi <= 98, `${def.habitat} ${e.line} ${e.midi}`);
});

test('the motif: the last lantern of a stop always plays the resolving note', () => {
  for (let n = 1; n <= 12; n++) {
    const seq = Array.from({ length: n }, (_, k) => motifIndex(k + 1, n));
    assert.equal(seq.at(-1), 4, `n=${n}`);
    assert.ok(seq.every(i => i >= 0 && i < 5));
    if (n <= 5) assert.deepEqual(seq, [0, 1, 2, 3, 4].slice(5 - n), 'rises to the end');
  }
  assert.equal(motifMidi('meadow', 4) - motifMidi('meadow', 0), 12, 'the motif ends an octave up');
  assert.equal(MOTIF.length, 5);
  assert.equal(degreeMidi(60, 5), 72);
});

test('music is silent during listening-discrimination items', () => {
  for (const fmt of ['F2', 'F5', 'F7', 'F8', 'STORY', 'HELDOUT']) assert.ok(quietStep({ fmt }), fmt);
  for (const fmt of ['MODEL', 'F1', 'F3', 'F4', 'F6', 'F8P', 'F9', 'VOCAB', 'BOOK']) assert.ok(!quietStep({ fmt }), fmt);
  assert.ok(quietStep({ fmt: 'X', skills: ['PA'] }), 'oral games of any format');
  assert.ok(!quietStep(null));
  // a real mission: every oral and listen-to-three item is quiet
  const m = buildMission(content, 20, {}, { seed: 5 });
  for (const s of m.steps) if (s.fmt === 'F2' || s.fmt === 'F5' || s.fmt === 'F7' || s.fmt === 'F8') assert.ok(quietStep(s), s.fmt);
});

test('parents\' sound settings live in the profile, with safe defaults', () => {
  const mem = new Map(), store = createStore({ getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) });
  store.createProfile({ avatar: '🦄' });
  assert.deepEqual(audioSettings(store.profile), { music: 'douce', effects: true });
  assert.deepEqual(saveAudioSettings(store, { music: 'normale' }), { music: 'normale', effects: true });
  assert.deepEqual(saveAudioSettings(store, { effects: false }), { music: 'normale', effects: false });
  assert.deepEqual(saveAudioSettings(store, { music: 'fort' }), { music: 'normale', effects: false }, 'unknown level ignored');
  assert.deepEqual(saveAudioSettings(store, { music: 'off', effects: true }), { music: 'off', effects: true });
  assert.equal(JSON.parse(mem.get('licorne.parcours.v3')).profiles[0].settings.audio.music, 'off', 'saved');
  assert.deepEqual(audioSettings(null), { music: 'douce', effects: true });
  assert.ok(MUSIC_LEVELS.normale <= 0.25 && MUSIC_LEVELS.douce < MUSIC_LEVELS.normale && MUSIC_LEVELS.off === 0);
});

test('every effect peaks at or below −12 dBFS', () => {
  for (const [name, def] of Object.entries(EFFECTS)) {
    assert.ok(peakBound(def) <= PEAK, `${name}: ${peakBound(def).toFixed(3)}`);
    for (const p of def) assert.ok(p.d > 0 && p.t >= 0 && p.v > 0 && p.d <= 1, name);
  }
  assert.ok(peakBound(noteRecipe(784)) <= PEAK, 'motif note');
  for (const n of ['tap', 'right', 'wrong', 'sparkle', 'lantern', 'chest', 'fanfare', 'quack']) assert.ok(EFFECTS[n], n);
  assert.ok(Math.abs(20 * Math.log10(PEAK) + 12) < 0.01);
});

test('babble: 3–6 syllables, five moods, one band-pass, a chirp band, never word-like', () => {
  const shapes = {};
  for (const mood of MOODS) for (let seed = 1; seed <= 60; seed++) {
    const p = babblePattern(mood, seed);
    assert.deepEqual(p, babblePattern(mood, seed), 'deterministic');
    assert.ok(p.syllables.length >= 3 && p.syllables.length <= 6, `${mood} ${p.syllables.length}`);
    assert.ok(p.total > 0.3 && p.total <= 1.6, `${mood} lasts ${p.total}`);
    // a single fixed resonance with a low Q: no formant pairs, so no vowels and no words
    assert.equal(typeof p.filter.f, 'number'); assert.ok(p.filter.q <= 1.5 && p.filter.f >= 1000 && p.filter.f <= 2400);
    assert.ok(p.level * Math.max(...p.syllables.map(s => s.v)) * 1.5 <= PEAK, 'peak bound');
    for (const s of p.syllables) {
      for (const f of [s.f0, s.f1]) assert.ok(f >= BABBLE_BAND[0] && f <= BABBLE_BAND[1], `${mood} ${f} Hz`);
      assert.ok(s.d >= 0.05 && s.d <= 0.6 && s.v > 0 && s.v <= 1);
    }
    for (let i = 1; i < p.syllables.length; i++) assert.ok(p.syllables[i].t >= p.syllables[i - 1].t + p.syllables[i - 1].d, 'syllables do not overlap');
    shapes[mood] = shapes[mood] || new Set(); shapes[mood].add(JSON.stringify(p.syllables));
  }
  for (const mood of MOODS) assert.ok(shapes[mood].size > 10, `${mood} varies with the seed`);
  // the moods have their own contours
  const p = m => babblePattern(m, 3).syllables;
  assert.ok(p('hmm').at(-1).f1 > p('hmm').at(-1).f0, 'hmm? rises at the end');
  assert.ok(p('yawn').some(s => s.f1 < s.f0 && s.d >= 0.4), 'yawn: a long falling sigh');
  assert.ok(p('sneeze').at(-1).f0 - p('sneeze').at(-1).f1 > 400, 'sneeze: a sharp drop');
  assert.ok(p('giggle').length >= 4 && p('giggle').every(s => s.d < 0.12), 'giggle: quick');
  assert.ok(p('cheer').at(-1).f1 >= 1000, 'cheer: up high');
});

test('rate limiter: at most one reaction per 1.2 s', () => {
  let now = 0; const lim = rateLimiter(1200, () => now);
  const allowed = [];
  for (now = 0; now <= 6000; now += 100) if (lim.allow()) allowed.push(now);
  assert.deepEqual(allowed, [0, 1200, 2400, 3600, 4800, 6000]);
  for (let i = 1; i < allowed.length; i++) assert.ok(allowed[i] - allowed[i - 1] >= 1200);
  lim.reset(); assert.ok(lim.allow());
});

test('comic beats: a pool of at least 16, every world has plenty, cues are sound', () => {
  assert.ok(GAGS.length >= 16);
  assert.equal(new Set(GAGS.map(g => g.id)).size, GAGS.length);
  for (const h of HABITATS) assert.ok(GAGS.filter(g => fitsHabitat(g, h)).length >= 12, h);
  for (const g of GAGS) {
    assert.ok(g.d >= 1.5 && g.d <= 3.2, g.id);
    for (const [t, kind, name] of g.cues) {
      assert.ok(t >= 0 && t < g.d, g.id);
      assert.ok(kind === 'sfx' ? !!EFFECTS[name] : MOODS.includes(name), `${g.id} cue ${name}`);
    }
  }
  for (const id of ['prout', 'rainbow', 'boing', 'hat', 'sneeze', 'hiccups', 'butterfly', 'trip', 'splash']) assert.ok(GAGS.some(g => g.id === id), id);
  assert.deepEqual(REDUCED_CUES.map(c => c[2]), ['giggle'], 'reduced motion: a giggle only');
});

test('comic beats never repeat within five missions', () => {
  for (const mode of ['world', 'mixed']) for (let run = 0; run < 40; run++) {
    const history = [];
    for (let m = 0; m < 120; m++) {
      const habitat = mode === 'world' ? HABITATS[run % 7] : HABITATS[(m * 3 + run) % 7];
      const id = nextGag(history, { habitat, seed: run * 1000 + m * 17 + 3 });
      assert.ok(!history.slice(-GAG_GAP).includes(id), `${mode} run ${run} mission ${m}: ${id} repeated`);
      assert.ok(fitsHabitat(GAGS.find(g => g.id === id), habitat), `${id} fits ${habitat}`);
      history.push(id);
    }
    // over a long path every fitting beat comes up
    if (mode === 'world') assert.ok(new Set(history).size >= 10);
  }
  assert.equal(nextGag(['prout'], { habitat: 'meadow', seed: 9 }), nextGag(['prout'], { habitat: 'meadow', seed: 9 }), 'deterministic');
});

test('tap reactions: at least four, two taps in a row never look the same', () => {
  assert.ok(REACTIONS.length >= 4);
  for (let i = 0; i < 20; i++) assert.notEqual(reactionFor(i), reactionFor(i + 1));
  for (const r of [...REACTIONS, 'momo', 'animal']) {
    const [kind, name] = REACTION_SOUND[r];
    assert.ok(kind === 'sfx' ? !!EFFECTS[name] : MOODS.includes(name), r);
  }
});

test('lantern post: one lantern per item, bounded, readable spacing', () => {
  assert.equal(lanternLayout(0).n, 0); assert.equal(lanternLayout(-2).n, 0);
  assert.equal(lanternLayout(99).n, MAX_LANTERNS);
  for (let n = 1; n <= MAX_LANTERNS; n++) {
    const L = lanternLayout(n);
    assert.equal(L.bulbs.length, n);
    assert.ok(L.top >= -200 && L.top < L.bulbs.at(-1).y, 'post above the top lantern, not too tall');
    for (let i = 1; i < n; i++) {
      assert.ok(L.bulbs[i].y < L.bulbs[i - 1].y, 'bottom first');
      if (i >= 2) assert.ok(L.bulbs[i - 2].y - L.bulbs[i].y >= 2 * 8 * 1.1, 'same-side lanterns do not overlap');
    }
  }
});
