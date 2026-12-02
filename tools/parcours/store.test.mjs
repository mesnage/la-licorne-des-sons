// node --test tools/parcours/store.test.mjs — saved progress: safe defaults, migrations, backups, import/export.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, STORE_KEY, BACKUP_KEY, SCHEMA, migrate, dayKey } from '../../js/parcours/store.js';

function memory(initial = {}, { failOn = () => false } = {}) {
  const m = new Map(Object.entries(initial));
  return {
    m,
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (failOn(k, v)) throw new Error('QuotaExceededError'); m.set(k, String(v)); },
    removeItem: k => m.delete(k)
  };
}
const backups = mem => JSON.parse(mem.getItem(BACKUP_KEY) || '[]');

test('a new profile starts without test mode and without the food/TV wheel', () => {
  const store = createStore(memory());
  const p = store.createProfile({ avatar: '🦄' });
  assert.equal(p.settings.captions, false);
  assert.equal(p.settings.wheel, false);
  assert.equal(p.workshop, null);
});

test('version 2 saves migrate (revisions, 2 Dec): missions stay done (yellow), no revision yet, chests kept, a copy first', () => {
  const v2 = { version: 2, active: 'a', profiles: [{ id: 'a', avatar: '🦄', done: { 1: { at: 5 }, 2: { at: 6 }, 3: { at: 7 }, 4: { at: 8 }, 5: { at: 9 } }, chests: [0], stickers: [1, 2, 3, 4, 5],
    current: { session: { kind: 'NEW', day: 6, steps: [] }, index: 2, v: 5 }, settings: { limit: 15 } }] };
  const mem = memory({ [STORE_KEY]: JSON.stringify(v2) });
  const p = createStore(mem).profile;
  assert.deepEqual(Object.keys(p.done), ['1', '2', '3', '4', '5']);
  assert.deepEqual(p.rev, {});
  assert.equal(p.revision, null);
  assert.deepEqual(p.chests, [0], 'a chest received by the old rule is never taken away');
  assert.equal(p.current.index, 2, 'a half-finished mission survives');
  assert.equal(JSON.parse(mem.getItem(STORE_KEY)).version, 3);
  assert.equal(JSON.parse(backups(mem)[0].raw).version, 2);
});

test('corrupt saved data is copied before anything overwrites it', () => {
  const mem = memory({ [STORE_KEY]: '{"version":1,"profiles":[{"id":"a","done":{"1":' });
  const store = createStore(mem);
  assert.equal(store.problem, 'corrupt');
  assert.equal(store.profiles.length, 0);
  store.createProfile({ avatar: '🐻' });          // the first write
  const kept = backups(mem);
  assert.equal(kept.length, 1);
  assert.equal(kept[0].reason, 'corrupt');
  assert.ok(kept[0].raw.startsWith('{"version":1,"profiles":[{"id":"a"'));
  assert.equal(store.backups()[0].readable, false);
});

test('a save from a newer version is kept aside, never silently lost', () => {
  const raw = JSON.stringify({ version: SCHEMA + 1, profiles: [{ id: 'x', done: { 1: { at: 1 } } }], active: 'x' });
  const mem = memory({ [STORE_KEY]: raw });
  const store = createStore(mem);
  assert.equal(store.problem, 'newer');
  store.createProfile({});
  assert.equal(backups(mem)[0].raw, raw);
  assert.match(store.importText(raw).error, /plus récente/);
});

test('when the copy cannot be written, unreadable data is not overwritten at all', () => {
  const raw = 'not json';
  const mem = memory({ [STORE_KEY]: raw }, { failOn: k => k === BACKUP_KEY });
  const store = createStore(mem);
  assert.equal(store.problem, 'backup-failed');
  assert.equal(store.persistent, false);
  store.createProfile({});
  store.update(p => { p.done[1] = { at: 1 }; });
  assert.equal(mem.getItem(STORE_KEY), raw);
});

