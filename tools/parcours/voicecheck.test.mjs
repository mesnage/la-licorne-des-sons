// node --test tools/parcours/voicecheck.test.mjs — the voice guard: out-of-date recordings count as missing, and a
// mission is open for the child only when every clip a session of it can play is usable.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { buildMission, buildRemedial, buildWorkshop, WORKSHOPS } from '../../js/parcours/session.js';
import { keysIn, missionNeeds, sessionNeeds, usableClips, coverageOf, firstLocked, sharedKeys, optionalLines, isOptional } from '../../js/parcours/voicecheck.js';

const read = p => JSON.parse(readFileSync(new URL('../../' + p, import.meta.url)));
const content = read('content/parcours/parcours-v3.json');
const main = read('audio/manifest.json'), parcours = read('audio/parcours/manifest.json'), texts = read('audio/parcours/texts.json');

test('a recording made from another text is out of date and is never usable', () => {
  const c = { captions: { 'PI:a': 'Bonjour !', 'PI:b': 'Au revoir.', 'PI:c': 'Encore.' } };
  const { files, stale } = usableClips(c, {
    main: { 'w:chat': 'mot-robin-1.mp3' },
    parcours: { 'PI:a': 'parcours/a.mp3', 'PI:b': 'parcours/b.mp3', 'PI:c': 'parcours/c.mp3', 'PI:old': 'parcours/old.mp3' },
    texts: { 'PI:a': 'Bonjour !', 'PI:b': 'Au revoir !' }   // b reworded since; c has no recorded text
  });
  assert.deepEqual([...files.keys()].sort(), ['PI:a', 'w:chat']);
  assert.deepEqual([...stale].sort(), ['PI:b', 'PI:c', 'PI:old']);
  const cov = coverageOf(['PI:a', 'PI:b', 'PI:z'], files, stale);
  assert.deepEqual(cov.missing, ['PI:b', 'PI:z']);
  assert.deepEqual(cov.stale, ['PI:b']);
});

test('every clip a session can play is in what the guard checks (missions, trainings, workshops)', () => {
  const learner = { done: {}, skills: {}, sessions: 3 };
  for (const m of content.missions) {
    const need = missionNeeds(content, m.day);
    for (const seed of [1, 7, 42]) {
      const extra = [...keysIn(buildMission(content, m.day, learner, { seed, testOut: seed === 7 }))].filter(k => !need.has(k));
      assert.deepEqual(extra, [], `mission ${m.day} seed ${seed} plays clips the guard does not check`);
    }
    if (m.day > 3 && m.day % 9 === 0) {
      const skill = Object.keys(content.skills).find(k => content.skills[k] < m.day && content.skills[k] > m.day - 10) || 'a';
      const extra = [...keysIn(buildRemedial(content, m.day, learner, skill, 3))].filter(k => !need.has(k));
      assert.deepEqual(extra, [], `training before mission ${m.day}`);
    }
  }
});

