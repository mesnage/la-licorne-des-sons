/* Les Fables enchantées — pilot (3 Dec 2026): « Le Lièvre et la Tortue » told over missions 1-10.
 *
 * content.fables (tools/parcours/fables.py through build_runtime.py) holds the fable's told layer for its missions
 * (title, hook, second opening line, narration, question and options, a few bridge lines), the album and La Fontaine's
 * original. applyStories() swaps that layer into content.missions when the parents' switch says « Fables » (the
 * default) and every clip of it can be played; otherwise the missions keep Paillette's stories. Only told text moves:
 * what the child reads, the models and the games never change, so a session built in either mode reads the same
 * items. Pure functions (Node tests), no DOM.
 */

export const MODES = ['fables', 'paillette'];
/** The parents' choice (profile.settings.stories): Fables unless they chose Paillette. */
export const storyMode = profile => (profile?.settings?.stories === 'paillette' ? 'paillette' : 'fables');

/** Mission fields a fable episode replaces (the bridge lives in the model, the rest on the mission). */
const FIELDS = ['title', 'titleAudio', 'hook', 'hookAudio', 'frame', 'narr', 'q', 'options', 'qtype', 'home'];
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
  for (const ep of Object.values(fable.episodes || {})) keysOf([ep.titleAudio, ep.hookAudio, ep.frame, ep.narr, ep.q, ep.options, ep.bridge], keys);
  for (const x of Object.values(fable.later || {})) keysOf(x.narr, keys);
  return keys;
}
/** Clips of the album: its intro, captions, told pages, question and the bedtime ending (not the original). */
export function albumKeys(fable) {
  const a = fable.album;
  return keysOf([a.intro, a.pages.map(p => [p.caption, p.told]), a.question, a.end]);
}

/**
 * Puts the chosen told layer into content.missions (in place; the Paillette fields are kept aside once).
 * usable(key) says whether a clip can be played; `preview` (adults' test mode) shows the fable even when some of its
 * clips are not recorded yet (they appear as captions). Returns one line per fable: {id, active, ready, missing}.
 */
export function applyStories(content, mode, { usable = () => true, preview = false } = {}) {
  const out = [];
  for (const fable of content.fables || []) {
    const missing = [...fableKeys(fable)].filter(k => !usable(k));
    const ready = missing.length === 0;
    const active = mode === 'fables' && (ready || preview);
    const swap = (d, layer) => {
      const m = content.missions[d - 1];
      if (!m) return;
      // the Paillette layer is kept aside, not enumerable: voicecheck.keysIn(m) must see the active layer only
      if (!m._paillette) Object.defineProperty(m, '_paillette', { value: { ...Object.fromEntries(FIELDS.map(k => [k, m[k]])), bridge: m.model?.bridge ?? null } });
      const src = active ? { ...m._paillette, ...layer } : m._paillette;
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

/* ---------- the album ---------- */
/** Pictures of the album: a painted meadow of the path (cropped at `x` %) under a flat foreground. */
export const ART = {
  'lievre-tortue': {
    cover: { bg: 'assets/fables/lievre-tortue/fond-champ.webp', x: 40, fg: 'assets/fables/lievre-tortue/cast.svg' },
    pages: {
      p1: { bg: 'assets/storybook/meadow.jpg', x: 52, fg: 'assets/fables/lievre-tortue/p1.svg' },
      p2: { bg: 'assets/storybook/meadow.jpg', x: 30, fg: 'assets/fables/lievre-tortue/p2.svg' },
      p3: { bg: 'assets/fables/lievre-tortue/fond-champ.webp', x: 18, fg: 'assets/fables/lievre-tortue/p3.svg' },
      p4: { bg: 'assets/storybook/meadow.jpg', x: 64, fg: 'assets/fables/lievre-tortue/p4.svg' },
      p5: { bg: 'assets/fables/lievre-tortue/fond-champ.webp', x: 55, fg: 'assets/fables/lievre-tortue/p5.svg' },
      p6: { bg: 'assets/fables/lievre-tortue/fond-champ.webp', x: 92, fg: 'assets/fables/lievre-tortue/p6.svg' },
      p7: { bg: 'assets/storybook/meadow.jpg', x: 78, fg: 'assets/fables/lievre-tortue/p7.svg' },
      p8: { bg: 'assets/storybook/meadow.jpg', x: 96, fg: 'assets/fables/lievre-tortue/p8.svg' }
    }
  }
};

/** The albums of « Mes livres »: open once the fable's last mission is done (the adults' test mode opens them all). */
export function albums(content, profile, { all = false } = {}) {
  return (content.fables || []).map(f => ({ id: f.id, n: f.n, title: f.title, unlock: f.unlock, open: all || !!profile?.done?.[f.unlock], fable: f }));
}

/** The album's pages in reading order: cover, the story pages, the question page. */
export function albumPages(fable) {
  const art = ART[fable.id] || { pages: {} };
  return [
    { kind: 'cover', title: fable.title, art: art.cover, told: [fable.album.intro] },
    ...fable.album.pages.map((p, i) => ({ kind: 'page', n: i + 1, art: art.pages[p.art], caption: p.caption, told: p.told, episodes: p.episodes })),
    { kind: 'question', told: [fable.album.question] }
  ];
}

/** The bedtime story: the album's told pages in a row, quiet pauses between them, no question to answer on screen. */
export function bedtime(fable, { gap = 1200 } = {}) {
  const a = fable.album, list = [a.intro.a, gap];
  a.pages.forEach(p => p.told.forEach(t => list.push(t.a, gap)));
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
