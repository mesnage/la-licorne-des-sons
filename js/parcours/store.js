/* Local, per-profile progress for the 100-mission path. One key, versioned with step-by-step migrations; older saves
 * of the game are never touched. Nothing that cannot be read is ever overwritten without a copy first: corrupt data,
 * a save written by a newer version, the state before a migration, an import or a deletion all go to a backup key
 * (also one copy a day of the good state), and a parent can export, import and restore. */
import { record, emptySkill } from './mastery.js';

export const STORE_KEY = 'licorne.parcours.v3';
export const BACKUP_KEY = 'licorne.parcours.v3.backups';
/** Version of the saved data (not of the content). Raise it with a migration below. */
export const SCHEMA = 3;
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
    minutes: {},         // dayKey -> minutes
    log: [],             // last 400 first answers {day, fmt, ok, assisted, at, skills, t?, c?, o?}
    flags: [],           // parent notices
    audio: [],           // last sound failures {at, key, where} (parents' area)
    // captions (adults' test mode) and the family wheel are off until a parent turns them on
    settings: { wheel: false, limit: 15, cursive: false, school: [], captions: false }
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
  // fill fields added later, so an older or partial profile never breaks the game
  state.profiles = state.profiles.filter(p => p && typeof p === 'object' && p.id).map(p => {
    const base = emptyProfile(p.id, p.avatar);
    return { ...base, ...p, settings: { ...base.settings, ...(p.settings || {}) } };
  });
  if (!state.profiles.some(p => p.id === state.active)) state.active = state.profiles[0]?.id || null;
  return state;
}

const empty = () => ({ version: SCHEMA, profiles: [], active: null });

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
      const i = list.findIndex(b => b.reason === 'daily');
      list.splice(i >= 0 ? i : 0, 1);
    }
    try { storage.setItem(BACKUP_KEY, JSON.stringify(list)); return true; } catch (e) {
      // not enough room: keep at least this copy
      try { storage.setItem(BACKUP_KEY, JSON.stringify([{ at: now(), reason, raw }])); return true; } catch (e2) { return false; }
    }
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
    addMinutes(min) { api.update(p => { const k = dayKey(new Date(now())); p.minutes[k] = Math.round(((p.minutes[k] || 0) + min) * 10) / 10; }); },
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
      const missions = Object.values(p.done).filter(x => x && !x.placed && x.at && dayKey(new Date(x.at)) === today).length;
      return missions >= 1 + grants || (!grants && api.minutesToday() >= p.settings.limit);
    },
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
    restore(index) {
      const b = readBackups()[index];
      return b ? api.importText(b.raw) : { ok: false, error: 'Copie introuvable.' };
    },
    wipe() { backup(JSON.stringify(state), 'delete'); state = empty(); save(); }
  };
  return api;
}
