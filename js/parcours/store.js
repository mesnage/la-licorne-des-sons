/* Local, per-profile progress for the 100-mission path. One key, versioned with step-by-step migrations; older saves
 * of the game are never touched. Nothing that cannot be read is ever overwritten without a copy first: corrupt data,
 * a save written by a newer version, the state before a migration, an import or a deletion all go to a backup key
 * (also one copy a day of the good state), and a parent can export, import and restore. */
import { record, emptySkill } from './mastery.js';

export const STORE_KEY = 'licorne.parcours.v3';
export const BACKUP_KEY = 'licorne.parcours.v3.backups';
/** Version of the saved data (not of the content). Raise it with a migration below. */
export const SCHEMA = 3;
/** Copies that are the only one of their kind: never pushed out to make room for a daily copy (B1). */
const PRECIOUS = ['corrupt', 'newer', 'migration'];
const AVATARS = ['🦄', '🐻', '🦊', '🐰', '🐼', '🐸'];
export const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

export function emptyProfile(id, avatar) {
  return {
    id, avatar, created: Date.now(),
    done: {},            // day -> {at, firstOk, scored, placed?, replays?, last?}: the first play is kept, replays are counted
    current: null,       // the half-finished mission or training {session, index, results, sessionId, startedAt, v}
    workshop: null,      // the workshop being played: its own slot, so it never replaces a half-finished mission
    revision: null,      // the revision exercise being played (its own slot: never replaces a half-finished mission)
    pendingEnd: null,    // ending ritual of a finished mission not shown yet (quit during the final walk, reload)
    rev: {},             // day -> {1: time, 2: time}: the two revision exercises done (both = a green stone; revision.js)
    skills: {},          // skill -> mastery record (+ lastSession)
    sessions: 0,         // completed sessions (missions + reviews)
    remediations: 0,     // consecutive remedial sessions before the current new mission
    stickers: [],        // days with a sticker
    chests: [],          // chest numbers opened (chest g = missions 5g+1…5g+5 all green; one received earlier stays)
    adult: [],           // {day, at, items:[{t, ok}]} reading aloud scored by an adult
    grand: {},           // day -> {at, done, items:[{t, ok: true|false|null}]}: « Avec un grand », five words read aloud (owner, 6 Dec)
    minutes: {},         // dayKey -> minutes (missions, revisions, workshops: the parents' daily time)
    trainingMinutes: {}, // dayKey -> minutes of « Entraînement »: kept apart, never in the daily time (owner, r2)
    grandMinutes: {},    // dayKey -> minutes of « Avec un grand » (the grown-up's card): never screen time, tracker only
    training: null,      // never kept: a free practice round is not resumed (an older save's slot is dropped)
    log: [],             // last 400 first answers {day, fmt, ok, assisted, at, skills, t?, c?, o?}
    flags: [],           // parent notices
    audio: [],           // last sound failures {at, key, where} (parents' area)
    ceremonyDue: null,   // the book (day) whose end-of-world celebration has not been seen yet (B1)
    // captions (adults' test mode) and the family wheel are off until a parent turns them on
    // (the parents' story switch is gone: Les Fables enchantées are the only stories, 6 Dec 2026)
    settings: { wheel: false, limit: 15, cursive: false, school: [], captions: false },
    fables: {}           // fable id -> {opened, read, bedtime, original: [times], obs: {asks, retell, reread, steady}} (parents' view)
  };
}

