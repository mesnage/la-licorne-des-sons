/* Les Fables enchantées: ten La Fontaine fables told over the 100 missions, one fable per ten missions. They are the
 * game's only told layer (owner, 6 Dec 2026: the Paillette stories were removed).
 *
 * content.fables (tools/parcours/fables/, one module per fable, through build_runtime.py) holds each fable's told
 * layer for its missions (title, hook, second opening line, narration, question and options, a few bridge lines, its
 * own decoded lines), the album and La Fontaine's original. The build puts each episode into its mission
 * (content.missions[d]: the told fields, `fable` = the fable's id), so the game plays the missions as they are and a
 * fable clip not recorded yet keeps its mission waiting like any other clip (voicecheck.js). content.chapters lists
 * the ten chapters of the map with the album's pictures (`art`) and the cover's thumbnail (`thumb`). Pure functions
 * (Node tests), no DOM.
 */

const KEY_RE = /^([PR][A-Z0-9]*|W|w|n|u|SY):/;
function keysOf(value, into = new Set()) {
  if (typeof value === 'string') { if (KEY_RE.test(value)) into.add(value); }
  else if (Array.isArray(value)) value.forEach(v => keysOf(v, into));
  else if (value && typeof value === 'object') Object.values(value).forEach(v => keysOf(v, into));
  return into;
}

/** Every clip the fable's told layer needs in the missions (not the album, not the optional original). */
export function fableKeys(fable) {
  const keys = new Set();
  for (const ep of Object.values(fable.episodes || {})) keysOf([ep.titleAudio, ep.hookAudio, ep.frame, ep.narr, ep.q, ep.options, ep.bridge, ep.story, ep.more, ep.vocab, ep.moral?.a, ep.ending], keys);
  keysOf(fable.revision, keys);
  for (const x of Object.values(fable.later || {})) keysOf(x.narr, keys);
  return keys;
}
/** Clips of the album: its intro, captions, told pages, question and the bedtime ending (not the original). */
export function albumKeys(fable) {
  const a = fable.album;
  return keysOf([a.intro, a.pages.map(p => [p.caption, p.more, p.short, p.hint, toldOf(fable, p)]), a.moral, a.question, a.end]);
}
/** What an album page tells: its episodes' own tales (the build does not repeat them in the album; an older content
 * carries them as `told`). */
export const toldOf = (fable, p) => p.told || (p.episodes || []).map(d => fable.episodes?.[d]?.tale).filter(Boolean);

/**
 * The fables as the game has them: each fable gets its album's pictures (from its chapter; not enumerable, the content
 * stays as built) and its missions are checked to name it. usable(key) says whether a clip can be played. Returns one
 * line per fable for the parents' area: {id, title, active, ready, missing}.
 */
export function applyStories(content, { usable = () => true } = {}) {
  const out = [];
  for (const fable of content.fables || []) {
    if (!Object.prototype.hasOwnProperty.call(fable, 'art')) Object.defineProperty(fable, 'art', { value: artOf(content, fable.id), configurable: true, writable: true });
    // an older content (before 6 Dec) whose missions did not carry their fable: they are named here
    for (const d of Object.keys(fable.episodes || {})) { const m = content.missions?.[Number(d) - 1]; if (m && !m.fable) m.fable = fable.id; }
    const missing = [...fableKeys(fable)].filter(k => !usable(k));
    out.push({ id: fable.id, title: fable.title, active: true, ready: missing.length === 0, missing: missing.length });
  }
  delete content._index;   // session.js index: built again from the missions as they are now
  return out;
}

/** Fables F1: the opening and closing lines of a revision of mission `day` ({open, close}: clip keys; null without a
 * fable: the seven worlds' Lumis, content.prompts.rev_w*). */
export function fableRevision(content, day) {
  const m = content.missions?.[day - 1];
  if (!m?.fable) return null;
  const r = (content.fables || []).find(f => f.id === m.fable)?.revision;
  return r ? { open: r.open?.a || null, close: r.close?.a || null } : null;
}

