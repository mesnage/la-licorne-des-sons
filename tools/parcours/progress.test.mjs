// node --test tools/parcours/progress.test.mjs — parent tests A and B (6 Dec): the daily minutes are exact, and the
// parents' « Suivi » (js/parcours/progress.js) adds up answers, minutes and activities, and writes a French CSV.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../js/parcours/store.js';
import { createTracker } from '../../js/learning/tracker.js';
import { progressBuckets, activityRows, progressCSV, shownMinutes, groupOf } from '../../js/parcours/progress.js';

const memory = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };

test('A1: short steps count — 300 steps of 2.7 s are 13.5 minutes, and the limit closes the day', () => {
  let t = new Date('2026-12-06T10:00:00').getTime();
  const store = createStore(memory(), { now: () => t });
  store.createProfile({ avatar: '🦄', limit: 10 });
  for (let i = 0; i < 300; i++) { store.addMinutes(2.7 / 60); t += 2700; }
  assert.ok(Math.abs(store.minutesToday() - 13.5) < 0.01, `minutes ${store.minutesToday()}`);
  assert.equal(store.revisionResting(), true, 'the time limit holds');
  assert.equal(store.resting(), true);
  // the roue's and the grown-up's minutes are kept apart and never close the day
  store.addTrainingMinutes(0.01); store.addGrandMinutes(0.02);
  const p = store.profile, k = Object.keys(p.minutes)[0];
  assert.ok(p.trainingMinutes[k] > 0 && p.grandMinutes[k] > 0);
  assert.ok(Math.abs(store.minutesToday() - 13.5) < 0.01);
});

test('A1: a save with grandMinutes of the wrong kind is repaired', () => {
  const mem = memory();
  const store = createStore(mem);
  store.createProfile({ avatar: '🦄' });
  const raw = JSON.parse(mem.getItem('licorne.parcours.v3'));
  raw.profiles[0].grandMinutes = 'oops';
  mem.setItem('licorne.parcours.v3', JSON.stringify(raw));
  assert.deepEqual(createStore(mem).profile.grandMinutes, {});
});

test('B4: answers and minutes per day and per week, activities grouped, CSV with BOM and semicolons', () => {
  let now = new Date('2026-12-06T18:00:00');
  const tr = createTracker(memory(), { now: () => now });
  const MISSION = { label: 'Parcours · missions', category: 'path' }, ROUE = { label: 'La roue des trésors · Lettres · Voyelles', category: 'path' };
  for (let i = 0; i < 5; i++) tr.record('parcours:mission', true, MISSION);
  tr.record('parcours:mission', false, MISSION); tr.complete('parcours:mission', MISSION);
  tr.record('entrainement:voyelles', true, ROUE); tr.record('entrainement:voyelles', false, ROUE);
  tr.complete('parcours:fable-read', { label: 'Parcours · fable : album lu', category: 'path' });
  now = new Date('2026-12-04T09:00:00');
  tr.record('parcours:grand', true, { label: 'Parcours · mots lus avec un grand', category: 'path' });
  const profile = { minutes: { '2026-12-06': 7.25, '2026-12-04': 0.4 }, trainingMinutes: { '2026-12-06': 3.5 }, grandMinutes: { '2026-12-04': 2 } };
  const snap = tr.snapshot(), at = new Date('2026-12-06T20:00:00');
  const days = progressBuckets(snap, profile, { now: at });
  assert.equal(days.length, 14);
  const today = days.at(-1), dec4 = days.at(-3);
  assert.deepEqual([today.start, today.right, today.wrong, today.games], ['2026-12-06', 6, 2, 1], 'an album read is not a game');
  assert.deepEqual(today.minutes, { play: 7.25, roue: 3.5, grand: 0 });
  assert.deepEqual([dec4.right, dec4.minutes.play, dec4.minutes.grand], [1, 0.4, 2]);
  const weeks = progressBuckets(snap, profile, { now: at, period: 'week' });
  assert.equal(weeks.length, 12);
  assert.equal(weeks.at(-1).start, '2026-11-30', 'weeks start on Monday');
  assert.equal(weeks.at(-1).right, 7);
  assert.equal(shownMinutes(0.4), 1); assert.equal(shownMinutes(0), 0); assert.equal(shownMinutes(7.5), 8);
  const rows = activityRows(snap);
  assert.deepEqual(rows.map(r => r.group), ['mission', 'roue', 'grand', 'albums']);
  assert.equal(rows[0].recentRate, 5 / 6);
  assert.equal(rows[1].label, 'La roue des trésors · Lettres · Voyelles');
  assert.equal(groupOf('parcours:C3').id, 'mission'); assert.equal(groupOf('voyelles').id, 'other');
  const csv = progressCSV(snap, profile);
  assert.ok(csv.startsWith('﻿date;groupe;activite;identifiant;'));
  assert.ok(csv.endsWith('\r\n'));
  const lines = csv.slice(1).trim().split('\r\n');
  assert.ok(lines.includes('2026-12-06;Missions;Missions;parcours:mission;5;1;83;1;'));
  assert.ok(lines.includes('2026-12-06;Temps;Temps de jeu (missions, révisions, ateliers);temps:play;;;;;7,3'), lines.join('\n'));
  assert.ok(lines.includes('2026-12-06;Temps;Temps · La roue des trésors;temps:roue;;;;;3,5'));
  assert.ok(lines.includes('2026-12-04;Temps;Temps · Avec un grand (hors écran);temps:grand;;;;;2,0'));
  assert.ok(lines.findIndex(l => l.startsWith('2026-12-04')) < lines.findIndex(l => l.startsWith('2026-12-06')), 'days in order');
});
