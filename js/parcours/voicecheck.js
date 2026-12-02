/* Which recordings may be played, and which missions the child may start. Pure functions (Node tests, and the same
 * rule as tools/parcours/voice_gate.py).
 *
 * A recording is usable when it exists and was made from the CURRENT text: audio/parcours/texts.json keeps the text
 * each clip was generated from, content captions hold the text the game wants now. A reworded line keeps its old
 * file until it is re-recorded, and that file is never played (« treated as missing »). Clips of the earlier game
 * (audio/manifest.json: phonemes, single words) are verified recordings and are used as they are.
 *
 * A mission needs the shared prompts, every clip of its own content, and the clips a session may borrow from earlier
 * missions (words and invented words as voice options, yesterday's word of the day, letter sounds). */
export const KEY_RE = /^([PR][A-Z0-9]*|W|w|n|u|SY):/;

/** Optional lines never lock a mission (one list for the game and tools/parcours/voice_gate.py): the « pas de son »
 * line, the interface lines, variety lines. build_runtime.py writes them to content.voiceOptional as
 * clip key -> the required clip said instead until the line is recorded (null: nothing is said; voice.js). */
export const optionalLines = content => content?.voiceOptional || {};
export const isOptional = (content, key) => Object.prototype.hasOwnProperty.call(optionalLines(content), key);
const required = (content, keys) => { for (const k of [...keys]) if (isOptional(content, k)) keys.delete(k); return keys; };

export function keysIn(value, into = new Set()) {
  if (typeof value === 'string') { if (KEY_RE.test(value)) into.add(value); }
  else if (Array.isArray(value)) value.forEach(v => keysIn(v, into));
  else if (value && typeof value === 'object') Object.values(value).forEach(v => keysIn(v, into));
  return into;
}

/** The shared prompts every session may say, without the optional lines. */
export function sharedKeys(content) {
  return Object.values(content.prompts || {}).filter(key => !isOptional(content, key));
}

/** Every clip a session of mission `day` can play (mission, retries, warm-up of earlier words). */
export function missionNeeds(content, day) {
  const keys = new Set(sharedKeys(content));
  const m = content.missions[day - 1];
  if (!m) return keys;
  keysIn(m, keys);
  for (const x of content.missions.slice(0, day - 1)) {
    for (const w of [...(x.words || []), ...(x.pseudo || [])]) { keysIn(w.a, keys); w.tiles?.forEach(t => keysIn(t.s, keys)); w.sylTiles?.forEach(t => keysIn(t.s, keys)); w.foils?.forEach(f => keysIn(f.a, keys)); }
    for (const b of x.build || []) { keysIn(b.a, keys); b.tiles?.forEach(t => keysIn(t.s, keys)); }   // review p5: a training dictates earlier words
    if (x.vocab) keysIn(x.vocab, keys);  // yesterday's word of the day is recalled (the step carries the whole entry)
    if (x.oral) keysIn(x.oral, keys);    // earlier listening games come back in the wake-up of worlds 1–2
    if (x.day > 14) keysIn((x.story || []).filter(s => s.pic || s.scene), keys);   // from world 3 an earlier pictured sentence is read again
  }
  for (const g of Object.values(content.graphemes || {})) if (g.s && g.day <= day) keysIn([g.s, g.syl, g.sylAlt], keys);  // one clip, or several (oin = w + in); review E1: bo, di, pu
  // review E1 (B10): a book first rereads the previous book (« Je relis »): its pages are said again
  if (m.kind === 'BOOK') keysIn(content.missions.filter(x => x.kind === 'BOOK' && x.day < day).pop()?.story || [], keys);
  return required(content, keys);
}

/** Every clip a built session (mission, training, workshop) needs: its own keys and the shared prompts, and for a
 * mission everything its day needs (the title and the other lines said around the steps, as on the home screen). */
export function sessionNeeds(content, session) {
  const keys = keysIn(session, new Set(sharedKeys(content)));
  if (session?.day && session.kind !== 'WORKSHOP' && session.kind !== 'REMEDIAL') missionNeeds(content, session.day).forEach(k => keys.add(k));
  return required(content, keys);
}

/** Usable clip keys -> file, from the two manifests and the recorded texts. */
export function usableClips(content, { main = {}, parcours = {}, texts = {} } = {}) {
  const files = new Map(), stale = new Set();
  for (const [key, file] of Object.entries(main)) files.set(key, file);
  const captions = content.captions || {};
  for (const [key, file] of Object.entries(parcours)) {
    if (files.has(key)) continue;
    // the text it was recorded from must be the text the game says now (unknown text = cannot be trusted)
    if (captions[key] !== undefined && texts[key] === captions[key]) files.set(key, file);
    else stale.add(key);
  }
  return { files, stale };
}

/** Missing and out-of-date clips of a list of keys. */
export function coverageOf(keys, files, stale = new Set()) {
  const list = [...new Set([...keys].filter(k => typeof k === 'string'))];
  const missing = list.filter(k => !files.has(k));
  return { total: list.length, missing, stale: missing.filter(k => stale.has(k)) };
}

/** The first mission the child cannot start (a clip is missing or out of date), or null when all 100 are voiced. */
export function firstLocked(content, files) {
  for (const m of content.missions) if (coverageOf(missionNeeds(content, m.day), files).missing.length) return m.day;
  return null;
}