test('version 1 saves migrate: test mode off, wheel waits for a parent, workshops leave the mission slot', () => {
  const v1 = {
    version: 1, active: 'a', profiles: [{
      id: 'a', avatar: '🦄', done: { 1: { at: 5, firstOk: 4, scored: 6 }, 2: { at: 6 } }, skills: {}, log: [], minutes: {}, flags: [], adult: [], stickers: [1, 2], chests: [],
      settings: { wheel: true, limit: 15, school: [], captions: true },
      current: { session: { kind: 'WORKSHOP', steps: [] }, index: 3, v: 5 }
    }]
  };
  const mem = memory({ [STORE_KEY]: JSON.stringify(v1) });
  const store = createStore(mem);
  const p = store.profile;
  assert.equal(store.problem, null);
  assert.equal(p.settings.captions, false);
  assert.equal(p.settings.wheel, false);
  assert.ok(p.flags.some(f => f.kind === 'wheel'));
  assert.equal(p.current, null);
  assert.deepEqual(p.done[1], { at: 5, firstOk: 4, scored: 6 });
  assert.equal(JSON.parse(mem.getItem(STORE_KEY)).version, SCHEMA);
  assert.equal(backups(mem)[0].reason, 'migration');
  assert.equal(JSON.parse(backups(mem)[0].raw).version, 1);
  // a half-finished mission survives the migration
  const mission = { ...v1, profiles: [{ ...v1.profiles[0], current: { session: { kind: 'NEW', day: 3, steps: [] }, index: 4, v: 5 } }] };
  assert.equal(migrate(JSON.parse(JSON.stringify(mission))).profiles[0].current.index, 4);
});

test('export then import restores every child exactly', () => {
  const a = createStore(memory());
  a.createProfile({ avatar: '🦄' });
  a.update(p => { p.done[1] = { at: 1, firstOk: 5, scored: 6 }; p.minutes['2026-11-28'] = 7.5; p.stickers.push(1); });
  a.answer({ fmt: 'F1', skills: ['a'], answer: 'a', options: [{ id: 'a' }, { id: 'o' }] }, false, { sessionId: 's', day: 1, chose: 'o' });
  a.createProfile({ avatar: '🐸' });
  const file = a.export();
  const memB = memory();
  const b = createStore(memB);
  b.createProfile({ avatar: '🐼' });
  const r = b.importText(file);
  assert.equal(r.ok, true);
  assert.equal(r.profiles, 2);
  const strip = s => JSON.parse(JSON.stringify(s.profiles));
  assert.deepEqual(strip(b), strip(a));
  // the progress that was there before is kept as a copy
  assert.equal(backups(memB).at(-1).reason, 'import');
  assert.equal(b.restore(backups(memB).length - 1).ok, true);
  assert.equal(b.profiles[0].avatar, '🐼');
});

test('import refuses files that are not a progress export, and changes nothing', () => {
  const store = createStore(memory());
  store.createProfile({ avatar: '🦄' });
  const before = store.export();
  assert.equal(store.importText('{"hello":1}').ok, false);
  assert.equal(store.importText('nope').ok, false);
  assert.equal(store.importText(JSON.stringify({ version: 2, profiles: [] })).ok, false);
  assert.equal(JSON.parse(store.export()).profiles[0].id, JSON.parse(before).profiles[0].id);
});

test('one copy a day of the good state, and a copy before deleting a child', () => {
  let now = new Date('2026-11-28T10:00:00').getTime();
  const mem = memory();
  const store = createStore(mem, { now: () => now });
  const p = store.createProfile({});
  store.update(q => { q.done[1] = { at: now }; });
  now = new Date('2026-11-29T09:00:00').getTime();
  store.update(q => { q.done[2] = { at: now }; });
  store.update(q => { q.done[3] = { at: now }; });
  const daily = backups(mem).filter(b => b.reason === 'daily');
  assert.equal(daily.length, 1);
  assert.ok(JSON.parse(daily[0].raw).profiles[0].done[1]);
  store.deleteProfile(p.id);
  assert.equal(backups(mem).at(-1).reason, 'delete');
  assert.ok(JSON.parse(backups(mem).at(-1).raw).profiles[0].done[3]);
});