/* ---------- the chapters and the album ---------- */
/** The ten chapters of the map (content.chapters, written or not); an older content without them: its fables. */
export function chapters(content) {
  if (content.chapters?.length) return content.chapters;
  return (content.fables || []).map(f => ({ n: f.n, id: f.id, title: f.title, days: f.days, unlock: f.unlock, habitat: f.habitat, written: true, album: true, art: null, thumb: null }));
}
/** Where the episodes happen (UI F1, design r1 §3.1): a fable's missions are set in its chapter's habitat, except where
 * the BIBLE moves the story (from mission `d` on, inclusive): the summer meadow then the autumn forest (fable 2), the
 * ice mountain, the unicorns' castle and back to the cabin (fable 5), down from the mountain to the beach village
 * (fable 6), the pond then the castle where the ten pages are put away (fable 10). */
export const PLACES = {
  'cigale-fourmi': [[11, 'meadow'], [15, 'forest']],
  'rat-ville-champs': [[41, 'ice'], [45, 'fairy'], [50, 'ice']],
  'renard-raisins': [[51, 'ice'], [52, 'beach']],
  'grenouille-boeuf': [[91, 'meadow'], [99, 'fairy']]
};
/** The habitat of mission d in Fables mode (null outside the chapters: the caller keeps the mission's world). */
export function chapterHabitat(content, d) {
  const c = chapters(content).find(ch => ch.days && d >= ch.days[0] && d <= ch.days[1]);
  if (!c) return null;
  let h = c.habitat;
  for (const [from, place] of PLACES[c.id] || []) if (d >= from) h = place;
  return h;
}
/** The album pictures of a fable (its chapter's `art`: a painted background cropped at `x` % under a flat drawing). */
export function artOf(content, id) {
  return chapters(content).find(c => c.id === id)?.art || null;
}

/** The files of a fable's album: the painted backgrounds and the drawings of its cover and pages (not the map's
 * thumbnail). They are not in the install list (js/parcours/offline-files.js keeps ≤ 6 MB): the device keeps them once
 * the album opens (its fable's last mission done) or when it is first read with a connection. */
export function albumFiles(content, id) {
  const art = artOf(content, id), out = new Set();
  for (const a of art ? [art.cover, ...Object.values(art.pages || {})] : []) if (a) { if (a.bg) out.add(a.bg); if (a.fg) out.add(a.fg); }
  return [...out];
}
/** What the device should keep now: the pictures of every album she has opened (the fable's last mission done) and the
 * thumbnails of the chapters she has reached (`next`: the next mission). */
export function albumFilesToKeep(content, profile, { next = 1, all = false } = {}) {
  const out = new Set();
  for (const c of chapters(content)) {
    if (c.thumb && (all || (c.days?.[0] ?? 1) <= next)) c.thumb.forEach(f => out.add(f));
    // Fables F1: an album's pictures are kept from its first episode (its pages open one by one)
    if (c.written && (all || profile?.done?.[c.unlock] || profile?.done?.[c.days?.[0]])) albumFiles(content, c.id).forEach(f => out.add(f));
  }
  return [...out];
}

/** The library's albums: one per chapter; `ready` once the fable is written, `open` once its last mission is done
 * (the adults' test mode opens every written one). A fable still to write is « bientôt ».
 * Fables F1 (teacher r1 P2-2): `pagesOpen` pages can be read as soon as their episodes are played (`readable` from the
 * first one): she can hear again what happened during the ten days. `open` (the whole album, its question and the
 * album stone of the map) still waits for the fable's last mission. */
export function albums(content, profile, { all = false } = {}) {
  const written = new Map((content.fables || []).map(f => [f.id, f]));
  return chapters(content).map(c => {
    const fable = written.get(c.id) || null, ready = !!fable && c.album !== false;
    const open = ready && (all || !!profile?.done?.[c.unlock]);
    const pagesOpen = !ready ? 0 : open ? fable.album.pages.length : openPages(fable, profile).size;
    return { id: c.id, n: c.n, title: c.title, unlock: c.unlock, ready, open, pagesOpen, readable: ready && (open || pagesOpen > 0), fable, art: c.art || null, thumb: c.thumb || null, habitat: c.habitat };
  });
}
/** Fables F1: the album pages she can read now (indexes into album.pages): every episode of the page is done. */
export function openPages(fable, profile, { all = false } = {}) {
  const out = new Set();
  (fable?.album?.pages || []).forEach((p, i) => { if (all || ((p.episodes || []).length && p.episodes.every(d => profile?.done?.[d]))) out.add(i); });
  return out;
}