/** Step-by-step migrations of the saved state: MIGRATIONS[n] turns version n into version n + 1. */
export const MIGRATIONS = {
  1(state) {
    for (const p of state.profiles) {
      p.settings = p.settings || {};
      // test mode used to be on by default: voiceless missions then started for the child with captions she cannot read
      p.settings.captions = false;
      // the wheel's box was ticked by default (food and TV prizes): it now waits for a parent's explicit choice
      if (p.settings.wheel) {
        p.settings.wheel = false;
        (p.flags = p.flags || []).push({ at: Date.now(), kind: 'wheel', text: 'La roue des cadeaux (bonbons, chocolat, télévision, pièce) est désormais désactivée par défaut. Vous pouvez la réactiver dans Réglages.' });
      }
      // a workshop used to be saved in the mission's slot (and replaced a half-finished mission)
      if (p.current?.session?.kind === 'WORKSHOP' || p.current?.session?.kind === 'PLACEMENT') p.current = null;
      delete p.placement;
      p.workshop = null;
      p.pendingEnd = null;
      p.audio = p.audio || [];
    }
    state.version = 2;
    return state;
  },
  /** Revisions (2 Dec): a mission done stays done (a yellow stone); its two revision exercises are new, so no stone is
   * green yet. Chests already received are kept as they are (a reward is never taken away). */
  2(state) {
    for (const p of state.profiles) {
      p.rev = p.rev && typeof p.rev === 'object' ? p.rev : {};
      p.revision = null;
      p.chests = Array.isArray(p.chests) ? p.chests : [];
    }
    state.version = 3;
    return state;
  }
};

/** Brings a parsed state to SCHEMA. Returns null when it cannot be read (unknown shape or a newer version). */
export function migrate(state) {
  if (!state || typeof state !== 'object' || !Array.isArray(state.profiles)) return null;
  let v = Number(state.version) || 0;
  if (v < 1 || v > SCHEMA) return null;
  while (v < SCHEMA) { state = MIGRATIONS[v](state); v = state.version; }
  // fill fields added later, so an older or partial profile never breaks the game; a field that is there but of the
  // wrong kind (null, a number instead of a list…: a partial save, a file repaired by hand) gets its default too (B1)
  state.profiles = state.profiles.filter(p => p && typeof p === 'object' && typeof p.id === 'string' && p.id).map(p => sanitize(p));
  if (!state.profiles.some(p => p.id === state.active)) state.active = state.profiles[0]?.id || null;
  return state;
}

const empty = () => ({ version: SCHEMA, profiles: [], active: null });

const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const kind = v => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);
/** A saved session slot (mission, workshop, revision) is kept only with a session and its list of steps (app.js
 * playableSlot also refuses an empty one at ▶). */
const slotOk = c => isObj(c) && isObj(c.session) && Array.isArray(c.session.steps) && c.session.steps.every(isObj);
/** Every field of a saved profile with the kind the game expects (B1: `done: null` broke the home screen). */
export function sanitize(p) {
  const base = emptyProfile(p.id, AVATARS.includes(p.avatar) ? p.avatar : AVATARS[0]);
  const out = { ...base };
  for (const [k, v] of Object.entries(p)) {
    if (k === 'avatar' || k === 'settings') continue;
    if (!(k in base) || base[k] === null || kind(v) === kind(base[k])) out[k] = v;
  }
  // the avatar is one of the game's animals (an imported file could carry HTML)
  out.avatar = base.avatar;
  for (const k of ['current', 'workshop', 'revision']) if (!slotOk(out[k])) out[k] = null;
  if (!isObj(out.pendingEnd)) out.pendingEnd = null;
  if (out.ceremonyDue !== null && !Number.isInteger(out.ceremonyDue)) out.ceremonyDue = null;
  for (const k of ['sessions', 'remediations']) if (!Number.isFinite(out[k]) || out[k] < 0) out[k] = 0;
  // the entries of the maps and lists: a mission done is an object, a revision a {1: time, 2: time} object…
  out.done = Object.fromEntries(Object.entries(out.done).filter(([d, v]) => /^\d+$/.test(d) && isObj(v)));
  out.rev = Object.fromEntries(Object.entries(out.rev).filter(([d, v]) => /^\d+$/.test(d) && isObj(v)));
  out.grand = Object.fromEntries(Object.entries(out.grand).filter(([d, v]) => /^\d+$/.test(d) && isObj(v) && Array.isArray(v.items)));
  out.skills = Object.fromEntries(Object.entries(out.skills).filter(([, v]) => isObj(v)));
  out.minutes = Object.fromEntries(Object.entries(out.minutes).filter(([, v]) => Number.isFinite(v)));
  out.trainingMinutes = Object.fromEntries(Object.entries(out.trainingMinutes).filter(([, v]) => Number.isFinite(v)));
  out.grandMinutes = Object.fromEntries(Object.entries(out.grandMinutes).filter(([, v]) => Number.isFinite(v)));
  // « Entraînement » rounds are never resumed: the slot an earlier version left in the save goes (alpha r2 bug 4)
  out.training = null;
  if (out.consolidation) {
    out.consolidation = Object.fromEntries(Object.entries(out.consolidation)
      .filter(([unit, rows]) => /^(?:[1-9]|10)$/.test(unit) && Array.isArray(rows))
      .map(([unit,rows]) => [unit, rows.filter(r => isObj(r) && typeof r.key === 'string' &&
        typeof r.variant === 'string' && typeof r.ok === 'boolean').slice(-400)]));
  }
  for (const k of ['log', 'flags', 'audio', 'adult']) out[k] = out[k].filter(isObj);
  for (const k of ['stickers', 'chests']) out[k] = out[k].filter(Number.isInteger);
  if (out.extraToday !== undefined && !Array.isArray(out.extraToday)) delete out.extraToday;
  if (out.roomSeen !== undefined && !Array.isArray(out.roomSeen)) delete out.roomSeen;
  const set = isObj(p.settings) ? p.settings : {};
  out.settings = { ...base.settings };
  for (const [k, v] of Object.entries(set)) if (!(k in base.settings) || kind(v) === kind(base.settings[k])) out.settings[k] = v;
  out.settings.school = out.settings.school.filter(x => typeof x === 'string');
  // an older save chose the stories (« paillette » or « fables »): the fables are the only ones now
  delete out.settings.stories;
  if (!(out.settings.limit > 0)) out.settings.limit = base.settings.limit;
  return out;
}