test('a replayed mission keeps its first record and counts the replay', () => {
  const store = createStore(memory());
  store.createProfile({});
  let first;
  store.update(p => { first = store.finishDay(p, 4, { firstOk: 3, scored: 10 }); });
  assert.equal(first, true);
  store.update(p => { first = store.finishDay(p, 4, { firstOk: 9, scored: 10 }); });
  assert.equal(first, false);
  const d = store.profile.done[4];
  assert.equal(d.firstOk, 3);
  assert.equal(d.replays, 1);
  assert.equal(d.last.firstOk, 9);
  // a mission skipped by the debug start (placed) counts as a first play
  store.update(p => { p.done[5] = { at: 1, placed: true }; first = store.finishDay(p, 5, { firstOk: 2, scored: 4 }); });
  assert.equal(first, true);
  assert.equal(store.profile.done[5].placed, undefined);
});

test('the answer log keeps what was asked and what she chose (confusions)', () => {
  const store = createStore(memory());
  store.createProfile({});
  store.answer({ fmt: 'F1', skills: ['b'], answer: 'b', options: [{ id: 'b' }, { id: 'd' }, { id: 'p' }] }, false, { sessionId: 's', day: 50, chose: 'd' });
  store.answer({ fmt: 'F6', skills: ['ENCODE'], answer: ['m', 'a'] }, true, { sessionId: 's', day: 50 });
  const [f1, f6] = store.profile.log;
  assert.deepEqual([f1.t, f1.c, f1.o], ['b', 'd', ['b', 'd', 'p']]);
  assert.equal(f6.t, undefined);
  assert.equal(store.profile.skills.b.attempts, 1);
});

test('one mission a day: after it Paillette sleeps until tomorrow, unless a parent grants one more', () => {
  const m = new Map(); let t = new Date(2026, 10, 30, 17).getTime();
  const store = createStore({ getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }, { now: () => t });
  store.createProfile({ avatar: '🦄' });
  store.update(p => { p.done[1] = { at: t - 86400000 * 3, placed: true }; });   // placed (test-out) days never count
  assert.equal(store.resting(), false);
  store.update(p => store.finishDay(p, 2, { score: 1 }));
  assert.equal(store.resting(), true, 'today\'s mission is done');
  store.update(p => store.finishDay(p, 2, { score: 1 }));   // a replay is not a new mission
  store.update(p => { p.extraToday = [dayKey(new Date(t))]; });
  assert.equal(store.resting(), false, 'one more granted');
  store.update(p => store.finishDay(p, 3, { score: 1 }));
  assert.equal(store.resting(), true, 'the granted one is done');
  t += 86400000;
  assert.equal(store.resting(), false, 'a new day');
});

