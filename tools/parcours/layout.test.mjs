// node --test tools/parcours/layout.test.mjs — where answers go and what the interface says (workstream A)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMission, buildWorkshop, WORKSHOPS } from '../../js/parcours/session.js';
import { region, doorsFit, onDoors } from '../../js/parcours/layout.js';

const content = JSON.parse(readFileSync(new URL('../../content/parcours/parcours-v3.json', import.meta.url)));
const SIZES = [[320, 568], [390, 844], [844, 390], [820, 1180], [1024, 768]];
const missions = [7, 42].flatMap(seed => content.missions.map(m => buildMission(content, m.day, {}, { seed })));
const learner = { done: Object.fromEntries(Array.from({ length: 60 }, (_, i) => [i + 1, { at: 1 }])), skills: {} };
const workshops = WORKSHOPS.map(w => buildWorkshop(content, w.id, learner, { seed: 3 }));

test('each format shows its answers in one place at a given screen size, whatever its labels (UX W4)', () => {
  for (const [w, h] of SIZES) {
    const places = {};
    for (const s of [...missions, ...workshops].flatMap(x => x.steps).filter(x => x.options?.length)) {
      const key = s.fmt + (s.fmt === 'F2' ? '/' + s.prompt : '');
      (places[key] ||= new Set()).add(region(s, w, h));
    }
    for (const [k, v] of Object.entries(places)) assert.equal(v.size, 1, `${k} at ${w}x${h}: ${[...v]}`);
  }
});

test('sideways and narrow phones use cards; portrait phones and tablets use doors for door formats', () => {
  assert.equal(doorsFit(320, 568), false);
  assert.equal(doorsFit(844, 390), false);
  for (const [w, h] of [[390, 844], [820, 1180], [1024, 768]]) assert.equal(doorsFit(w, h), true);
  const zwj = { fmt: 'F4', options: [{ pic: '👩‍🚒' }, { pic: '🧑‍🍳' }, { pic: '👨‍👩‍👧' }] };
  assert.equal(onDoors(zwj), true, 'picture doors even for long ZWJ emoji');
  assert.equal(onDoors({ fmt: 'F2', prompt: 'f2_syll', options: [1, 2, 3, 4] }), false, 'four claps stay cards');
  assert.equal(onDoors({ fmt: 'STORY', options: [1, 2, 3] }), true, 'story answers use the doors like F5');
});

test('the answer area changes side at most once per stop in every mission (UX req 4)', () => {
  for (const [w, h] of SIZES) {
    for (const m of missions) {
      const flips = {};
      let prev = null;
      for (const s of m.steps) {
        const side = region(s, w, h);
        if (side === 'none') continue;   // nothing to answer: no answer area (explanations, word of the day)
        if (prev && prev.stop === s.stop && prev.side !== side) flips[s.stop] = (flips[s.stop] || 0) + 1;
        prev = { stop: s.stop, side };
      }
      for (const [stop, n] of Object.entries(flips)) assert.ok(n <= 1, `mission ${m.day} stop ${stop} at ${w}x${h}: ${n} switches`);
    }
  }
});

test('interface lines exist, are optional until recorded and never talk about doors in the demo', () => {
  for (const k of ['ui_listen', 'ui_read', 'ui_grown_call', 'ui_remedial', 'ui_resume', 'ui_othertab']) {
    assert.ok(content.prompts[k], k);
    assert.ok(Object.hasOwn(content.voiceOptional, content.prompts[k]), k + ' optional');
    assert.ok(content.captions[content.prompts[k]], k + ' text');
  }
  // the demo hand points at doors or at cards: its line says « la bonne réponse », never « porte » or « bouton »
  assert.doesNotMatch(content.captions[content.prompts.demo], /porte|bouton/);
  for (const k of Object.keys(content.voiceOptional)) assert.doesNotMatch(content.captions[k] || '', /\/[a-zé]+\//, 'no sound notation');
});

test('the shared praise fits every format: never « Bien lu » after a listening game (UX W5)', () => {
  for (const k of content.positive) assert.doesNotMatch(content.captions[k] || '', /\blu\b|\blire\b/i, k);
});