/* ---------- the recap (Fables F1, teacher r1 P1-4) ---------- */
/** A ten-day suspense over two or three real weeks: when she comes back after RECAP_GAP_DAYS days or more, the
 * previous episode (its own recorded tale, no new clip but the short intro content.prompts.fable_recap) is heard again
 * before the new mission's title. Only on a first play, only inside a fable (not on its first mission), only once
 * the previous mission is done. `now` and the profile's dates (done[].at, minutes' day keys) are in ms / YYYY-MM-DD. */
export const RECAP_GAP_DAYS = 2;
const dayStart = t => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
/** When she last heard an episode: the last mission played (first play or replay). Round 2 (alpha r2 bug 3): the
 * daily minutes are not used any more, so a revision or an « Entraînement » round in between does not cancel the recap. */
export function lastPlayed(profile) {
  let last = 0;
  for (const v of Object.values(profile?.done || {})) if (!v?.placed) last = Math.max(last, v?.at || 0, v?.last?.at || 0);
  return last || null;
}
export function recapFor(content, profile, day, { now = Date.now() } = {}) {
  const m = content.missions?.[day - 1];
  if (!m?.fable || profile?.done?.[day] || !profile?.done?.[day - 1]) return null;
  const fable = (content.fables || []).find(f => f.id === m.fable);
  const prev = fable?.episodes?.[day - 1];
  if (!prev?.tale?.a) return null;
  const last = lastPlayed(profile);
  if (!last || Math.round((dayStart(now) - dayStart(last)) / 86400000) < RECAP_GAP_DAYS) return null;
  const intro = content.prompts?.fable_recap || null;
  return { day: day - 1, intro, tale: prev.tale.a, text: prev.tale.t, clips: intro ? [intro, 300, prev.tale.a] : [prev.tale.a] };
}

/** Round 2: La Fontaine's words as shown on screen, whatever the content's age: {a, t, by, verses[], title, isMoral}.
 * An older content has only {t, a} (« Et La Fontaine conclut : « … » »): the attribution is cut out of the quote and the
 * verses are cut where a capital starts a verse inside the sentence. */
export function moralView(m) {
  if (!m) return null;
  if (typeof m === 'string') m = { t: m };
  if (Array.isArray(m.verses) && m.verses.length) {
    return { a: m.a || null, t: m.t || '', by: m.by || (m.intro ? m.intro.replace(/^Et\s+/, '').replace(/\s*:?\s*$/, ' :').replace(/^./, c => c.toUpperCase()) : 'La Fontaine dit :'),
      verses: m.verses, title: m.title || (m.isMoral === false ? 'Les mots de Jean de La Fontaine' : 'La morale de Jean de La Fontaine'), isMoral: m.isMoral !== false, at: m.at || null };
  }
  const t = String(m.t || ''), q = t.match(/^(.*?)\s*:\s*«\s*([\s\S]*?)\s*»\s*$/);
  const by = q ? q[1].replace(/^Et\s+/, '').replace(/^./, c => c.toUpperCase()) + ' :' : 'La Fontaine dit :';
  const quote = q ? q[2] : t;
  const verses = quote.split(/(?<=[^.!?…]) (?=(?:Eh|Et|Que|Vit|Cette|Attendez|Celui|Le|Tout|Font)\b)/);
  return { a: m.a || null, t, by, verses, title: 'Les mots de Jean de La Fontaine', isMoral: false, at: m.at || null };
}

/** The album's pages in reading order: cover, the story pages, the question page. */
/** Fables F1: with `profile`, a page whose episodes are not all played is `locked` (and the question page until the
 * fable's last mission); `more` = the page's other lines to read (fables 7-10), `short` = the album's shorter telling
 * of the page (episodes whose clip carries side gags; else the episodes' tales), `hint` = a reading note heard before
 * the first try (« œu » in album 10). Without `profile` (bedtime, print, older callers) nothing is locked. */