/* ---------- Bug fixes B1 (alpha testing, 2 Dec: /home/claude/final/alpha/limites.md) ---------- */
test('B1: a partial save (null fields, null entries, a broken slot, an HTML avatar) gets safe defaults', () => {
  const raw = { version: 3, active: 'pA', profiles: [{ id: 'pA', avatar: '<img src=x onerror="window.__xss=1">', done: { 1: { at: 5 }, 2: null }, minutes: null, rev: null, chests: null,
    log: [null, { day: 1, ok: true }], skills: null, flags: null, settings: { limit: null, wheel: 'yes', school: null }, sessions: null,
    current: { session: null, index: 2, v: 5 }, revision: { session: { kind: 'REVISION', steps: null } }, pendingEnd: 3 }] };
  const store = createStore(memory({ [STORE_KEY]: JSON.stringify(raw) }));
  const p = store.profile;
  assert.equal(store.problem, null);
  assert.deepEqual(Object.keys(p.done), ['1']);
  assert.deepEqual(p.minutes, {}); assert.deepEqual(p.rev, {}); assert.deepEqual(p.chests, []); assert.deepEqual(p.skills, {}); assert.deepEqual(p.flags, []);
  assert.equal(p.log.length, 1);
  assert.equal(p.settings.limit, 15); assert.equal(p.settings.wheel, false); assert.deepEqual(p.settings.school, []);
  assert.equal(p.sessions, 0);
  assert.equal(p.current, null); assert.equal(p.revision, null); assert.equal(p.pendingEnd, null);
  assert.equal(p.avatar, '🦄', 'an avatar is one of the game animals');
  assert.equal(store.nextDay(), 2);
  // the same file imported by a parent
  const other = createStore(memory());
  assert.equal(other.importText(JSON.stringify(raw)).ok, true);
  assert.deepEqual(other.profile.minutes, {});
});

test('B1: an almost full storage never pushes the copy of unreadable data out for a daily copy', () => {
  const m = new Map(); let limit = Infinity, t = Date.parse('2026-12-01T10:00:00');
  const storage = { getItem: k => m.get(k) ?? null, removeItem: k => m.delete(k),
    setItem: (k, v) => { const total = [...m].filter(([x]) => x !== k).reduce((a, [, x]) => a + x.length, 0) + v.length; if (total > limit) throw new Error('QuotaExceededError'); m.set(k, v); } };
  m.set(STORE_KEY, '{"version":3,"profiles":[{"id":"x","pad":"' + 'y'.repeat(6000) + '"');
  let store = createStore(storage, { now: () => t });
  assert.equal(store.problem, 'corrupt');
  store.createProfile({});
  for (let i = 0; i < 30; i++) store.update(p => { p.log.push({ day: 1, ok: true, at: t, pad: 'x'.repeat(200) }); });
  t += 864e5; limit = [...m].reduce((a, [, x]) => a + x.length, 0) + 5000;
  store = createStore(storage, { now: () => t });
  store.update(p => { p.welcomed = true; });
  assert.deepEqual(JSON.parse(m.get(BACKUP_KEY)).map(b => b.reason), ['corrupt']);
  // five copies already, none daily: the daily copy gives way, the others stay
  limit = Infinity;
  m.set(BACKUP_KEY, JSON.stringify(['corrupt', 'newer', 'migration', 'corrupt', 'newer'].map((reason, i) => ({ at: i, reason, raw: 'r' + i }))));
  t += 864e5; store = createStore(storage, { now: () => t }); store.update(p => { p.welcomed = false; });
  assert.deepEqual(JSON.parse(m.get(BACKUP_KEY)).map(b => b.reason), ['corrupt', 'newer', 'migration', 'corrupt', 'newer']);
});

test('B1: a mission begun before midnight and finished just after counts for the day it was begun', () => {
  let t = new Date(2026, 11, 3, 23, 58).getTime();
  const store = createStore(memory(), { now: () => t });
  store.createProfile({});
  const begun = dayKey(new Date(t));
  t = new Date(2026, 11, 4, 0, 3).getTime();
  store.update(p => { store.finishDay(p, 3, { firstOk: 5, scored: 6, played: begun }); });
  assert.equal(store.resting(), false, 'the 4th is a new day: one mission is still open');
  store.update(p => { store.finishDay(p, 4, { firstOk: 5, scored: 6 }); });
  assert.equal(store.resting(), true);
});

test('B1: after mission 100 the path is finished', () => {
  const store = createStore(memory());
  store.createProfile({});
  store.update(p => { for (let d = 1; d <= 99; d++) p.done[d] = { at: 1 }; });
  assert.equal(store.finished(), false);
  store.update(p => { p.done[100] = { at: 1 }; });
  assert.equal(store.finished(), true);
});
