/* Les Fables enchantées: ten La Fontaine fables told over the 100 missions, one fable per ten missions.
 *
 * content.fables (tools/parcours/fables/, one module per fable, through build_runtime.py) holds each WRITTEN fable's
 * told layer for its missions (title, hook, second opening line, narration, question and options, a few bridge
 * lines; and, when the fable adds a decoded line of its own, the mission's sentences), the album and La Fontaine's
 * original. content.chapters lists the ten chapters of the map, written or not, with the album's pictures (`art`) and
 * the cover's thumbnail (`thumb`). applyStories() swaps each fable's layer into content.missions when the parents'
 * switch says « Fables » (the default) and every clip of it can be played; otherwise its missions keep Paillette's
 * stories. What the child reads, the models and the games never change, except a fable's own decoded line (at most
 * two a mission, checked by validate.py and session_check.mjs). Pure functions (Node tests), no DOM.
 */

export const MODES = ['fables', 'paillette'];
/** The parents' choice (profile.settings.stories): Fables unless they chose Paillette. */
export const storyMode = profile => (profile?.settings?.stories === 'paillette' ? 'paillette' : 'fables');

/** Mission fields a fable episode replaces (the bridge lives in the model, the rest on the mission). */
const FIELDS = ['title', 'titleAudio', 'hook', 'hookAudio', 'frame', 'narr', 'q', 'options', 'qtype', 'home', 'story'];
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
  // a fable's own decoded lines are recorded with the fable (the mission's other sentences are the mission's)
  for (const ep of Object.values(fable.episodes || {})) keysOf([ep.titleAudio, ep.hookAudio, ep.frame, ep.narr, ep.q, ep.options, ep.bridge, ep.story, ep.more], keys);
  for (const x of Object.values(fable.later || {})) keysOf(x.narr, keys);
  return keys;
}
/** Clips of the album: its intro, captions, told pages, question and the bedtime ending (not the original). */
export function albumKeys(fable) {
  const a = fable.album;
  return keysOf([a.intro, a.pages.map(p => [p.caption, toldOf(fable, p)]), a.question, a.end]);
}
/** What an album page tells: its episodes' own tales (the build does not repeat them in the album; an older content
 * carries them as `told`). */
export const toldOf = (fable, p) => p.told || (p.episodes || []).map(d => fable.episodes?.[d]?.tale).filter(Boolean);

/**
 * Puts the chosen told layer into content.missions (in place; the Paillette fields are kept aside once).
 * usable(key) says whether a clip can be played; `preview` (adults' test mode) shows the fable even when some of its
 * clips are not recorded yet (they appear as captions). Returns one line per fable: {id, active, ready, missing}.
 */
export function applyStories(content, mode, { usable = () => true, preview = false } = {}) {
  const out = [];
  for (const fable of content.fables || []) {
    // the album's pictures travel with the fable (album.js), from its chapter (not enumerable: the content stays as built)
    if (!Object.prototype.hasOwnProperty.call(fable, 'art')) Object.defineProperty(fable, 'art', { value: artOf(content, fable.id), configurable: true, writable: true });
    const missing = [...fableKeys(fable)].filter(k => !usable(k));
    const ready = missing.length === 0;
    const active = mode === 'fables' && (ready || preview);
    const swap = (d, layer) => {
      const m = content.missions[d - 1];
      if (!m) return;
      // the Paillette layer is kept aside, not enumerable: voicecheck.keysIn(m) must see the active layer only
      if (!m._paillette) Object.defineProperty(m, '_paillette', { value: { ...Object.fromEntries(FIELDS.map(k => [k, m[k]])), bridge: m.model?.bridge ?? null } });
      const src = active ? { ...m._paillette, ...layer } : m._paillette;
      // a fable's own decoded lines (`more`) come after the mission's sentences (an older content: the whole `story`)
      // marked `fable`: the session reads them on their day (session.js), they are the point of the episode
      if (active && layer.more) src.story = [...(m._paillette.story || []), ...layer.more.map(x => ({ ...x, fable: true }))];
      for (const k of FIELDS) if (src[k] !== undefined) m[k] = src[k];
      if (m.model) {
        const bridge = active && layer.bridge ? layer.bridge : m._paillette.bridge;
        if (bridge) m.model.bridge = bridge; else delete m.model.bridge;
      }
      m.fable = active ? fable.id : undefined;
      if (!active) delete m.fable;
    };
    for (const [d, ep] of Object.entries(fable.episodes || {})) swap(Number(d), ep);
    for (const [d, x] of Object.entries(fable.later || {})) swap(Number(d), x);
    out.push({ id: fable.id, title: fable.title, active, ready, missing: missing.length });
  }
  delete content._index;   // session.js index: built again from the missions as they are now
  return out;
}

/* ---------- the chapters and the album ---------- */
/** The ten chapters of the map (content.chapters, written or not); an older content without them: its fables. */
export function chapters(content) {
  if (content.chapters?.length) return content.chapters;
  return (content.fables || []).map(f => ({ n: f.n, id: f.id, title: f.title, days: f.days, unlock: f.unlock, habitat: f.habitat, written: true, album: true, art: null, thumb: null }));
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
    if (c.written && (all || profile?.done?.[c.unlock])) albumFiles(content, c.id).forEach(f => out.add(f));
  }
  return [...out];
}

/** The library's albums: one per chapter; `ready` once the fable is written, `open` once its last mission is done
 * (the adults' test mode opens every written one). A fable still to write is « bientôt ». */
export function albums(content, profile, { all = false } = {}) {
  const written = new Map((content.fables || []).map(f => [f.id, f]));
  return chapters(content).map(c => {
    const fable = written.get(c.id) || null, ready = !!fable && c.album !== false;
    return { id: c.id, n: c.n, title: c.title, unlock: c.unlock, ready, open: ready && (all || !!profile?.done?.[c.unlock]), fable, art: c.art || null, thumb: c.thumb || null, habitat: c.habitat };
  });
}

/** The album's pages in reading order: cover, the story pages, the question page. */
export function albumPages(fable, art = fable.art || { pages: {} }) {
  art = art || { pages: {} };
  return [
    { kind: 'cover', title: fable.title, art: art.cover, told: [fable.album.intro] },
    ...fable.album.pages.map((p, i) => ({ kind: 'page', n: i + 1, art: art.pages[p.art], caption: p.caption, told: toldOf(fable, p), episodes: p.episodes })),
    { kind: 'question', told: [fable.album.question] }
  ];
}

/** The bedtime story: the album's told pages in a row, quiet pauses between them, no question to answer on screen. */
export function bedtime(fable, { gap = 1200 } = {}) {
  const a = fable.album, list = [a.intro.a, gap];
  a.pages.forEach(p => toldOf(fable, p).forEach(t => list.push(t.a, gap)));
  list.push(a.question.a, gap * 2, a.end.a);
  return list.flat();
}

/* ---------- what the parents see (go / no-go of the pilot) ---------- */
export const EVENTS = { opened: 'album ouvert', read: 'album lu jusqu’au bout', bedtime: 'histoire du soir écoutée jusqu’au bout', original: 'fable originale écoutée' };
/** The parents' four observations for the go / no-go (ticked in « Histoires »). */
export const OBSERVATIONS = [
  { id: 'asks', label: 'Elle demande la suite de l’histoire (ou en reparle) sans qu’on la relance' },
  { id: 'retell', label: 'Au jour 10, elle raconte la fable avec au moins 3 des 4 étapes : le pari, le départ, la sieste, l’arrivée' },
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