export function albumPages(fable, art = fable.art || { pages: {} }, { profile = null, all = false } = {}) {
  art = art || { pages: {} };
  const open = profile ? openPages(fable, profile, { all: all || !!profile?.done?.[fable.unlock] }) : null;
  const pages = fable.album.pages.map((p, i) => ({ kind: 'page', n: i + 1, art: art.pages[p.art], caption: p.caption, more: p.more || [], hint: p.hint || null,
    told: p.short ? [p.short] : toldOf(fable, p), full: toldOf(fable, p), episodes: p.episodes, locked: open ? !open.has(i) : false, ...(p.epilogue ? { epilogue: true } : {}) }));
  return [
    { kind: 'cover', title: fable.title, art: art.cover, told: [fable.album.intro] },
    ...pages.filter(p => !p.epilogue),
    // owner's request (4 Dec, F1): La Fontaine's own moral, then the open question
    { kind: 'question', told: [fable.album.moral, fable.album.question].filter(Boolean), moral: fable.album.moral || null, locked: profile ? !(all || profile?.done?.[fable.unlock]) : false },
    // round 2 (editor r2 P1-1): an epilogue page (album 10 p7, the Grand Livre) comes after the moral and the question
    ...pages.filter(p => p.epilogue)
  ];
}

/** The bedtime story: the album's told pages in a row, quiet pauses between them, no question to answer on screen. */
export function bedtime(fable, { gap = 1200 } = {}) {
  const a = fable.album, list = [a.intro.a, gap];
  // Fables F1 (editor r1 P2): the album's shorter telling where a page has one (no side gags at bedtime)
  const told = p => (p.short ? [p.short] : toldOf(fable, p)).forEach(t => list.push(t.a, gap));
  a.pages.filter(p => !p.epilogue).forEach(told);
  if (a.moral) list.push(a.moral.a, gap);   // owner's request (4 Dec, F1): La Fontaine's moral before the question
  list.push(a.question.a, gap * 2);
  a.pages.filter(p => p.epilogue).forEach(told);   // round 2: the epilogue (album 10: the Grand Livre) after the question
  list.push(a.end.a);
  return list.flat();
}

/* ---------- what the parents see (go / no-go of the pilot) ---------- */
export const EVENTS = { opened: 'album ouvert', read: 'album lu jusqu’au bout', bedtime: 'histoire du soir écoutée jusqu’au bout', original: 'fable originale écoutée' };
/** The parents' four observations about the fable she is living (ticked in « Histoires », kept per fable). */
export const OBSERVATIONS = [
  { id: 'asks', label: 'Elle demande la suite de l’histoire (ou en reparle) sans qu’on la relance' },
  { id: 'retell', label: 'À la fin de la fable, elle la raconte avec ses grandes étapes (le début, ce qui arrive, la fin)' },
  { id: 'reread', label: 'Elle rouvre l’album d’elle-même et relit les mots en gros' },
  { id: 'steady', label: 'Ses réponses et le temps des missions restent comme avant' }
];
/** Adds an event to profile.fables[id] (kept small: the last 30 of each kind). */
export function logEvent(profile, id, kind, at = Date.now()) {
  const f = (profile.fables ||= {});
  const x = (f[id] ||= {});
  (x[kind] ||= []).push(at);
  if (x[kind].length > 30) x[kind].splice(0, x[kind].length - 30);
  return x;
}
/** The pilot's own numbers: missions of the block played, first-try answers right (done records, first play). */
export function pilotNumbers(content, profile, fable) {
  const [a, b] = fable.days;
  const done = Object.entries(profile?.done || {}).map(([d, v]) => [Number(d), v]).filter(([d, v]) => d >= a && d <= b && !v.placed);
  const ok = done.reduce((t, [, v]) => t + (v.firstOk || 0), 0), scored = done.reduce((t, [, v]) => t + (v.scored || 0), 0);
  return { missions: done.length, scored, accuracy: scored ? ok / scored : null };
}
