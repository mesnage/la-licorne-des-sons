/* Local, per-profile progress for the 100-mission path. One key, versioned; older saves of the game are never touched. */
import { record, emptySkill } from './mastery.js';

export const STORE_KEY = 'licorne.parcours.v3';
const AVATARS = ['🦄', '🐻', '🦊', '🐰', '🐼', '🐸'];
export const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

function emptyProfile(id, avatar) {
  return {
    id, avatar, created: Date.now(),
    done: {},            // day -> {at, firstOk, scored, minutes, placed?}
    current: null,       // {day, seed, kind, steps, index, results, startedAt, testOut, skill?}
    skills: {},          // skill -> mastery record (+ lastSession)
    sessions: 0,         // completed sessions (missions + reviews)
    remediations: 0,     // consecutive remedial sessions before the current new mission
    stickers: [],        // days with a sticker
    chests: [],          // chest numbers opened
    adult: [],           // {day, at, items:[{t, ok}]} reading aloud scored by an adult
    minutes: {},         // dayKey -> minutes
    log: [],             // last 400 first answers {day, fmt, ok, assisted, at}
    placement: null,     // {start, at}
    flags: [],           // parent notices
    settings: { wheel: false, limit: 15, cursive: false, school: [], captions: true }
  };
}

export function createStore(storage) {
  let state = null, persistent = true;
  function load() {
    try {
      const raw = storage.getItem(STORE_KEY);
      state = raw ? JSON.parse(raw) : null;
    } catch (e) { persistent = false; state = null; }
    if (!state || state.version !== 1 || !Array.isArray(state.profiles)) state = { version: 1, profiles: [], active: null };
    return state;
  }
  function save() {
    try { storage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { persistent = false; }
  }
  load();
  const api = {
    get persistent() { return persistent; },
    get profiles() { return state.profiles; },
    get profile() { return state.profiles.find(p => p.id === state.active) || null; },
    reload() { load(); return api; },
    createProfile({ avatar, wheel = false, limit = 15, school = [] } = {}) {
      const id = 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
      const p = emptyProfile(id, avatar || AVATARS[state.profiles.length % AVATARS.length]);
      Object.assign(p.settings, { wheel, limit, school });
      state.profiles.push(p); state.active = id; save(); return p;
    },
    select(id) { if (state.profiles.some(p => p.id === id)) { state.active = id; save(); } },
    deleteProfile(id) { state.profiles = state.profiles.filter(p => p.id !== id); if (state.active === id) state.active = state.profiles[0]?.id || null; save(); },
    update(fn) { const p = api.profile; if (!p) return; fn(p); save(); },
    /** First answer of a scored step: mastery evidence unless assisted. */
    answer(step, ok, { assisted = false, sessionId, day, ms = null }) {
      api.update(p => {
        p.log.push({ day, fmt: step.fmt, ok, assisted, at: Date.now(), skills: step.skills, ms: ms === null ? undefined : Math.round(ms) });
        if (p.log.length > 400) p.log.splice(0, p.log.length - 400);
        if (assisted) return;
        for (const k of step.skills || []) {
          p.skills[k] = { ...record(p.skills[k] || emptySkill(), ok, sessionId), lastSession: p.sessions };
        }
      });
    },
    addMinutes(min) { api.update(p => { const k = dayKey(); p.minutes[k] = Math.round(((p.minutes[k] || 0) + min) * 10) / 10; }); },
    minutesToday() { return api.profile?.minutes[dayKey()] || 0; },
    nextDay() {
      const p = api.profile; if (!p) return 1;
      for (let d = 1; d <= 100; d++) if (!p.done[d]) return d;
      return 100;
    },
    export() { return JSON.stringify(state, null, 1); },
    wipe() { state = { version: 1, profiles: [], active: null }; save(); }
  };
  return api;
}