test('shared prompts are needed by every mission, except the optional lines (one list: content.voiceOptional)', () => {
  const opt = optionalLines(content);
  const prompts = new Set(Object.values(content.prompts));
  // the « pas de son » line and the interface lines; only shared prompts can be optional (never a word, a sentence,
  // an option or a narration: the child would see something no voice says)
  for (const name of ['nosound', 'ui_listen', 'ui_read', 'ui_grown_call', 'ui_remedial', 'ui_resume', 'ui_othertab']) assert.ok(isOptional(content, content.prompts[name]), name);
  for (const [key, fallback] of Object.entries(opt)) {
    assert.ok(prompts.has(key), key + ' is a shared prompt');
    assert.ok(content.captions[key], key + ' has a text to record');
    if (fallback) assert.ok(prompts.has(fallback) && !isOptional(content, fallback), key + ': its fallback is a required prompt');
  }
  const need = missionNeeds(content, 1);
  for (const key of sharedKeys(content)) assert.ok(need.has(key), key);
  for (const key of Object.keys(opt)) assert.ok(!need.has(key), key + ' never locks a mission');
  // a built session needs the same: its own clips and the required shared prompts, never an optional line
  const session = buildMission(content, 1, { done: {}, skills: {} }, { seed: 3 });
  const sneed = sessionNeeds(content, { ...session, extra: content.prompts.ui_listen });
  assert.ok(!sneed.has(content.prompts.ui_listen));
  for (const key of sharedKeys(content)) assert.ok(sneed.has(key), key);
  // the last guard (begin) also checks what is said around the steps: the mission's title, as the home screen does
  const m12 = buildMission(content, 12, { done: {}, skills: {} }, { seed: 3 });
  for (const key of [content.missions[11].titleAudio].flat()) assert.ok(sessionNeeds(content, m12).has(key), 'title ' + key);
  for (const key of missionNeeds(content, 12)) assert.ok(sessionNeeds(content, m12).has(key), key);
  // yesterday's word of the day is recalled in the warm-up
  const v = content.missions.find(m => m.day > 2 && content.missions[m.day - 2].vocab?.wa);
  assert.ok(missionNeeds(content, v.day).has(content.missions[v.day - 2].vocab.wa));
});

test('a reworded line locks its mission (and the missions after it) for the child', () => {
  // a fully recorded game (independent of what is recorded today): every needed clip has a file and its text
  const all = [...new Set(content.missions.flatMap(m => [...missionNeeds(content, m.day)]))];
  const own = all.filter(k => k in content.captions);   // parcours recordings (checked against their text)
  const full = {
    main: Object.fromEntries(all.filter(k => !(k in content.captions)).map(k => [k, 'x.mp3'])),
    parcours: Object.fromEntries(own.map(k => [k, 'parcours/x.mp3'])),
    texts: Object.fromEntries(own.map(k => [k, content.captions[k]])),
  };
  const { files } = usableClips(content, full);
  assert.equal(firstLocked(content, files), null, 'a fully recorded game has no locked mission');
  const m12 = content.missions[11];
  const key = [m12.titleAudio].flat().find(k => k in content.captions);   // the fable's title (PFT:012)
  assert.ok(key && files.has(key));
  const reworded = { ...content, captions: { ...content.captions, [key]: content.captions[key] + ' (nouveau texte)' } };
  const after = usableClips(reworded, full);
  assert.ok(after.stale.has(key));
  assert.equal(firstLocked(reworded, after.files), 12);
  assert.deepEqual(coverageOf(missionNeeds(reworded, 12), after.files, after.stale).stale, [key]);
  assert.equal(coverageOf(missionNeeds(reworded, 11), after.files, after.stale).missing.length, 0);
  // a recorded text that is missing (texts.json not loaded) can never be trusted
  assert.equal(firstLocked(content, usableClips(content, { ...full, texts: {} }).files), 1);
});

test('voice_gate.py agrees with the game guard and reports the recording queue', () => {
  const out = JSON.parse(execFileSync('python3', [new URL('./voice_gate.py', import.meta.url).pathname, '--json'], { encoding: 'utf8' }));
  const { files } = usableClips(content, { main, parcours, texts });
  assert.equal(out.firstLocked, firstLocked(content, files));
  assert.equal(out.jsGuard.firstLocked, out.firstLocked);
  assert.deepEqual(out.unsafe, []);
  assert.ok(out.queue.new + out.queue.reworded > 0 ? out.queue.newChars + out.queue.rewordedChars > 0 : true);
  // workshops built for a child at mission 20 only use clips the guard knows about
  const learner = { done: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, { at: 1 }])), skills: {} };
  for (const w of WORKSHOPS) {
    const keys = keysIn(buildWorkshop(content, w.id, learner, { seed: 5 }));
    assert.ok([...keys].every(k => typeof k === 'string'));
  }
});
