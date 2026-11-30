// node --test tools/parcours/insights.test.mjs — the parents' area: human labels, honest numbers, one action, the gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMission } from '../../js/parcours/session.js';
import { skillLabel, tally, confusions, wordMistakes, soundRows, weekSummary, weeklyAction, frenchNumber, gateChallenge, missionRows } from '../../js/parcours/insights.js';
import { emptyProfile } from '../../js/parcours/store.js';
import { record, emptySkill } from '../../js/parcours/mastery.js';

const content = JSON.parse(readFileSync(new URL('../../content/parcours/parcours-v3.json', import.meta.url)));
const RAW = /_|^CL\d$|^(PA|ENCODE|SENT|VOCAB|ORAL|UNKNOWN)$|FW:/;

test('every skill the parent can see has a human label (no internal keys)', () => {
  const keys = new Set(Object.keys(content.skills));
  for (const m of content.missions) for (const s of buildMission(content, m.day, {}, { seed: 3 }).steps) (s.skills || []).forEach(k => keys.add(k));
  for (const k of keys) {
    const label = skillLabel(content, k);
    assert.ok(label && !RAW.test(label.replace(/« [^»]* »/g, '')), `${k} -> ${label}`);
    assert.ok(!/\b(e_schwa|e_silent|CL1|CL2|CL3|silent_final|s_z|c_soft|g_soft|er_final|m_nasal|ent_verb|e_closed)\b/.test(label), `${k} -> ${label}`);
  }
  assert.equal(skillLabel(content, 'ch'), '« ch »');
  assert.equal(skillLabel(content, 'FW:les'), 'petit mot « les »');
});

test('first answers per family: listening apart from reading, help counted apart', () => {
  const log = [
    { fmt: 'F1', ok: true, assisted: false, at: 10 }, { fmt: 'F1', ok: false, assisted: false, at: 10 },
    { fmt: 'F5', ok: true, assisted: true, at: 10 }, { fmt: 'F4', ok: true, assisted: false, at: 10 },
    { fmt: 'F2', ok: true, assisted: false, at: 10 }, { fmt: 'STORY', ok: false, assisted: false, at: 10 },
    { fmt: 'F8', ok: true, assisted: false, at: 1 }   // before the week
  ];
  const t = tally(log, 5);
  assert.deepEqual(t.letters, { ok: 1, helped: 0, total: 2 });
  assert.deepEqual(t.words, { ok: 1, helped: 1, total: 2 });
  assert.deepEqual(t.listening, { ok: 1, helped: 0, total: 2 });
  assert.deepEqual(t.sentences, { ok: 0, helped: 0, total: 0 });
});

test('confusions count real mix-ups, out of the times both letters were offered together', () => {
  const f1 = (t, c, o) => ({ fmt: 'F1', t, c, o, ok: t === c, assisted: false, at: 1 });
  const log = [f1('b', 'd', ['b', 'd', 'p']), f1('d', 'b', ['d', 'b', 'a']), f1('b', 'b', ['b', 'd', 'o']), f1('a', 'a', ['a', 'o', 'b']), f1('p', 'b', ['p', 'b', 't'])];
  const c = confusions(log);
  const bd = c.find(x => x.a === 'b' && x.b === 'd');
  assert.deepEqual([bd.confused, bd.together], [2, 3]);
  assert.ok(!c.some(x => x.confused === 0));
  // words: what was written and what she chose
  const w = wordMistakes([{ fmt: 'F4', ok: false, t: 'lune', c: 'lame', at: 2 }, { fmt: 'F9', ok: false, t: 'vrai', c: 'licorne', at: 3 }]);
  assert.deepEqual(w.map(x => [x.written, x.chose]), [['lune', 'lame']]);
});

test('the per-sound score uses only the letter game for that sound', () => {
  const p = emptyProfile('x', '🦄');
  p.log = [{ fmt: 'F1', t: 'a', c: 'a', ok: true, assisted: false, skills: ['a'], at: 1 }, { fmt: 'F5', ok: false, skills: ['a', 'l'], at: 1 }, { fmt: 'F1', t: 'a', c: 'o', ok: false, assisted: false, skills: ['a'], at: 2 }];
  const a = soundRows(content, p).find(r => r.g === 'a');
  assert.deepEqual([a.ok, a.total], [1, 2]);
});

test('the week: missions really played, new sounds by name, one concrete action', () => {
  const now = new Date('2026-11-29T18:00:00').getTime();
  const p = emptyProfile('x', '🦄');
  assert.equal(weeklyAction(content, p, now).kind, 'start');
  for (let d = 1; d <= 22; d++) p.done[d] = { at: now - (d > 19 ? 1 : 10) * 864e5, firstOk: 8, scored: 10 };
  p.done[23] = { at: now, placed: true };
  p.minutes = { '2026-11-29': 9 };
  const w = weekSummary(content, p, now);
  assert.equal(w.missions, 3);
  assert.equal(w.days, 1);
  assert.ok(w.newSounds.length >= 1 && w.newSounds.every(x => !RAW.test(x.replace(/« [^»]* »/g, ''))), w.newSounds.join());
  assert.equal(weeklyAction(content, p, now).kind, 'rhythm');
  // a frequent confusion becomes the action of the week
  const f1 = (t, c) => ({ fmt: 'F1', t, c, o: ['b', 'd', 'a'], ok: t === c, assisted: false, at: now });
  p.log = [f1('b', 'd'), f1('d', 'b'), f1('b', 'b')];
  const action = weeklyAction(content, p, now);
  assert.equal(action.kind, 'confusion');
  assert.match(action.text, /« b » et « d »/);
  // a sound that needs revision, with the home activity of its mission
  p.log = [];
  let s = emptySkill(); for (let i = 0; i < 4; i++) s = record(s, i === 0, 'S' + i);
  p.skills.ou = s;
  assert.equal(weeklyAction(content, p, now).kind, 'weak');
  assert.equal(missionRows(content, p).length, 22);
});

test('French numbers for the gate', () => {
  const cases = { 0: 'zéro', 16: 'seize', 17: 'dix-sept', 21: 'vingt et un', 22: 'vingt-deux', 70: 'soixante-dix', 71: 'soixante et onze', 77: 'soixante-dix-sept',
    80: 'quatre-vingts', 81: 'quatre-vingt-un', 90: 'quatre-vingt-dix', 99: 'quatre-vingt-dix-neuf', 100: 'cent', 101: 'cent un', 180: 'cent quatre-vingts',
    200: 'deux cents', 271: 'deux cent soixante et onze', 999: 'neuf cent quatre-vingt-dix-neuf' };
  for (const [n, w] of Object.entries(cases)) assert.equal(frenchNumber(Number(n)), w, n);
});

test('the parents\' gate: at most 1 % of random taps pass (one chance in a thousand)', () => {
  let seed = 12345;
  const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  let passed = 0;
  const N = 100000;
  for (let i = 0; i < N; i++) {
    const c = gateChallenge(rand);
    assert.ok(c.n >= 100 && c.n <= 999 && /\D/.test(c.words) && !/\d/.test(c.words));
    const taps = [0, 1, 2].map(() => String(Math.floor(rand() * 10))).join('');
    if (taps === c.digits) passed++;
  }
  assert.ok(passed / N <= 0.01, `${passed} of ${N}`);
});