const exact = v => Math.round(v * 1e4) / 1e4;

export function createStore(storage, { now = () => Date.now() } = {}) {
  let state = null, persistent = true, problem = null, protect = false, lastDaily = null;

  function readBackups() {
    try { const list = JSON.parse(storage.getItem(BACKUP_KEY) || '[]'); return Array.isArray(list) ? list : []; } catch (e) { return []; }
  }
  /** Keeps a copy of raw saved data. At most five copies; the daily copies make room first. */
  function backup(raw, reason) {
    if (!raw) return true;
    const list = readBackups().filter(b => b && typeof b.raw === 'string');
    if (list.some(b => b.raw === raw)) return true;
    list.push({ at: now(), reason, raw });
    while (list.length > 5) {
      // the daily copies go first, then the other ordinary ones; an unreadable or newer copy goes last (B1)
      let i = list.findIndex(b => b.reason === 'daily');
      if (i < 0) i = list.findIndex(b => !PRECIOUS.includes(b.reason));
      list.splice(i >= 0 ? i : 0, 1);
    }
    const write = l => { try { storage.setItem(BACKUP_KEY, JSON.stringify(l)); return true; } catch (e) { return false; } };
    if (write(list)) return true;
    // not enough room (B1): the daily copies make room first. A daily copy never pushes out another copy: it gives up
    // (the copy of unreadable data, of a newer version or before a migration is the only one of its kind).
    const mine = list[list.length - 1], others = list.slice(0, -1);
    const kept = others.filter(b => b.reason !== 'daily');
    if (reason === 'daily') return false;
    if (write([...kept, mine])) return true;
    const precious = kept.filter(b => PRECIOUS.includes(b.reason));
    if (write([...precious, mine])) return true;
    // unreadable data now: keep at least this copy; anything else never pushes out an unreadable one
    if (PRECIOUS.includes(reason) && (reason !== 'migration' || !precious.length)) return write([mine]);
    return false;
  }

  function load() {
    let raw = null;
    problem = null; protect = false;
    try { raw = storage.getItem(STORE_KEY); } catch (e) { persistent = false; state = empty(); return state; }
    if (!raw) { state = empty(); return state; }
    let parsed = null;
    try { parsed = JSON.parse(raw); } catch (e) { parsed = undefined; }
    const version = Number(parsed?.version) || 0;
    if (parsed && version > 0 && version < SCHEMA && !backup(raw, 'migration')) problem = 'backup-failed';
    const migrated = parsed ? migrate(parsed) : null;
    if (migrated) { state = migrated; if (version < SCHEMA) save(); return state; }
    // unreadable: corrupt, an unknown shape, or written by a newer version of the game. Copy it before anything else.
    problem = version > SCHEMA ? 'newer' : 'corrupt';
    if (!backup(raw, problem)) { problem = 'backup-failed'; protect = true; }
    state = empty();
    return state;
  }
  function save() {
    if (protect) return;  // the only copy of unreadable data is never overwritten
    try {
      // one copy a day of the good state, before the first write of the day
      const today = dayKey(new Date(now()));
      if (lastDaily !== today) {
        lastDaily = today;
        const before = storage.getItem(STORE_KEY);
        if (before && !readBackups().some(b => b.reason === 'daily' && dayKey(new Date(b.at)) === today)) backup(before, 'daily');
      }
      storage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) { persistent = false; }
  }
  load();
  const api = {
    get persistent() { return persistent && !protect; },
    /** null, or why the saved progress could not be read: 'corrupt', 'newer', 'backup-failed'. */
    get problem() { return problem; },
    get profiles() { return state.profiles; },
    get profile() { return state.profiles.find(p => p.id === state.active) || null; },
    reload() { load(); return api; },
    createProfile({ avatar, wheel = false, limit = 15, school = [] } = {}) {
      const id = 'p' + now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
      const p = emptyProfile(id, avatar || AVATARS[state.profiles.length % AVATARS.length]);
      Object.assign(p.settings, { wheel, limit, school });
      state.profiles.push(p); state.active = id; save(); return p;
    },
    select(id) { if (state.profiles.some(p => p.id === id)) { state.active = id; save(); } },
    deleteProfile(id) {
      backup(JSON.stringify(state), 'delete');
      state.profiles = state.profiles.filter(p => p.id !== id); if (state.active === id) state.active = state.profiles[0]?.id || null; save();
    },
    update(fn) { const p = api.profile; if (!p) return; fn(p); save(); },
    /** First answer of a scored step: mastery evidence unless assisted. `chose` is the option chosen (confusions). */
    answer(step, ok, { assisted = false, sessionId, day, ms = null, chose, rev } = {}) {
      api.update(p => {
        const entry = { day, fmt: step.fmt, ok, assisted, at: now(), skills: step.skills, ms: ms === null ? undefined : Math.round(ms) };
        if (rev) entry.rev = rev;   // an answer of a revision exercise (1 or 2) of mission `day`
        if (typeof step.answer === 'string') entry.t = step.answer;
        if (typeof chose === 'string') entry.c = chose;
        if (step.fmt === 'F1' && step.options) entry.o = step.options.map(o => o.id);
        p.log.push(entry);
        if (p.log.length > 400) p.log.splice(0, p.log.length - 400);
        if (assisted) return;
        for (const k of step.skills || []) {
          p.skills[k] = { ...record(p.skills[k] || emptySkill(), ok, sessionId, now()), lastSession: p.sessions };
        }
      });
    },
    /** A finished mission: the first record stays (first-try accuracy of the first play), replays are counted. */
    finishDay(p, d, rec) {
      const prev = p.done[d];
      if (!prev || prev.placed) { p.done[d] = { at: now(), ...rec }; return true; }
      p.done[d] = { ...prev, replays: (prev.replays || 0) + 1, last: { at: now(), ...rec } };
      return false;
    },
    /** Play time of missions, revisions and workshops (the parents' daily limit). Kept exact (to 1/10 000 min, under
     * 10 ms): a tick happens at every step and a quick step lasts 2-3 s, so rounding the total to 0.1 min at each tick
     * lost every short step (parent test A, M1). Round only for display (progress.js `shownMinutes`). */
    addMinutes(min) { api.update(p => { const k = dayKey(new Date(now())); p.minutes[k] = exact((p.minutes[k] || 0) + min); }); },
    /** « Entraînement » (owner, r2): its minutes are kept apart and never close a mission or a revision. */
    addTrainingMinutes(min) { api.update(p => { const k = dayKey(new Date(now())); p.trainingMinutes = p.trainingMinutes || {}; p.trainingMinutes[k] = exact((p.trainingMinutes[k] || 0) + min); }); },
    /** « Avec un grand »: the minutes with the grown-up's card, never screen time; shown in the parents' tracker only. */
    addGrandMinutes(min) { api.update(p => { const k = dayKey(new Date(now())); p.grandMinutes = p.grandMinutes || {}; p.grandMinutes[k] = exact((p.grandMinutes[k] || 0) + min); }); },
    minutesToday() { return api.profile?.minutes[dayKey(new Date(now()))] || 0; },
    /** One mission a day: after today's mission (or the time limit), Paillette sleeps until tomorrow, unless a parent
     * granted one more today (each grant opens one more mission and lifts the time limit). */
    /** Revisions stay open after today's mission (they are short) but count in the daily minutes: none once the time
     * is used up, unless a parent granted more today. */
    revisionResting() {
      const p = api.profile; if (!p) return false;
      const today = dayKey(new Date(now()));
      return !(p.extraToday || []).includes(today) && api.minutesToday() >= p.settings.limit;
    },
    resting() {
      const p = api.profile; if (!p) return false;
      const today = dayKey(new Date(now()));
      const grants = (p.extraToday || []).filter(k => k === today).length;
      // a mission counts for the day it was started when it was finished soon after (begun at 23:58, done at 0:03: B1)
      const missions = Object.values(p.done).filter(x => x && !x.placed && x.at && (x.played || dayKey(new Date(x.at))) === today).length;
      return missions >= 1 + grants || (!grants && api.minutesToday() >= p.settings.limit);
    },
    /** All 100 missions done (B1: the home and the path say it, instead of offering mission 100 again). */
    finished() { const p = api.profile; if (!p) return false; for (let d = 1; d <= 100; d++) if (!p.done[d]) return false; return true; },
    nextDay() {
      const p = api.profile; if (!p) return 1;
      for (let d = 1; d <= 100; d++) if (!p.done[d]) return d;
      return 100;
    },
    export() { return JSON.stringify({ ...state, app: 'paillette-parcours', exportedAt: new Date(now()).toISOString() }, null, 1); },
    /** Restores an export (all children). The current progress is backed up first. Returns {ok, error?, profiles?}. */
    importText(text) {
      let parsed;
      try { parsed = JSON.parse(text); } catch (e) { return { ok: false, error: 'Ce fichier n’est pas une sauvegarde lisible.' }; }
      if (Number(parsed?.version) > SCHEMA) return { ok: false, error: 'Cette sauvegarde vient d’une version plus récente du jeu : mettez le jeu à jour, puis réessayez.' };
      delete parsed?.app; delete parsed?.exportedAt;
      const next = migrate(parsed);
      if (!next || !next.profiles.length) return { ok: false, error: 'Ce fichier ne contient pas de progression du parcours.' };
      if (state.profiles.length && !backup(JSON.stringify(state), 'import')) return { ok: false, error: 'Pas assez de place pour garder une copie de la progression actuelle : import annulé.' };
      state = next; problem = null; protect = false; save();
      return { ok: true, profiles: next.profiles.length };
    },
    /** Copies kept on this device, newest first: {at, reason, profiles, missions}. */
    backups() {
      return readBackups().map((b, i) => {
        let info = null;
        try { const s = migrate(JSON.parse(b.raw)); info = s && { profiles: s.profiles.length, missions: Math.max(0, ...s.profiles.map(p => Object.keys(p.done || {}).length)) }; } catch (e) { info = null; }
        return { index: i, at: b.at, reason: b.reason, readable: !!info, ...(info || {}) };
      }).reverse();
    },
    /** The saved text of copy `index`, as it was kept (B1: an unreadable copy can be exported for repair). */
    backupRaw(index) { const b = readBackups()[index]; return b && typeof b.raw === 'string' ? b.raw : null; },
    restore(index) {
      const b = readBackups()[index];
      return b ? api.importText(b.raw) : { ok: false, error: 'Copie introuvable.' };
    },
    wipe() { backup(JSON.stringify(state), 'delete'); state = empty(); save(); }
  };
  return api;
}
