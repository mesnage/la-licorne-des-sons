import { shortStories } from './short-stories.js';
import { lightenReading, shortPages, readingLimit } from './short-reading.js';
import { noteReview, reviewKey } from './consolidation.js';
import { registerClips, preload, say } from '../audio.js?v=review-16';
import { buildUnitReview, unitReady, recentReviews } from './unit-review.js';
/* Paillette · 100 missions pour apprendre à lire — controller (screens, mission runner, rewards). */
import { buildMission, buildRemedial, WORKSHOPS, check, STOPS, STOP_LABELS } from './session.js';
import { illustration } from '../illustrations.js';
import { createStore, dayKey, STORE_KEY } from './store.js';
import { gateOpen, status } from './mastery.js';
import { newSeed } from './rng.js';
import { createRenderer } from './steps.js';
import { doorsFit, doorsFor, trayCards } from './layout.js';
import { adultGate } from './gate.js';
import { initVoice, speak, warm, stop, sfx, setTestMode, setFast, coverage, isTalking, clipFiles, voiceInfo, usableFiles, resetFailures, canPlay } from './voice.js';
import { keysIn, missionNeeds, firstLocked, sessionNeeds } from './voicecheck.js';
import { openParent } from './parent.js';
import { logDiag, logSound } from './diag.js';
import { registerOffline, keepVoices, countKept, persistStorage, onOfflineChange } from './offline.js';
import { ambience } from './ambience.js';
import { createRewards, PRIZES, SEGMENTS } from '../reward-store.js';
import { icon, STOP_PICTURES, avatarPicture } from './icons.js';
import { drawAtlas, atlasIcon } from './atlas.js';
import { worldModel, chapterModel, currentWorld, renderWorlds, renderPath, miniStones, lumiStars, stoneFace, revMarks, thumb, panorama, PANORAMA } from './map.js';
const PANORAMA_OF = h => !!PANORAMA[h];
import { plushArt, costumeArt, prizeArt } from './art.js';
import { buildRevision, completeRevision, openChest, nextRevision, revCount, isGreen, chestDay, nextChest, REVISIONS } from './revision.js';
import { createTracker } from '../learning/tracker.js?v=suivi-1';
import { keepPlaced } from './gl-page.js';
import { wordClip, printGrand } from './grand.js';
import { applyStories, albums, logEvent, EVENTS, chapters, albumFiles, albumFilesToKeep, fableRevision, chapterHabitat, artOf, recapFor, albumKeys } from './fables.js';
import { openAlbum, openAlbumUnavailable, openBedtime } from './album.js';
import { drawnPics } from './fable-pics.js';
import { loadTraining, buildTraining, trainingTrack, renderTrainingScreen, createHistory, sessionItems, listOf, listIcon, TRAINING_ICON, HISTORY_KEY,
  createRound, gagFor, createWorldMemory, PER_WORLD, REFUGE } from './training.js';
import { PAINTED_WORLDS } from '../meadow/themes.js?v=monde-21';

const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const HABITAT_ID = { meadow: 0, forest: 1, jungle: 2, beach: 3, ice: 4, clouds: 5, moon: 6, prehistoric: 7, desert: 8, fairy: 9, peluches: 10, candy: 11, reef: 12 };
export const PLUSH = ['🧸 Ourson Caramel', '🐰 Lapin Câlin', '🦊 Renard Roux', '🐼 Panda Doux', '🐨 Koala Kiwi', '🦁 Lion Léon', '🐷 Cochon Rose', '🐸 Grenouille Gigi',
  '🐧 Pingouin Pom', '🦉 Hibou Hugo', '🐶 Chien Chouquette', '🐱 Chat Moustache', '🦄 Licorne Étoile', '🐢 Tortue Tilda', '🐘 Éléphant Elio', '🦒 Girafe Gaïa',
  '🐳 Baleine Bulle', '🐵 Singe Sacha', '🦔 Hérisson Hop', '🐭 Souris Mimi'];
export const COSTUMES = ['👑 couronne', '🎩 chapeau magique', '🕶️ lunettes de star', '🧣 écharpe', '🎀 nœud rose', '🪄 baguette', '🌸 couronne de fleurs', '🦸 cape',
  '🎒 sac à dos', '⭐ étoile filante', '🧢 casquette', '🌈 arc-en-ciel', '🎈 ballon', '🦋 ailes', '🎓 toque de savante', '🧜 queue de sirène', '🏴‍☠️ bandana de pirate', '🚀 fusée', '🎻 violon', '🌙 lune de nuit'];

let content, store, renderer, world = null, worldReady = false;
let run = null; // {session, index, results, sessionId, startedAt, kind, testOk}
const QS = new URLSearchParams(location.search);
const FAST = QS.has('debug') && QS.has('fast'), NOWORLD = QS.has('debug') && QS.has('noworld');
// automated checks only: ?debug&voiced plays the child's flow as if every planned clip were recorded (silent clips,
// voice.js); &unvoiced=KEY,KEY keeps those clips missing (a mission locked on purpose). Never without ?debug.
const VOICED = QS.has('debug') && QS.has('voiced') ? (QS.get('unvoiced') || '').split(',').filter(Boolean) : null;
/** Adults' tests (?tout, ?test) play in their own progress, never the child's (UX r1 plan, item 2): the path, its
 * backups and the family wheel are kept under separate keys, so a test never changes her missions, her stats or
 * her prizes. The parents' « mode test » switch (captions) stays a setting of her profile. */
const ISOLATED = QS.has('tout') || QS.has('test');
export const TEST_KEYS = { [STORE_KEY]: STORE_KEY + '.test', [STORE_KEY + '.backups']: STORE_KEY + '.test.backups', 'licorne.rewards.v1': 'licorne.rewards.v1.test' };
const storeKey = ISOLATED ? TEST_KEYS[STORE_KEY] : STORE_KEY;
function safeStorage() {
  let s;
  try { s = window.localStorage; } catch (e) { const m = new Map(); s = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; }
  if (!ISOLATED) return s;
  const k = key => TEST_KEYS[key] || key;
  return { getItem: key => s.getItem(k(key)), setItem: (key, v) => s.setItem(k(key), v), removeItem: key => s.removeItem(k(key)) };
}
const rewards = createRewards(safeStorage());
/** Parents' progress tracking (« Suivi des progrès », licorne.suivi.v1): revision answers under their own exercise,
 * never in the adults' tests (their progress is isolated). */
const REV_TRACK = { id: 'parcours:rev', info: { label: 'Parcours · révisions', category: 'path' } };
/** B1 (alpha): the 100 missions (and their short trainings) and the workshops are counted too, each under its own line. */
const MISSION_TRACK = { id: 'parcours:mission', info: { label: 'Parcours · missions', category: 'path' } };
const WORKSHOP_TRACK = { id: 'parcours:atelier', info: { label: 'Parcours · ateliers', category: 'path' } };
/** « Avec un grand » (owner, 6 Dec): each word the grown-up marks (✓ = right, « à revoir » = wrong) and each card done. */
const GRAND_TRACK = { id: 'parcours:grand', info: { label: 'Parcours · mots lus avec un grand', category: 'path' } };
const trackOf = session => (session?.kind === 'TRAINING' ? trainingTrack(trainingData, session) : session?.kind === 'REVISION' ? REV_TRACK : session?.kind === 'WORKSHOP' ? WORKSHOP_TRACK : MISSION_TRACK);
const tracker = (() => { if (ISOLATED) return null; try { return createTracker(window.localStorage); } catch (e) { return null; } })();
const track = (kind, fn, ...a) => { try { tracker?.[fn](kind.id, ...a, kind.info); } catch (e) { /* tracking never blocks an answer */ } };

/* ---------- diagnostics: the last errors, kept for the parents' area ---------- */
const where = () => ({ step: run ? `${run.session.day}-${run.index}` : '' });
window.addEventListener('error', e => logDiag(e.message || e.type, where()));
window.addEventListener('unhandledrejection', e => logDiag(e.reason?.message || e.reason || 'rejection', where()));

/* ---------- flow guard: every delayed action checks the mission is still the same and waits while paused ---------- */
// adults' test mode (captions, voiceless missions): only with ?test or the parents' switch, which is off by default
let testOn = false;
/** Les Fables enchantées (js/parcours/fables.js): each fable's state for the parents, after applyStories(). */
let storiesNow = [];
const FABLE_TRACK = kind => ({ id: 'parcours:fable-' + kind, info: { label: 'Parcours · fable : ' + EVENTS[kind], category: 'path' } });
// ?tout (adults, testing only): every mission and workshop open, no daily limit, captions for missing voices
const ALL = QS.has('tout');
/* UX r3 plan, item 7: test mode only exists in the adults' own progress (?tout, ?test); the parents' « Mode test »
 * button reloads into it, so the badge never shows on the child's profile (an old « captions » setting is ignored). */
const testMode = () => ALL || QS.has('test');
/** Every clip key a built session (mission, training, workshop) needs, plus the shared prompts; optional lines
 * (content.voiceOptional: interface lines, the « pas de son » line) never lock a session. */
const sessionKeys = session => sessionNeeds(content, session);
let paused = false, leaving = false, pausedAt = 0, otherTab = false, begins = 0, noSound = false;
/** Saved half-missions carry the engine version: an older one is restarted instead of resumed. */
const SESSION_VERSION = 5;
/** One action per tap: a second tap within 700 ms (double tap, impatient fingers) is ignored. */
const once = fn => { let at = 0; return (...a) => { if (Date.now() - at < 700) return; at = Date.now(); return fn(...a); }; };
const waiters = [];
const alive = token => !!token && run === token;
const whenRunning = () => (paused ? new Promise(r => waiters.push(r)) : Promise.resolve());
function setPaused(on) { paused = on; if (!on) waiters.splice(0).forEach(r => r()); }
/** A modal dialog; an old browser without showModal gets an open, non-modal one instead of a dead end. */
function openDialog(d) {
  if (d.open) return;
  try { d.showModal(); } catch (e) { d.setAttribute('open', ''); logDiag('showModal: ' + (e.message || e), where()); }
}
/** Pause button, Escape, Back and a hidden page all land here. The play clock stops: a pause is never play time. */
function openPause() {
  if (!run || paused || document.body.dataset.pscreen !== 'screenMission') return;
  setPaused(true); leaving = false; pausedAt = Date.now(); tick(); run.tickAt = null; stop(); world?.setPaused(true); ambience.pause();
  openDialog($('#pauseDialog'));
}
function resumeFromPause() {
  if (!paused || noSound) return;
  const d = $('#pauseDialog'); if (d.open) d.close();
  setPaused(false);
  if (!run) return;
  if (otherTab) {
    // progress changed in another window: take it as it is now instead of overwriting it
    otherTab = false;
    const mine = run.sessionId, slot = run.slot; store.reload(); run = null;
    const saved = store.profile?.[slot];
    return saved?.sessionId === mine ? enterMission(saved, 'ui_resume') : home();
  }
  run.tickAt = Date.now(); world?.setPaused(calm); ambience.resume();
  // the answer clock does not count the pause (response times feed the parents' speed per sound)
  if (run.shownAt) run.shownAt += Date.now() - pausedAt;
  if (!run.locked) replay();
}

/* ---------- the same game in another tab or window ---------- */
let parentView = null;
addEventListener('storage', e => {
  if (e.key !== storeKey || !store) return;
  if (run && document.body.dataset.pscreen === 'screenMission') {
    otherTab = true; openPause();
    // said only when this window is in view (a hidden one would talk over the window she is playing in)
    const told = tell('ui_othertab'); if (!document.hidden) speak([told]);
    return;
  }
  store.reload();
  // the parents' area stays open and shows the new progress (it never jumps back to the child's home)
  if (document.body.dataset.pscreen === 'screenParent') { if (store.profile) parentView?.refresh(); else home(); return; }
  if (document.body.dataset.pscreen === 'screenHome') home();
  else if (document.body.dataset.pscreen === 'screenMap') openMap(mapWorld);
  else if (document.body.dataset.pscreen === 'screenWorlds') openWorlds();
  else if (document.body.dataset.pscreen === 'screenAtlas') openAtlas();
});

/* ---------- Back button: pause in a mission, home elsewhere ---------- */
let ignorePop = false;
function syncHistory(id) {
  const inner = id !== 'screenHome' && id !== 'screenSetup';
  try {
    if (inner) { if (history.state?.p) history.replaceState({ p: id }, ''); else history.pushState({ p: id }, ''); }
    else if (history.state?.p) { ignorePop = true; history.back(); }
  } catch (e) { /* history unavailable */ }
}
window.addEventListener('popstate', () => {
  if (ignorePop) { ignorePop = false; return; }
  const id = document.body.dataset.pscreen;
  if (id === 'screenMission') { try { history.pushState({ p: id }, ''); } catch (e) { /* ignore */ } openPause(); }
  // B1 (alpha): Back while the wheel waits or turns keeps the ending (the spin, the revision offered): nothing happens
  else if (id === 'screenEnd' && (spinWaiting() || $('#wheelDialog').open)) { try { history.pushState({ p: id }, ''); } catch (e) { /* ignore */ } }
  else if (id && id !== 'screenHome' && id !== 'screenSetup') home();
});

function show(id) {
  snackTurn++;
  snackMenu(false);
  $('#bootStatus').hidden = true;
  // UI F1: the end-of-fable moment belongs to the path: it never stays over another screen
  if (id !== 'screenMap') document.querySelectorAll('.p-chapter-moment').forEach(n => { clearTimeout(n.t); n.remove(); });
  document.querySelectorAll('[data-screen]').forEach(s => { s.hidden = s.id !== id; });
  const was = document.body.dataset.pscreen;
  document.body.dataset.pscreen = id;
  if (id !== 'screenMission') { world?.setPaused(true); $('#caption').hidden = true; ambience.leave(); armRelease(); }
  else clearTimeout(releaseTimer);
  // the painted screens open at their top (the map scrolls to today's stone itself)
  // B1 (alpha): « instant » stops the map's smooth roll to today's stone (« Les mondes » opened already scrolled)
  if (was !== id && id !== 'screenMission') {
    const top = () => { try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); } };
    top();
    // a smooth roll already under way can still move one frame after it was stopped: once more on the next frames
    requestAnimationFrame(() => { if (document.body.dataset.pscreen === id && id !== 'screenMap' && window.scrollY) top(); requestAnimationFrame(() => { if (document.body.dataset.pscreen === id && id !== 'screenMap' && window.scrollY) top(); }); });
  }
  $('#testBadge').hidden = !testOn;
  if (was !== id) syncHistory(id);
}
/** The painting of a world behind a screen (one fixed image, no veil, no blur: performance pass 19). */
function paint(screen, habitat) {
  const s = $(screen); s.dataset.habitat = habitat;
  s.style.setProperty('--pano', `url("${new URL(panorama(habitat), location.href).href}")`);
}

/* ---------- where the answers go: one place per format at a given screen size (UX W4) ----------
 * Sideways phones put the question panel on the right and narrow phones would get signs smaller than a finger:
 * there every answer is a card in the panel. Elsewhere the formats whose answers are pictures, letters, thumbs or
 * voices always use the crossroads doors, whatever the label length (ZWJ emoji included); formats with more than
 * three answers (claps), story answers and in-panel work (tiles, stones, arrows) always stay in the panel. */
// the adult's caption floats just above the question panel, whatever its height (never inside it, never over a card)
if (window.ResizeObserver) new ResizeObserver(() => {
  const r = document.getElementById('pPanel')?.getBoundingClientRect();
  if (r && r.height) document.documentElement.style.setProperty('--panel-h', Math.round(innerHeight - r.top) + 'px');
}).observe(document.getElementById('pPanel'));
let layoutSideways = !doorsFit(innerWidth, innerHeight);
/** Sideways phones keep the doors (UX r3 plan, item 9): Paillette, seen from behind, takes at most 45 % of the height
 * so three signs fit beside her (read by js/meadow/door-signs.js, passed to the crossroads). */
const syncFork = () => { document.body.dataset.forkHero = innerWidth > innerHeight && innerHeight < 540 ? '0.45' : ''; };
syncFork(); addEventListener('resize', syncFork);
addEventListener('resize', () => {
  const now = !doorsFit(innerWidth, innerHeight);
  if (now === layoutSideways) return;
  layoutSideways = now;
  if (run && document.body.dataset.pscreen === 'screenMission') offerDoors([...document.querySelectorAll('#pChoices .p-choice')]);
});
const mission = d => content.missions[d - 1];
const worldOf = d => content.worlds.find(w => w.missions.includes(d));
/** UI F1 (alpha r1 bug 2): a mission half played in a version without the fables (its session carries no `stories`),
 * or begun with the Paillette stories (removed on 6 Dec 2026: `stories: 'paillette'`), resumes with its fable: its
 * opening and its story become today's (same reading steps, same place in the mission), and the parents are told once
 * (« Histoires »). */
function syncToldLayer(previousQuestions) {
  const p = store.profile, cur = p?.current, sess = cur?.session;
  if (!sess?.day || (sess.stories === 'fables' && sess.shortEdition) || ['WORKSHOP', 'REMEDIAL'].includes(sess.kind)) return;
  if (!mission(sess.day)) return;
  let changed = false;
  const steps = sess.steps.map((st, i) => {
    const m = previousQuestions.get(st.q?.a) || mission(sess.day);
    if (st.kind === 'phrase' && sess.day <= 40 && st.item?.n > 3) {
      const item = content.shortStories.counts.filter(x => x.n === 2 + i % 2)[0];
      return { ...st, item: { ...item, t: content.captions[item.a], pic: null }, answer: String(item.n),
        options: [1, 2, 3].map(n => ({ id: String(n), label: '●'.repeat(n), caption: String(n), audio: 'PI:num' + n })) };
    }
    if (st.fmt === 'HOOK' && m.hookAudio && st.hook?.a !== m.hookAudio) { changed = true; return { ...st, hook: { t: m.hook, a: m.hookAudio }, frame: m.frame }; }
    if (st.fmt === 'STORY' && m.narr?.a && st.narr?.a !== m.narr.a) {
      changed = true;
      // the new options in their written order (the doors' order of the saved session belonged to the old story)
      return { ...st, narr: m.narr, q: m.q, options: m.options.map(o => ({ id: o.ok ? 'ok' : o.t, label: o.t, pic: o.pic || null, audio: o.a })), answer: 'ok', moral: m.moral || null, picStyle: m.picStyle || null };
    }
    return st;
  });
  store.update(q => {
    q.current = { ...q.current, recap: null, session: { ...sess, steps, stories: 'fables', shortEdition: true } };
    if (changed && mission(sess.day).fable) q.toldResumed = { day: sess.day, at: Date.now(), seen: false };
  });
}
/** UI F1: the fable a mission tells (Fables mode, a mission of the path: not a workshop, a revision or a remedial). */
function fableOf(session) {
  if (!session?.day || ['REVISION', 'WORKSHOP', 'REMEDIAL'].includes(session.kind) || !chaptersOn()) return null;
  const id = mission(session.day)?.fable;
  return id ? (content.fables || []).find(f => f.id === id) || null : null;
}
/** The album picture shown during the story (`story`: the page of this episode) or the opening of a fable's first
 * mission (`hook`: its cover). {bg, x, fg} or null. */
function fablePage(session, kind) {
  const f = fableOf(session), art = f && (f.art || artOf(content, f.id));
  if (!art) return null;
  const d = session.day;
  if (kind === 'hook') return d === f.days?.[0] ? art.cover || null : null;
  const page = f.album?.pages?.find(p => (p.episodes || []).includes(d));
  return (page && art.pages?.[page.art]) || null;
}
/** Answer pictures: the album's drawings instead of emoji in a fable's story questions and scenes (js/parcours/fable-pics.js). */
function fablePic(pic, step) {
  if (!step || !['STORY', 'F8P'].includes(step.fmt) || !chaptersOn()) return pic;
  const s = run?.session;
  const f = fableOf(s) || (s?.kind === 'REVISION' && chaptersOn() ? (content.fables || []).find(x => x.id === mission(s.day)?.fable) || null : null);
  // a scene of the Paillette path keeps its pictures outside the fables' missions, except Nina, who is a cicada now
  const nina = /\bNina\b/.test(step.sentence?.t || '');
  if (step.fmt === 'F8P' && !f && !nina) return pic;
  // round 2 (C-NOTES): a story question the content keeps in emoji (`picStyle: 'emoji'`): one style per question
  if (step.fmt === 'STORY' && (step.picStyle || (s?.day && mission(s.day)?.picStyle)) === 'emoji') return pic;
  return drawnPics(pic, { fable: f?.id || null, nina });
}
/** The live scene of mission d (UI F1): in Fables mode the fable's own place (its chapter, with the BIBLE's moves,
 * fables.js chapterHabitat) when the mission tells that fable; Paillette's stories keep the mission's world. */
function sceneOf(d) {
  const w = worldOf(d), h = mission(d)?.fable && chaptersOn() ? chapterHabitat(content, d) : null;
  return h ? { ...w, habitat: h } : w;
}

/* ---------- start ---------- */
async function boot() {
  // an old browser was told what it lacks (support.js): nothing more would work there
  if (window.__parcoursUnsupported) return;
  registerOffline();
  let previousQuestions;
  try {
    content = await (await fetch('content/parcours/parcours-v3.json', { cache: 'no-cache' })).json();
    previousQuestions = new Map(content.missions.map(m => [m.q?.a, m]));
    shortStories(content);
  } catch (e) { $('#bootStatus').textContent = 'Le parcours ne peut pas se charger. Recharge la page.'; return; }
  store = createStore(safeStorage());
  setFast(FAST);
  await initVoice(content, { showCaption: t => { const c = $('#caption'); c.textContent = t; c.hidden = !t; }, failure: soundFailed, pretend: VOICED });
  testOn = testMode(store.profile); setTestMode(testOn);
  // Les Fables enchantées: each fable's album pictures, and its state for the parents (voices recorded or not)
  storiesNow = applyStories(content, { usable: k => usableFiles().has(k) });
  syncToldLayer(previousQuestions);
  // a fable picture not on the device yet (offline, see readAlbum): a chapter's thumbnail falls back to its habitat's,
  // any other drawing is hidden, so nothing shows a broken image
  document.addEventListener('error', e => {
    const img = e.target, src = img?.getAttribute?.('src') || '';
    if (img?.tagName !== 'IMG' || img.dataset.fallback || !src.startsWith('assets/fables/')) return;
    img.dataset.fallback = '1';
    const ch = chapters(content).find(c => c.thumb?.includes(src));
    if (ch) img.src = thumb(ch.habitat); else img.style.visibility = 'hidden';
  }, true);
  // voices of the missions to come are kept on the device as soon as the offline worker takes over
  onOfflineChange(s => { if (s.worker === 'ready' && document.body.dataset.pscreen === 'screenHome') keepAhead(); });
  renderer = createRenderer({
    stim: $('#pStim'), choices: $('#pChoices'), actions: $('#pActions'), prompts: content.prompts, heldout: content.heldout.H7,
    answer: (value, button) => answer(value, button), next: () => advance(), doors: buttons => offerDoors(buttons),
    // UI F1: the fable is seen in its missions (album page during the story, the album's drawings on the answers)
    bookPage: kind => fablePage(run?.session, kind), pageHost: $('#screenMission'), pic: (pic, step) => fablePic(pic, step),
    // round 2: La Fontaine's words on the fable's last day, from the mission when the saved step does not carry them
    moral: () => (fableOf(run?.session) && run.session.kind !== 'REVISION' ? mission(run.session.day)?.moral || null : null),
    adult: items => store.update(p => p.adult.push({ day: run?.session.day, at: Date.now(), items, heldout: 'H7' })),
    grand: grandApi
  });
  ambience.attach({ world: () => world, talking: isTalking, paused: () => paused, store: () => store, content: () => content });
  wire();
  // ?tout (adults testing): no setup screen, a test child is created at once and the path opens on the worlds
  if (!store.profile && ALL) { store.createProfile({ avatar: undefined, wheel: false, limit: 15, school: [] }); home(); }
  else if (!store.profile) setupScreen(); else home();
}

function wire() {
  // drawn pictures instead of interface emoji (UX r1 plan, item 6)
  document.querySelectorAll('[data-ico]').forEach(n => { n.innerHTML = icon(n.dataset.ico); });
  document.querySelectorAll('.p-icon-btn[data-home]:not(.p-end-house)').forEach(b => { b.innerHTML = icon('back'); });
  $('#endHouse').innerHTML = icon('house');
  $('#btnWorlds').insertAdjacentHTML('afterbegin', icon('worlds'));
  $('#btnPause').innerHTML = icon('pause');
  $('#btnReplay').innerHTML = icon('chapter-sounds');
  $('#btnHelp').innerHTML = icon('bulb');
  $('#btnBooks .p-foot-ico').innerHTML = icon('books');
  $('#btnRoom .p-foot-ico').innerHTML = icon('teddy');
  $('#booksTitle').insertAdjacentHTML('afterbegin', icon('books'));
  $('#roomTitle').insertAdjacentHTML('afterbegin', icon('teddy'));
  $('#homeTired').innerHTML = icon('moon');
  $('#screenHome .p-adv-go').innerHTML = icon('next');
  $('#worldsContinue .p-gold-dot').innerHTML = icon('play');
  $('#endChest .p-chest-box').innerHTML = icon('chest-box');
  $('#endChest .p-chest-lid').innerHTML = icon('chest-lid');
  $('#endSpin .p-spin-ico').innerHTML = WHEEL_ICON;
  $('#wheelClose').innerHTML = icon('play');
  $('#wheelClose').addEventListener('click', () => $('#wheelDialog').close());
  // UX r5 plan, item 6: the wheel comes first; the way on (▶ or moon) appears once the wheel is closed
  $('#wheelDialog').addEventListener('close', () => afterSpin());
  $('#wheelDialog').addEventListener('cancel', e => { if ($('#wheelClose').hidden) e.preventDefault(); });
  $('#parentClose').innerHTML = icon('back');
  $('#btnAdventure').addEventListener('click', once(() => openMap()));
  document.querySelectorAll('[data-atlas]').forEach(button => {
    button.insertAdjacentHTML('afterbegin', atlasIcon);
    button.onclick = () => openAtlas(document.body.dataset.pscreen);
  });
  $('#btnWorlds').addEventListener('click', once(() => openWorlds()));
  // « Continuer mon aventure » does what the home's gold tile does: today's path, Paillette on her stone (item 5)
  $('#worldsContinue').addEventListener('click', once(() => openMap()));
  // the ending's big ▶ goes back to the path, where Paillette walks to her new stone (a workshop's goes home)
  // after a revision it opens on that mission's stone (green now: it grows green there)
  $('#endNext').addEventListener('click', once(() => (endTarget === 'training-again' ? (unitAgain ? chooseUnitWorld(unitAgain) : startTraining(trainingAgain) || openTraining()) : endTarget === 'training' ? openTraining() : endTarget === 'home' ? home() : typeof endTarget === 'object' && endTarget ? openMap(null, endTarget) : openMap(null, { hopFrom: endTarget }))));
  // the ending's green button: the next revision of the mission just played (UX: two green dots, a leaf)
  $('#endRevise').addEventListener('click', once(() => { if (endRevise) startRevision(endRevise); }));
  $('#btnParent').addEventListener('click', () => { releaseWorld(); parentView = openParent({ content, store, onClose: home, show, voiceState, grown: d => withGrown(mission(d)), cards: grandApi, path: () => worldModel(content, store.profile, { next: store.nextDay() }), stories: storiesApi, tracker, roue: roueVoices }); });
  $('#btnBooks').addEventListener('click', () => { releaseWorld(); books(); });
  $('#btnRoom').addEventListener('click', () => { releaseWorld(); room(); });
  $('#btnTraining .p-foot-ico').innerHTML = TRAINING_ICON;
  $('#trainingTitle').insertAdjacentHTML('afterbegin', TRAINING_ICON);
  $('#btnTraining').addEventListener('click', once(() => { releaseWorld(); openTraining(); }));
  // « La roue des trésors »: the world's button (and the pause's), the picker
  $('#btnWorld').addEventListener('click', () => openWorldPicker());
  $('#pauseWorld').innerHTML = icon('worlds');
  $('#pauseWorld').addEventListener('click', () => { if (!run?.adv || run.walking || run.locked) return sfx.boing(); leaving = true; pickerFromPause = true; $('#pauseDialog').close(); openWorldPicker(); });
  $('#worldClose').innerHTML = icon('play');
  $('#worldClose').addEventListener('click', () => pendingUnit ? chooseWorld(worldMemory.start) : $('#worldDialog').close());
  $('#worldDialog').addEventListener('close', () => closedWorldPicker());
  bindSnacks();
  $('#screenHome .p-hero-art').addEventListener('load', () => placeZz());
  $('#btnPause').addEventListener('click', () => openPause());
  $('#pauseResume').addEventListener('click', () => resumeFromPause());
  // Escape / the dialog's own close: same as Continuer, unless she chose to stop (the close event comes later)
  $('#pauseDialog').addEventListener('close', () => { if (leaving) { leaving = false; return; } resumeFromPause(); });
  $('#pauseQuit').addEventListener('click', () => { leaving = true; leaveMission(); setPaused(false); $('#pauseDialog').close(); });
  // no sound: one big « try again » and the house; Escape never closes it
  $('#noSoundRetry').addEventListener('click', once(() => retrySound()));
  $('#noSoundHome').addEventListener('click', once(() => { closeNoSound(); leaveMission(); setPaused(false); }));
  $('#noSoundDialog').addEventListener('cancel', e => e.preventDefault());
  $('#btnReplay').addEventListener('click', () => replay());
  $('#btnHelp').addEventListener('click', () => help());
  document.querySelectorAll('[data-home]').forEach(b => b.addEventListener('click', once(() => home())));
  // leaving the app (phone locked, another app) pauses; coming back shows the pause screen with one big Continuer
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (run) openPause(); else stop(); } else newDay(); });
  // B1 (alpha): left open overnight (an installed app, a tablet on its stand), the home wakes Paillette up in the morning
  addEventListener('pageshow', newDay); addEventListener('focus', newDay);
  setInterval(newDay, 60 * 1000);
}
/** The day changed since the screen was drawn: the home, the path and the worlds are drawn again (Paillette wakes up). */
let drawnDay = dayKey();
function newDay() {
  if (document.hidden || dayKey() === drawnDay) return;
  drawnDay = dayKey();
  const id = document.body.dataset.pscreen;
  if (!store?.profile) return;
  if (id === 'screenHome') home();
  else if (id === 'screenMap') openMap(mapWorld);
  else if (id === 'screenWorlds') openWorlds();
}

/* ---------- first run (parent) ---------- */
function setupScreen() {
  show('screenSetup');
  // B1 (alpha): a save that could not be read (corrupt, or written by a newer version) is not a first launch: the
  // parents are told before anyone creates a new profile, and can open their area (restore, export the copy)
  const card = $('#setupStart').closest('section') || $('#screenSetup');
  card.querySelector('.p-setup-problem')?.remove();
  if (store.problem) {
    const box = el('div', 'p-setup-problem', `⚠️ <b>Pour les parents :</b> ${store.problem === 'newer'
      ? 'la progression de cet appareil a été enregistrée par une version plus récente du jeu. Rechargez la page avec une connexion pour mettre le jeu à jour.'
      : 'la progression enregistrée sur cet appareil n’a pas pu être lue.'} Une copie a été gardée : ouvrez l’espace des parents (Réglages › Sauvegarde) avant de recommencer.`);
    const b = el('button', 'p-next secondary', 'Espace des parents'); b.type = 'button';
    b.addEventListener('click', () => { parentView = openParent({ content, store, onClose: home, show, voiceState, grown: null, path: null }); });
    box.append(el('br'), b);
    card.prepend(box);
  }
  const avatars = $('#setupAvatars'); avatars.replaceChildren();
  let avatar = '🦄';
  ['🦄', '🐻', '🦊', '🐰', '🐼', '🐸'].forEach(a => {
    const b = el('button', 'avatar' + (a === avatar ? ' on' : ''), avatarPicture(a) || a); b.type = 'button'; b.setAttribute('aria-label', a);
    b.addEventListener('click', () => { avatar = a; avatars.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
    avatars.append(b);
  });
  // two taps at most (an animal, « C'est parti ! »): the defaults hold (15 minutes a day, no family wheel, no sounds
  // from school); the parents' area changes them. The family wheel (food, TV) is never ticked in advance.
  $('#setupStart').onclick = () => {
    const p = store.createProfile({ avatar, wheel: false, limit: 15, school: [] });
    testOn = testMode(p); setTestMode(testOn);
    // a parent is here: ask the browser to keep the progress (never in front of the child)
    persistStorage();
    home();
    return p;
  };
}

/* ---------- home ---------- */
let lockCache = null;
/** First mission the child cannot start (101: none): one of its clips, or a clip it borrows, is missing or out of date. */
function lockedFrom() {
  if (lockCache === null) lockCache = firstLocked(content, usableFiles()) ?? 101;
  return lockCache;
}
const voiceState = () => ({ ...voiceInfo(), lockedFrom: lockedFrom() });
const voicedDays = new Map();
/** Can the child play mission d (all its clips usable)? Done missions stay replayable only while this holds. */
function dayVoiced(d) {
  if (!voicedDays.has(d)) voicedDays.set(d, !coverage(missionNeeds(content, d)).missing.length);
  return voicedDays.get(d);
}

function home() {
  run = null; stop(); closeNoSound();
  const p = store.profile;
  if (!p) return setupScreen();
  testOn = testMode(p); setTestMode(testOn);
  // a mission finished while she left during the final walk (or a reload): its ending is shown once, now
  if (p.pendingEnd) return endScreen(p.pendingEnd);
  show('screenHome');
  drawnDay = dayKey();
  // Paillette introduces herself the first time the home screen opens (always after a tap on the setup screen)
  if (!p.welcomed) welcome();
  const d = store.nextDay(), m = mission(d);
  const model = pathModel(), w = currentWorld(model);
  const { tired, voiceless, cov } = dayState(d);
  paint('#screenHome', w.habitat);
  $('#homeStorage').hidden = store.persistent && !store.problem;
  if (store.problem) $('#homeStorage').textContent = '⚠️ Pour les parents : la progression enregistrée n’a pas pu être lue. Une copie a été gardée : voir Parents › Réglages › Sauvegarde.';
  $('#homeAvatar').innerHTML = avatarPicture(p.avatar) || esc(p.avatar);
  // the gold tile: her world (Fables: her fable), its stones; « Monde 2 · La Forêt » and the mission's name are for the adult
  $('#homeThumb').src = w.thumbs?.[0] || thumb(w.habitat);
  // B1 (alpha): after mission 100 the tile says the path is finished (revisions and books stay open on the path)
  const complete = store.finished();
  $('#homeWorld').textContent = complete ? 'Les 100 missions sont finies !' : `${w.label || 'Monde ' + w.n} · ${w.name || w.title}`;
  $('#homeMission').textContent = complete ? 'Parcours terminé : les révisions et les livres restent ouverts.' : `Mission ${d} · ${m.title}`;
  $('#homeStones').innerHTML = miniStones(w);
  $('#homeTired').hidden = !(tired || voiceless);
  $('#btnAdventure').classList.toggle('asleep', tired || voiceless);
  // a sleeping Paillette says it herself: the child cannot read « Paillette dort » (UX W5)
  const hero = $('#screenHome .p-hero-art'), asleep = tired || voiceless;
  hero.classList.toggle('p-asleep', asleep);
  // UX r3 plan, item 6: really asleep (closed eyes, zZ), never just faded
  const art = `assets/storybook/${asleep ? 'paillette-dort.svg' : 'paillette-et-caneton.svg'}`;
  if (!hero.getAttribute('src').endsWith(art.split('/').pop())) hero.src = art;
  $('#homeZz').hidden = !asleep;
  if (asleep) requestAnimationFrame(placeZz);
  if (tired && p.welcomed) speak([content.prompts.sleep]);
  homeReviews(p);
  $('#homeProfiles').replaceChildren(...store.profiles.filter(x => x.id !== p.id).map(x => {
    const b = el('button', 'avatar small', avatarPicture(x.avatar) || esc(x.avatar)); b.type = 'button'; b.setAttribute('aria-label', 'Changer de joueur');
    b.addEventListener('click', () => { store.select(x.id); home(); }); return b;
  }));
  $('#homeAudio').hidden = !cov.missing.length;
  const stale = cov.stale.length ? ` dont ${cov.stale.length} à réenregistrer (texte modifié)` : '';
  $('#homeAudio').textContent = voiceless
    ? `Pour les parents : les voix de la mission ${d} ne sont pas encore enregistrées (${cov.missing.length} voix${stale}). La mission s’ouvrira dès qu’elles seront ajoutées au jeu.`
    : `Mode test (adultes) : ${cov.missing.length} voix de cette mission manquent${stale} ; sous-titres affichés.`;
  // today's world is drawn behind the scenes (hidden): « Mon aventure » opens it at once, and its ▶ is always there
  drawMap(w.n, model);
  keepAhead();
}

/** The zZ floats above the sleeping Paillette of the home screen, wherever the layout put her. */
function placeZz() {
  const hero = $('#screenHome .p-hero-art'), z = $('#homeZz'), box = $('#screenHome');
  if (z.hidden || !hero.offsetWidth) return;
  const h = hero.getBoundingClientRect(), b = box.getBoundingClientRect();
  z.style.left = Math.round(h.left - b.left + h.width * 0.66) + 'px';
  z.style.top = Math.round(h.top - b.top - 6) + 'px';
}
addEventListener('resize', () => requestAnimationFrame(placeZz));

/* ---------- the path: « Les 7 mondes » and one world's winding path (js/parcours/map.js) ---------- */
/** Adults' tests open every stone and world (?tout, ?test: their own progress, see ISOLATED). */
const mapOpen = () => ALL || QS.has('test');
/** Fables mode (the parents' switch, default): the path is ten chapters of ten stones, one per fable (owner, 3 Dec);
 * « Paillette » keeps the seven worlds. The parents' « Son parcours » always shows the seven worlds (the milestones). */
// ?debug&mondes: the seven-world map whatever the stories (the older browser suites of the world map: path, b1)
const chaptersOn = () => !(QS.has('debug') && QS.has('mondes')) && (content.chapters || []).length > 0;
const pathModel = () => (chaptersOn() ? chapterModel : worldModel)(content, store.profile, { next: store.nextDay(), open: mapOpen() });
/** The path's own words: « Fable 3 », « Les fables », or the worlds'. */
function pathLabels() {
  const f = chaptersOn();
  $('#worldsList').setAttribute('aria-label', f ? 'Les dix fables' : 'Les sept mondes');
  $('#btnWorlds').setAttribute('aria-label', f ? 'Les dix fables' : 'Les sept mondes');
  $('#btnWorlds .p-icon-label').textContent = f ? 'Les fables' : 'Les mondes';
}
/** Why the next mission cannot start now: today's mission is done (or the time is used up), or its voices are missing. */
function dayState(d = store.nextDay()) {
  const tired = !ALL && store.resting();
  const cov = coverage(missionNeeds(content, d));
  return { tired, voiceless: cov.missing.length > 0 && !testOn, cov };
}
const continueBlocked = () => { const s = dayState(); return s.tired || s.voiceless; };
let mapWorld = null, mapSelected = null, mapView = null;
const isPhone = () => innerWidth < 700;
/** Draws world n's path into the map screen (hidden or shown). */
function drawMap(n, model = pathModel(), { hopFrom = null, ceremony = false, greening = null, select = null } = {}) {
  const w = model.find(x => x.n === n) || currentWorld(model);
  if (mapWorld !== w.n) mapSelected = null;
  if (select) mapSelected = select;
  mapWorld = w.n;
  const p = store.profile, { tired, voiceless } = dayState();
  paint('#screenMap', w.habitat);
  $('#mapLabel').textContent = w.label || `Monde ${w.n}`;
  pathLabels();
  $('#mapTitle').textContent = w.name || w.title;
  $('#mapLumis').innerHTML = lumiStars(w) + `<small class="pm-lumis-n">${w.lumis.on} / ${w.lumis.total} Lumis · ${w.done} / ${w.total} missions</small>`;
  const half = p.current && !p.current.finished && p.current.session?.day && p.current.session.day !== store.nextDay();
  // the chests she opened, in order, on the chest stones she finished: each plush sits beside its stone (item 7)
  // chest g sits on stone 5g+5 (revisions, 2 Dec: it opens when its five missions are green; older ones stay open)
  const plushAt = new Map(p.chests.filter(g => g < 20).map(g => [chestDay(g), g]));
  const newest = p.chests[p.chests.length - 1];
  const plushNewest = p.chests.length && !p.roomSeen?.includes(newest) ? chestDay(newest) : null;
  mapView = renderPath($('#mapTrail'), w, model, { phone: isPhone(), open: mapOpen(), tired: tired || voiceless, revTired: !ALL && store.revisionResting(), complete: store.finished(), selected: half ? null : mapSelected, hopFrom, ceremony, greening, plushAt, plushNewest, headHeight: innerHeight < 500 ? 68 : 76 }, {
    onPlay: once(day => {
      const cur = model.find(x => x.n === w.n).stones.find(s => s.day === day);
      if (cur?.status === 'current') { if (continueBlocked()) return speak([content.prompts.sleep]); return startNext(); }
      if (!ALL && store.resting()) return speak([content.prompts.sleep]);
      if (playable(day) || mapOpen()) startMission(day);
    }),
    onSelect: day => {
      mapSelected = mapSelected === day ? null : day; drawMap(w.n); const m = mission(day); if (m?.titleAudio) speak([m.titleAudio]);
      // B1 (alpha): the card opened under a low stone (« Révision », « Rejouer ») scrolls into view
      if (mapSelected) requestAnimationFrame(() => showCard(document.querySelector(`#mapTrail .pm-row[data-day="${day}"] .pm-card.open`)));
    },
    // B1 (alpha): the stone's title card answers like its stone (a finished stone opens its card, today's says its
    // title or why Paillette sleeps, a future one shakes)
    onCard: (day, status) => {
      if (status === 'current') { if (continueBlocked()) return speak([content.prompts.sleep]); const m = mission(day); if (m?.titleAudio) speak([m.titleAudio]); return; }
      if (status === 'future' && !mapOpen()) return sfx.boing();
      const m = mission(day); if (m?.titleAudio) speak([m.titleAudio]);
    },
    onBooks: () => { releaseWorld(); books(); },
    onRevise: once(day => startRevision(day)),
    onFuture: () => sfx.boing(),
    onTraveler: () => {
      const tr = mapView?.traveler; tr?.classList.remove('hello'); void tr?.offsetWidth; tr?.classList.add('hello');
      if (store.finished()) return speak([content.prompts.end]);
      if (tired || voiceless) return speak([content.prompts.sleep]);
      const m = mission(store.nextDay()); if (m?.titleAudio) speak([m.titleAudio]);
    },
    onUnitReview: once(chooseUnitWorld),
    onNextWorld: next => openMap(next),
    // Fables: the chapter's album stone (open once the fable's last mission is done) opens the album over the library
    onAlbum: id => { const f = (content.fables || []).find(x => x.id === id); if (!f) return sfx.boing(); releaseWorld(); books(); readAlbum(f, { back: () => openMap(f.n) }); }
  });
  // the ▶ of today's stone: off while Paillette sleeps (a tap on the moon still says why: the card listens, onCard)
  const go = $('#btnContinue');
  if (go) go.disabled = tired || voiceless;
  return w;
}
/** Shows a world's path (today's world by default), centred on Paillette; after a mission she walks to her stone. */
function openMap(n = null, { hopFrom = null, focus = null, green = false } = {}) {
  run = null; stop();
  $('#screenMap').classList.toggle('pm-fables', chaptersOn());   // UI F1: a fable's long title on two lines on phones
  // B1 (alpha): a stone card opened on an earlier visit is closed (it overlapped today's card and a tap closed it)
  mapSelected = null;
  const model = pathModel();
  // B1 (alpha): the end-of-world celebration waits until it has been seen (after a book and its revisions, or the next day)
  const due = store.profile?.ceremonyDue;
  if (n === null && !hopFrom && due && store.profile.done[due]) { hopFrom = due; focus = null; green = false; }
  else if (due && !store.profile?.done[due]) store.update(q => { q.ceremonyDue = null; });
  // after a revision: the world of that mission, its stone chosen (its card shows the next revision), green if it turned
  const fw = focus && model.find(x => x.stones.some(st => st.day === focus));
  if (n === null && fw) n = fw.n;
  // UX r3 plan, item 15: the last mission of a world was just finished: its path opens on the book, Paillette hops
  // and the next world's picture wakes up from grey to colour, with « Monde suivant » to go on
  let ceremony = false;
  if (n === null && hopFrom) {
    const fw = model.find(x => x.stones.some(st => st.day === hopFrom));
    if (fw && fw.state === 'done' && (model[fw.n] || (chaptersOn() && hopFrom === 100))) { n = fw.n; ceremony = true; }
  }
  if (hopFrom && store.profile?.ceremonyDue === hopFrom) store.update(q => { q.ceremonyDue = null; });
  const w = drawMap(n ?? currentWorld(model).n, model, { ceremony, greening: green ? focus : null, select: fw ? focus : null });
  show('screenMap');
  stickHead();
  clearTimeout(arrive.t);
  requestAnimationFrame(() => {
    if (ceremony) { mapView?.ceremony(); setTimeout(() => sfx.fanfare(), 500); if (chaptersOn()) chapterMoment(hopFrom); return; }
    // UX r5 plan, item 1: the open header (world, Lumis) is seen first, then the path rolls to today's stone
    const view = mapView;
    const row = focus ? document.querySelector(`#mapTrail .pm-row[data-day="${focus}"]`) : null;
    if (row) { view.centre(row); if (green) setTimeout(() => sfx.sparkle(), FAST ? 0 : 500); return; }
    arrive(() => { if (view !== mapView) return; view.centre(null, { smooth: true, ifHidden: true }); if (hopFrom) setTimeout(() => view.hop(hopFrom), FAST ? 0 : 450); });
  });
  return w;
}
/** UI F1 (design r1 §3.5): the end of a fable is a moment of its own, over the path (≈ 4 s, CSS): the album opens
 * like a book over a cream veil, « Album n ajouté à ta bibliothèque » while its cover flies away to the shelf, then the
 * next fable's cover arrives from grey to colour with its title, and the ▶ goes back to the path, where « Fable
 * suivante » waits. A tap anywhere skips to the end; reduced motion shows the last state at once. Mission 100: the
 * last album, no next cover. Nothing is said (no new recording): the words are for the grown-up next to her. */
function chapterMoment(day) {
  const list = chapters(content), k = list.findIndex(c => c.days?.[1] === day);
  if (k < 0) return;
  const c = list[k], next = list[k + 1] || null;
  const pic = ch => ch?.thumb?.[0] || thumb(ch?.habitat || 'meadow');
  document.querySelector('.p-chapter-moment')?.remove();
  const box = el('div', 'p-chapter-moment', `<div class="pcm-veil"></div><div class="pcm-stage">`
    + `<div class="pcm-book"><span class="pcm-page"><img src="${esc(pic(c))}" alt=""></span><span class="pcm-cover"><img src="${esc(pic(c))}" alt=""><b>${esc(c.title)}</b></span></div>`
    + `<p class="pcm-added">${icon('books')}<span>Album ${c.n} ajouté à ta bibliothèque</span></p>`
    + (next ? `<div class="pcm-next"><img class="pcm-next-grey" src="${esc(thumb(next.habitat, true))}" alt=""><img class="pcm-next-pic" src="${esc(pic(next))}" alt=""><p><small>Fable ${next.n}</small><b>${esc(next.title)}</b></p></div>`
      : `<p class="pcm-last">${icon('star')}<span>Les dix fables sont dans le Grand Livre !</span></p>`)
    + `<button type="button" class="pm-play pcm-go" aria-label="Continuer">${icon('next')}</button></div>`);
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', `Fin de la fable ${c.n}`);
  if (!next) box.classList.add('last');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || FAST) box.classList.add('done');
  const close = () => { clearTimeout(box.t); box.classList.add('leaving'); setTimeout(() => box.remove(), reduce ? 0 : 300); };
  box.addEventListener('click', e => { if (e.target.closest('.pcm-go')) return close(); box.classList.add('done'); });
  box.t = setTimeout(close, 9000);   // never a wall: the path comes back by itself
  document.body.append(box);
  requestAnimationFrame(() => box.classList.add('on'));
}
/** B1 (alpha): an opened stone card is brought fully into view (below the sticky header), scrolling as little as possible. */
function showCard(card) {
  if (!card) return;
  clearTimeout(arrive.t);
  const r = card.getBoundingClientRect(), head = $('#screenMap .pm-head')?.getBoundingClientRect().bottom || 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dy = 0;
  if (r.bottom > innerHeight - 8) dy = r.bottom - innerHeight + 16;
  if (r.top + -dy < head + 8) dy = r.top - head - 12;
  if (Math.abs(dy) > 1) window.scrollTo({ top: Math.max(0, window.scrollY + dy), behavior: reduce || FAST ? 'auto' : 'smooth' });
}
/** Runs `go` after the header has been seen open (1.5 s); a tap or a scroll of her own first cancels it. */
function arrive(go) {
  const cancel = () => { clearTimeout(arrive.t); off(); };
  const off = () => ['pointerdown', 'wheel', 'touchmove', 'keydown'].forEach(e => window.removeEventListener(e, cancel, true));
  ['pointerdown', 'wheel', 'touchmove', 'keydown'].forEach(e => window.addEventListener(e, cancel, { capture: true, passive: true }));
  arrive.t = setTimeout(() => { off(); if (document.body.dataset.pscreen === 'screenMap') go(); }, FAST ? 0 : 1500);
}
/** The map's header stays on top (sticky) and turns compact once the path scrolls (UX r3 plan, item 1). Its lost
 * height goes into its bottom margin, so the path does not jump while it shrinks. */
function stickHead() {
  const head = $('#screenMap .pm-head'); if (!head) return;
  const stuck = document.body.dataset.pscreen === 'screenMap' && window.scrollY > 8;
  if (stuck === head.classList.contains('is-stuck')) return;
  const before = head.offsetHeight;
  head.classList.toggle('is-stuck', stuck);
  head.style.marginBottom = stuck ? (14 + before - head.offsetHeight) + 'px' : '';
}
addEventListener('scroll', stickHead, { passive: true });
let atlasOrigin;
function openAtlas(origin = atlasOrigin) {
  if (!store.profile) return home();
  atlasOrigin = origin;
  stop();
  clearTimeout(arrive.t);
  show('screenAtlas');
  $('#atlasBack').onclick = () => origin === 'screenRoom' ? room() : openMap(mapWorld);
  const chapters = chapterModel(content, store.profile, { next: store.nextDay() });
  drawAtlas($('#screenAtlas'), chapters, day => {
    const group = pathModel().find(w => w.stones.some(stone => stone.day === day));
    if (group?.open) openMap(group.n, { focus: day });
  }, () => sfx.fanfare());
}

function openWorlds() {
  run = null; stop();
  const model = pathModel(), w = currentWorld(model), p = store.profile;
  paint('#screenWorlds', w.habitat);
  $('#worldsCount').textContent = `${Math.min(100, Object.keys(p.done).length)} / 100 missions`;
  const blocked = continueBlocked();
  $('#worldsContinue').classList.toggle('asleep', blocked);
  $('#worldsContinue .p-gold-dot').innerHTML = icon(blocked ? 'moon' : 'next');
  renderWorlds($('#worldsList'), model, { onWorld: n => openMap(n) });
  pathLabels();
  show('screenWorlds');
}
window.addEventListener('resize', () => {
  // phone ↔ tablet: the stones swing differently and the cards come and go
  const phone = isPhone();
  if (phone === drawMap.phone) return;
  drawMap.phone = phone;
  if (mapWorld && document.body.dataset.pscreen === 'screenMap') { drawMap(mapWorld); requestAnimationFrame(() => mapView?.centre()); }
});
drawMap.phone = innerWidth < 700;

/** Keeps on the device (offline) the clips of the current session first, then of every mission up to a little
 * ahead of the child: the next one, what the workshops may revise, and the earlier words sessions borrow. */
let keeping = Promise.resolve(null);
function keepAhead(first = []) {
  const p = store.profile; if (!p || FAST) return keeping;
  const next = store.nextDay(), reached = Math.max(0, ...Object.keys(p.done).map(Number));
  const upTo = Math.min(100, Math.max(next + 1, reached + 5, 12));
  const keys = new Set([...first, ...missionNeeds(content, next), ...Object.values(content.prompts)]);
  content.missions.slice(0, upTo).forEach(x => keysIn(x, keys));
  // I2: the voices of the albums she can open (pages open with their episodes: captions, short tellings, the moral)
  albums(content, p).filter(a => a.readable).forEach(a => albumKeys(a.fable).forEach(k => keys.add(k)));
  Object.values(content.graphemes).forEach(g => { if (g.s && g.day <= upTo) keys.add(g.s); });
  // then the pictures of the albums she has opened and the thumbnails of the chapters she has reached (not installed)
  // UI F1: and the album page (and a new fable's cover) the next mission shows during its story
  const pages = [fablePage({ day: next }, 'story'), fablePage({ day: next }, 'hook')].filter(Boolean).flatMap(a => [a.bg, a.fg]);
  keeping = keepVoices(clipFiles(keys)).then(async r => {
    await keepVoices([...albumFilesToKeep(content, p, { next }), ...pages]);
    // B1 (parent test B): then every clip of La roue des trésors (about 6 MB, 326 files; too big for the installed list)
    await keepTrainingVoices();
    return r;
  });
  return keeping;
}
/** The parents' offline section: the roue's voice files (loads its lists when needed). */
const roueVoices = { files: async () => { trainingData = trainingData || await loadTraining(); return clipFiles(trainingKeys(trainingData)); } };
/** Every clip La roue des trésors can say: its nine lists, its lines, the praise and « Regarde, c'est celui-là ». */
function trainingKeys(data) {
  return new Set([...(data?.keys || []), ...Object.values(data?.lines || {}), data?.menu, data?.mot, ...content.positive, content.prompts.show].filter(k => typeof k === 'string'));
}
/** B1: the roue's voices are kept on the device as the missions' are (once the worker is in control), so the whole
 * roue plays offline after one visit online. Never blocks anything; a failure is retried at the next visit. */
async function keepTrainingVoices() {
  if (FAST || navigator.onLine === false) return null;
  try { trainingData = trainingData || await loadTraining(); } catch (e) { return null; }
  return keepVoices(clipFiles(trainingKeys(trainingData)));
}
/** Offline only: the roue's clips kept on this device (null online: everything recorded can be fetched). A list item
 * whose clips are not kept is left out of the round, so an offline round never opens on « pas de son » (B1). */
let trainingKept = null;
addEventListener('online', () => { trainingKept = null; });
async function trainingKeptKeys() {
  if (navigator.onLine !== false || typeof caches === 'undefined' || !trainingData) return null;
  const keys = [...trainingKeys(trainingData)];
  try {
    const kept = await Promise.all(keys.map(k => { const [file] = clipFiles([k]); return file ? caches.match(new URL(file, location.href).href) : null; }));
    return new Set(keys.filter((k, i) => kept[i]));
  } catch (e) { return null; }
}

function homeReviews(profile) {
  const list = $('#homeReviews');
  const chapters = recentReviews(profile, chapterModel(content, profile));
  $('#reviewsTitle').hidden = list.hidden = !chapters.length;
  list.replaceChildren(...chapters.map(c => {
    const b = el('button', 'review-book', `
      <img alt="" src="${esc(c.thumbs[0])}">
      <span class="review-number"><span class="p-sr">Fable </span>${c.n}</span>
      <span class="review-name">${esc(c.name)}${icon('play')}</span>`);
    b.type = 'button';
    b.dataset.unit = c.n;
    b.addEventListener('click', once(() => chooseUnitWorld(c.n)));
    return b;
  }));
}

// The snack is a short home-screen interaction. No currency or profile data.
function snackMenu(open) {
  $('#snacks').hidden = !open;
  $('#petPaillette').setAttribute('aria-expanded', String(open));
}

let snackTurn = 0;
function snackBurst(pet, crumbs, carrot) {
  const colors = crumbs ? [carrot ? '#ff942b' : '#ff5269', '#ffedb9'] : ['#ff588c', '#ffc533', '#44dbce', '#ab7cff'];
  const count = crumbs ? 5 : 14;
  for (let i = 0; i < count; i++) {
    const bit = el('span', crumbs ? 'snack-crumb' : 'snack-star', crumbs ? '' : i % 3 ? '✦' : '♥');
    bit.setAttribute('aria-hidden', 'true');
    bit.style.color = colors[i % colors.length];
    pet.append(bit);
    const angle = crumbs ? i * .65 : i * 2.4;
    const radius = crumbs ? 24 + i * 3 : pet.clientWidth * (.19 + (i % 5) * .045);
    const x = Math.cos(angle) * radius, y = Math.sin(angle) * radius;
    const anim = bit.animate([
      { transform: 'scale(.2)' },
      { transform: `translate(${x}px,${y - 16}px) rotate(25deg)`, opacity: 1, offset: .62 },
      { transform: `translate(${x * 1.15}px,${y + (crumbs ? 14 : -36)}px) rotate(65deg) scale(.5)`, opacity: 0 }
    ], { duration: crumbs ? 350 : 780 + i * 34, easing: 'ease-out' });
    anim.onfinish = () => bit.remove();
  }
}

function bindSnacks() {
  const registered = registerClips({ 'snack:merci': 'paillette-merci-lena-jessica.mp3' });
  const pet = $('#petPaillette'), tray = $('#snacks'), hero = pet.querySelector('img');
  let eating = false;
  pet.onclick = () => {
    if (hero.classList.contains('p-asleep')) return welcome();
    if (!eating) {
      snackMenu(tray.hidden);
      if (!tray.hidden) registered.then(() => preload(['snack:merci']));
    }
  };
  document.addEventListener('pointerdown', e => {
    if (!tray.hidden && !$('#mascot').contains(e.target)) snackMenu(false);
  });
  $('#mascot').onkeydown = e => {
    if (e.key === 'Escape') { snackMenu(false); pet.focus(); }
  };
  for (const button of tray.children) button.onclick = async () => {
    if (eating || tray.hidden) return;
    eating = true;
    const turn = snackTurn;
    const carrot = button.dataset.snack === 'carotte';
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rect = button.getBoundingClientRect(), box = pet.getBoundingClientRect();
    const food = button.querySelector('svg').cloneNode(true);
    food.classList.add('snack-bite');
    pet.append(food);
    const dx = rect.left + rect.width / 2 - (box.left + box.width * .91);
    const dy = rect.top + rect.height / 2 - (box.top + box.height * .44);
    snackMenu(false);
    pet.focus({ preventScroll: true });
    stop();
    hero.classList.remove('talking');
    const reply = $('#snackReply');
    const active = () => turn === snackTurn && document.body.dataset.pscreen === 'screenHome';
    try {
      if (!still) {
        sfx.hop();
        food.animate([
          { transform: `translate(${dx}px,${dy}px) rotate(-35deg)` },
          { transform: `translate(${dx * .38}px,${Math.min(dy, 0) - 30}px) rotate(${carrot ? 55 : 165}deg) scale(1.25)` },
          { transform: `rotate(${carrot ? -20 : 360}deg)` }
        ], { duration: 520, easing: 'ease-in-out', fill: 'forwards' });
      }
      await wait(520);
      const bites = carrot ? 3 : 2;
      for (let i = 0; i < bites; i++) {
        if (!active()) return;
        sfx.nibble(i);
        if (!still) {
          hero.animate([{ transform: 'none' }, { transform: 'rotate(3deg) scale(1.03,.96)' }, { transform: 'none' }], 235);
          food.style.scale = String(1 - (i + 1) / bites);
          snackBurst(pet, true, carrot);
        }
        await wait(255);
      }
      food.remove();
      if (!active()) return;
      reply.textContent = 'Merci, Léna !';
      reply.classList.remove('p-sr');
      $('#snackHeart').hidden = false;
      if (!still) {
        snackBurst(pet, false);
        hero.animate(['none', 'scale(1.08,.88)', 'translateY(-15%) rotate(-7deg)', 'scale(1.04,.94)', 'translateY(-7%) rotate(4deg)', 'none']
          .map(transform => ({ transform, easing: 'ease-in-out' })), 1050);
      }
      sfx.sparkle();
      await wait(430);
      if (active()) await Promise.all([say(['snack:merci']), wait(1550)]);
    } finally {
      food.remove();
      reply.classList.add('p-sr');
      reply.textContent = '';
      $('#snackHeart').hidden = true;
      eating = false;
    }
  };
}

function welcome() {
  const hero = $('#screenHome .p-hero-art');
  if (hero.classList.contains('p-asleep')) return speak([content.prompts.sleep]);
  hero.classList.add('talking');
  speak([content.prompts.welcome]).then(() => hero.classList.remove('talking'));
  store.update(p => { p.welcomed = true; });
}

/** Her stars of two weeks, Monday to Sunday (UX r5 plan, item 9): a drawn star on each day a mission was won, a
 * small dot on the days to come, today ringed. No number, no text for her. */
function calendar(box, p) {
  box.replaceChildren();
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const won = new Set(Object.values(p.done).filter(x => x && !x.placed && x.at).map(x => x.played || dayKey(new Date(x.at))));
  const monday = new Date(today); monday.setDate(today.getDate() - ((today.getDay() + 6) % 7) - 7);
  const tk = dayKey(today);
  for (let i = 0; i < 14; i++) {
    const day = new Date(monday); day.setDate(monday.getDate() + i);
    const k = dayKey(day), future = k > tk, star = won.has(k), played = (p.minutes[k] || 0) > 0;
    const c = el('span', 'cal' + (star ? ' on' : played ? ' played' : '') + (k === tk ? ' today' : '') + (future ? ' future' : ''), star ? icon('star') : future ? '<i class="cal-dot"></i>' : '');
    c.title = k; box.append(c);
  }
}

/** Can mission d be started from here (the next one, or one already done, and fully voiced)? */
function playable(d) {
  const p = store.profile;
  return !!p && (ALL || ((!!p.done[d] || d === store.nextDay()) && (testOn || dayVoiced(d))));
}

/* ---------- mission flow ---------- */
function previousNew(d) {
  for (let x = d - 1; x >= 1; x--) { const m = mission(x); if (m.kind === 'NEW' && m.new && content.skills[m.new]) return m.new; }
  return null;
}

function startNext() {
  const p = store.profile;
  // B1 (alpha): an older engine's slot, or a broken one (no session, no steps), is started again instead of resumed
  if (p.current && (p.current.v !== SESSION_VERSION || !playableSlot(p.current))) store.update(q => { q.current = null; });
  else if (p.current && !p.current.finished) return resume();
  startMission(store.nextDay());
}

function startMission(day) {
  const p = store.profile, m = mission(day);
  // gate: a new correspondence waits until the previous one is secure (at most two short trainings in a row)
  const prev = previousNew(day);
  if (!ALL && m.kind === 'NEW' && prev && !p.done[day] && !gateOpen(p.skills[prev]) && p.remediations < 2) {
    const g = content.graphemes[prev]?.g || prev;
    // m3 (parent test A): the grown-up beside her is told why the day's mission waits (poster, ending, parents' area)
    store.update(q => { q.remediations++; q.flags.push({ at: Date.now(), kind: 'remedial', text: `Mission ${day} : avant son nouveau son, le jeu a d’abord proposé un petit entraînement sur « ${g} », encore hésitant dans ses dernières réponses. Après son « Bravo ! », ▶ ramène au chemin, où la mission ${day} l’attend.` }); });
    const session = buildRemedial(content, day, p, prev, newSeed());
    session.remedialFor = { day, g };
    return begin(session, 'ui_remedial');
  }
  if (m.kind === 'NEW' && prev && !gateOpen(p.skills[prev]) && p.remediations >= 2)
    store.update(q => { if (!q.flags.some(f => f.skill === prev)) q.flags.push({ at: Date.now(), skill: prev, text: `Le son « ${content.graphemes[prev]?.g || prev} » reste fragile après deux entraînements : prenez 2 minutes avec l’activité « À la maison ».` }); });
  const card = Object.values(content.graphemes).find(c => c.skill === m.new);
  const testOut = !!card && p.settings.school.includes(card.g) && !p.done[day];
  begin(buildMission(content, day, p, { seed: newSeed(), testOut }));
}


/** A saved slot that can be resumed: a session with steps, its index inside them (B1: `session: null` threw at every ▶). */
const playableSlot = c => !!(c && c.session && Array.isArray(c.session.steps) && c.session.steps.length && Number.isInteger(c.index) && c.index >= 0 && c.index <= c.session.steps.length);
/** Workshops have their own slot: opening one never replaces a half-finished mission. */
const slotOf = session => (session.kind === 'TRAINING' ? 'training' : session.kind === 'WORKSHOP' ? 'workshop' : session.kind === 'REVISION' ? 'revision' : 'current');

/* ---------- revisions (owner, 2 Dec): two short exercises per mission turn its stone green ---------- */
/** Can the revisions of mission d be played now: the mission done (any stone in test mode), its voices there, today's
 * minutes not used up (revisions are short and stay open after today's mission, but they are play time). */
function revisable(d) {
  const p = store.profile;
  return !!p && (ALL || mapOpen() || (!!p.done[d] && (testOn || dayVoiced(d))));
}
/** The next revision of mission `day` (or revision `n`): a half-done one of that mission is resumed where she left. */
function startRevision(day, n = null) {
  const p = store.profile;
  if (!p || !revisable(day)) return sfx.boing();
  if (!ALL && store.revisionResting()) return speak([content.prompts.sleep]);
  const k = n || nextRevision(p, day), saved = p.revision;
  if (saved && saved.v === SESSION_VERSION && playableSlot(saved) && saved.session.day === day && saved.session.rev === k && !saved.finished) return enterMission(saved, 'ui_resume');
  begin(buildRevision(content, day, k, p, { seed: newSeed() }));
}

/** `notice`: the name of a spoken prompt (« ui_resume »…), shown and said when the mission opens. */
function begin(session, notice) {
  session = lightenReading(content, session);
  // last line of the voice guard: the session as built (with the words it borrows) must be fully voiced
  const cov = coverage(sessionKeys(session));
  if (cov.missing.length && !testOn) {
    logDiag(`voix manquantes (${cov.missing.length}) : ${cov.missing.slice(0, 3).join(', ')}`, { step: `${session.day}-start` });
    home();
    $('#homeAudio').hidden = false;
    $('#homeAudio').textContent = `Pour les parents : ${cov.missing.length} voix ne sont pas encore enregistrées pour ${session.kind === 'WORKSHOP' ? 'cet atelier' : 'cette mission'}. Elle s’ouvrira dès qu’elles seront ajoutées au jeu.`;
    return;
  }
  const id = 'S' + Date.now().toString(36);
  begins++;
  // UI F1: the told layer the mission started with (the fables; an older save has none, or « paillette »: syncToldLayer)
  if (!session.stories) session.stories = 'fables';
  session.shortEdition = true;
  const cur = { session, index: 0, results: {}, sessionId: id, startedAt: Date.now(), v: SESSION_VERSION };
  // Fables F1 (teacher r1 P1-4): back after two days or more, the previous episode is heard again before the title
  const recap = recapNow(session);
  if (recap) cur.recap = recap;
  const slot = slotOf(session);
  // « Entraînement » is never saved: a free round is not resumed (alpha r2 bug 4: no stale slot in her save)
  if (slot !== 'training') store.update(p => { p[slot] = cur; });
  enterMission(cur, notice);
  keepAhead([...sessionKeys(session)]);
}
function resume() { enterMission(store.profile.current, 'ui_resume'); }

/** Notices are said, not only written: she cannot read them (UX W5). */
function enterMission(cur, notice) {
  cur.session = lightenReading(content, cur.session);
  setPaused(false);
  resetFailures();
  run = { ...cur, slot: slotOf(cur.session), crystals: cur.crystals || 0, tickAt: Date.now(), tries: 0, assisted: false, lastStop: null, locked: false };
  // « La roue des trésors » (owner, 5 Dec): the online adventure, in her chosen world (or the next one after the last
  // worlds crossed, like the online game)
  if (cur.session.kind === 'TRAINING') { run.adv = createRound(cur.session.steps.length); run.theme = cur.session.theme ?? worldMemory.start; }
  show('screenMission');
  const d = cur.session.day, m = d ? mission(d) : null;
  const ws = WORKSHOPS.find(w => w.id === cur.session.workshop);
  renderer.reset();
  hud();
  // the scene stays alive during the opening: its camera settles on Paillette before anything stands still
  calm = false;
  $('#posterTitle').textContent = m && cur.session.kind !== 'REMEDIAL' ? m.title : ws ? ws.title : cur.session.kind === 'TRAINING' ? cur.session.title : '';
  const rf = cur.session.kind === 'REMEDIAL' ? cur.session.remedialFor : null;
  $('#posterNote').hidden = !rf;
  $('#posterNote').textContent = rf ? `Pour les parents : un petit entraînement sur « ${rf.g} » d’abord, puis la mission ${rf.day}.` : '';
  const place = run.adv ? { habitat: (PAINTED_WORLDS[run.theme] || PAINTED_WORLDS[0]).habitat } : sceneOf(d || Math.min(100, store.nextDay() || 1));
  mountWorld(place.habitat);
  ambience.mission(run, place);
  // review E1 (C15): a revision opens on its world's Lumis (« Les Lumis de la prairie veulent rejouer avec toi ! ») and
  // how many turns are left before the stone is green; never « atelier » nor « réviser »
  const title = cur.session.kind === 'REMEDIAL' ? null : cur.session.kind === 'TRAINING' ? (cur.index === 0 ? cur.session.opening : null) : cur.session.kind === 'REVISION' ? (cur.index === 0 ? revisionOpening(cur.session.day) : null)
    : m && cur.index === 0 ? m.titleAudio : (ws && cur.index === 0 ? content.prompts.workshop : null);
  const told = notice ? tell(notice) : null;
  opening(run, told ? [told, 300, title] : title, cur.index === 0 ? cur.recap || null : null);
}

/** Fables F1: the recap of a fable mission's first play after two days away (fables.js recapFor): the intro
 * (prompts.fable_recap, optional) and the previous episode's own clip, only when both can be played. */
function recapNow(session) {
  if (!session?.day || ['REVISION', 'WORKSHOP', 'REMEDIAL'].includes(session.kind)) return null;
  let r = null;
  try { r = recapFor(content, store.profile, session.day); } catch (e) { return null; }
  if (!r || !r.intro) return null;
  const files = usableFiles();
  if (!files.has(r.intro) || !files.has(r.tale)) return null;
  const f = (content.fables || []).find(x => x.id === mission(session.day)?.fable);
  const page = f?.album?.pages?.find(p => (p.episodes || []).includes(r.day));
  const art = page && (f.art || artOf(content, f.id))?.pages?.[page.art];
  return { day: r.day, clips: r.clips, art: art ? { bg: art.bg, x: art.x, fg: art.fg } : null };
}
/** The recap's picture: the previous episode's album page, in the Grand Livre's frame (the same look as steps.js). */
function recapPage(art) {
  if (!art) return null;
  const box = el('figure', 'p-gl-page p-recap-page', `<span class="p-gl-sheet"><img class="p-gl-bg" src="${esc(art.bg)}" alt="" style="object-position:${Number(art.x) || 50}% 55%" decoding="async">`
    + `<img class="p-gl-fg" src="${esc(art.fg)}" alt="" decoding="async"></span><span class="p-recap-ribbon">La dernière fois…</span>`);
  box.setAttribute('aria-hidden', 'true');
  box.querySelectorAll('img').forEach(img => img.addEventListener('error', () => box.remove(), { once: true }));
  $('#screenMission').append(box);
  keepPlaced(box);   // round 2: never over a door either (gl-page.js)
  requestAnimationFrame(() => box.classList.add('on'));
  return { el: box, hide() { box.classList.remove('on'); box.classList.add('gone'); setTimeout(() => box.remove(), 320); } };
}

/** Review E1 (C15): the opening lines of a revision: its world's Lumis, then the turns left (none once it is green). */
function revisionOpening(day) {
  const p = store.profile, w = worldOf(day)?.n || 1, done = revCount(p, day);
  const left = isGreen(p, day) ? null : done === 0 ? content.prompts.rev_two : content.prompts.rev_one;
  // Fables F1: a fable's revision opens on its own page (fables.js fableRevision), else on its world's Lumis
  const open = fableRevision(content, day)?.open || content.prompts['rev_w' + w];
  return left ? [open, 300, left] : [open];
}

/** Every mission (and every resume) opens on the world: the title is heard (no stop card, no spoken stop label) while
 * the painted world loads, at most 2.5 s, then the first item comes (her first tap is possible ≤ 6 s after ▶). */
const OPENING_WORLD_WAIT = 2500, OPENING_TITLE_WAIT = 3000;
async function opening(token, title, recap = null) {
  const step = run.session.steps[run.index];
  if (!step) return renderStep();
  renderer.clear(); $('#btnHelp').hidden = true; panelState();
  // Fables F1: the recap (previous episode) comes before the title and is heard to its end; a tap on its page skips it
  const lines = recap ? [...recap.clips, 600, title] : [title];
  run.handlers = { replay: () => speak(lines) };
  run.walking = true;
  const t0 = Date.now();
  const page = recap ? recapPage(recap.art) : null;
  let skipped = false;
  const said = title || recap ? speak(lines) : Promise.resolve(true);
  if (page) page.el.addEventListener('click', () => { skipped = true; page.hide(); speak([title]); }, { once: true });
  while (!FAST && !sceneHere() && Date.now() - t0 < OPENING_WORLD_WAIT) await wait(100);
  if (recap) {
    await said;
    while (skipped && isTalking() && alive(token)) await wait(100);
  }
  else await Promise.race([said, wait(FAST ? 0 : Math.max(0, OPENING_TITLE_WAIT - (Date.now() - t0)))]);
  page?.hide();
  if (recap && alive(token)) store.update(p => { if (p[run.slot]?.sessionId === run.sessionId) p[run.slot].recap = null; });
  await whenRunning();
  if (!alive(token)) return;
  run.walking = false;
  run.lastStop = step.stop;
  renderStep();
}

/** The family wheel's button: a small drawn wheel that turns slowly (no text for the child). */
const WHEEL_ICON = '<svg viewBox="0 0 64 64" class="p-ico"><g class="p-spin-disc"><circle cx="32" cy="32" r="26" fill="#fff" stroke="#c96b80" stroke-width="3"/>'
  + ['#f59ab8', '#ffd25e', '#8cc0e8', '#a6dcb6', '#c9a2ef', '#f7b27a'].map((c, i) => { const a = i * Math.PI / 3, b = (i + 1) * Math.PI / 3; return `<path d="M32 32L${(32 + 24 * Math.sin(a)).toFixed(1)} ${(32 - 24 * Math.cos(a)).toFixed(1)}A24 24 0 0 1 ${(32 + 24 * Math.sin(b)).toFixed(1)} ${(32 - 24 * Math.cos(b)).toFixed(1)}Z" fill="${c}"/>`; }).join('')
  + '<circle cx="32" cy="32" r="5" fill="#fff" stroke="#c96b80" stroke-width="2"/></g><path d="M32 2l6 9h-12Z" fill="#5b3f73"/></svg>';
const STORYBOOK = { meadow: 'meadow.webp', forest: 'forest.webp', jungle: 'jungle.webp', beach: 'beach.webp', ice: 'ice.webp', peluches: 'peluches.webp', fairy: 'fairy.webp' };
/* UX r5 plan, item 4: while a world loads, the child never sees the previous world (nor a white veil): the poster
 * shows the new world's painting, the painted Paillette and duckling and the mission's title; it fades out (300 ms)
 * once the live scene of that world is in place. */
let sceneHabitat = null, wantHabitat = null;
const sceneHere = () => $('#pWorld').classList.contains('pilot-world-static') || (worldReady && sceneHabitat === wantHabitat);
function poster(on) {
  const box = $('#pPoster'); clearTimeout(poster.t);
  if (on) { box.hidden = false; box.classList.remove('gone'); return; }
  if (box.hidden) return;
  box.classList.add('gone'); poster.t = setTimeout(() => { box.hidden = true; box.classList.remove('gone'); }, FAST ? 320 : 780);
}
function mountWorld(habitat) {
  const painting = `url("${new URL(`assets/storybook/${habitat === 'reef' ? 'beach.webp' : habitat === 'candy' ? habitat + '.webp' : STORYBOOK[habitat] || 'meadow.webp'}`, location.href).href}")`;
  // the world's painting shows at once and stays if the live scene cannot load; the scene covers it when painted
  $('#pWorld').style.background = `#cfe3d6 ${painting} center/cover no-repeat`;
  $('#pPoster').style.setProperty('--poster', painting);
  wantHabitat = habitat;
  poster(!sceneHere());
  if (NOWORLD) { $('#pWorld').classList.add('pilot-world-static'); poster(false); return; }
  const target = HABITAT_ID[habitat] ?? 0;
  const track = worldTrack();
  if (world) { world.reset(track.length, target, track.at); world.setPaused(false); if (sceneHere()) poster(false); return; }
  const host = $('#pWorld');
  import('../meadow/world.js?v=roue-2').then(({ createWorld }) => {
    if (world) return;
    world = createWorld(host, {
      initial: target,
      onReady() { const t = run?.adv ? worldTrack() : track; worldReady = true; world.reset(t.length, HABITAT_ID[wantHabitat] ?? target, t.at); world.setPaused(paused); if (sceneHabitat === wantHabitat) sceneArrived(); },
      onBiome(b) {
        sceneHabitat = b.habitat;
        // « La roue des trésors »: the world changes during the round (manual choice)
        if (run?.adv && document.body.dataset.pscreen === 'screenMission') { wantHabitat = b.habitat; trainingBiome(b); }
        if (worldReady && b.habitat === wantHabitat) sceneArrived();
      },
      onError() { host.classList.add('pilot-world-static'); poster(false); }
    });
  }).catch(() => { host.classList.add('pilot-world-static'); poster(false); });
}
/** Where Paillette stands on the scene's road: a mission walks between its stops; a « roue des trésors » round walks
 * one step per crystal, twenty in all (the online adventure). */
function worldTrack() {
  if (run?.adv) return { length: run.adv.total, at: run.adv.index };
  return { length: STOPS.length + 1, at: Math.max(0, STOPS.indexOf(run?.session.steps[run.index]?.stop ?? 'warm')) };
}
/** The live scene of today's world is in place: the poster fades, and a question already on cards (the scene was
 * not there to hold doors) moves onto the doors. */
function sceneArrived() {
  // the scene's own loading veil (« Paillette prépare ses pinceaux… ») is never shown here: the poster stands for it
  try { $('#pWorld').querySelectorAll('iframe').forEach(f => { const v = f.contentDocument?.getElementById('load'); if (v) v.style.display = 'none'; }); } catch (e) { /* not reachable */ }
  poster(false);
  if (!run || document.body.dataset.pscreen !== 'screenMission') return;
  if (!paused) world?.setPaused(false);
  if (run.walking || run.locked) return;
  const cards = [...document.querySelectorAll('#pChoices .p-choice')];
  if (cards.length && !world.forked) offerDoors(cards); else sceneCalm(calm);
}
/** UX r5 plan, item 14: the live world (≈ 38 000 nodes and its textures) is let go when she opens the books, the
 * bedroom or the parents' area, or after five minutes away from the missions; the next mission builds it again. */
let releaseTimer = 0;
const RELEASE_AFTER = QS.has('debug') && Number(QS.get('release')) > 0 ? Number(QS.get('release')) : 5 * 60 * 1000;  // ?debug&release=ms: tests only
function armRelease() { clearTimeout(releaseTimer); if (world) releaseTimer = setTimeout(releaseWorld, RELEASE_AFTER); }
function releaseWorld() {
  clearTimeout(releaseTimer);
  if (!world || document.body.dataset.pscreen === 'screenMission') return;
  try { world.destroy(); } catch (e) { logDiag('monde libéré : ' + (e.message || e), where()); }
  world = null; worldReady = false; sceneHabitat = null;
}

/** The painted world stands still while an item is answered in the panel (building, reading, cards): its animation
 * only runs for walks and door questions, so a slow tablet spends its frames on her taps. It stops 1.2 s later, once
 * the camera has settled (a scene frozen mid-move kept Paillette half out of the frame on phones: UX r5, item 4). */
let calm = false, calmTimer = 0;
function sceneCalm(on) {
  calm = !!on; clearTimeout(calmTimer);
  if (!world || !worldReady || paused) return;
  if (!calm) { world.setPaused(false); return; }
  calmTimer = setTimeout(() => { if (calm && !paused && world && document.body.dataset.pscreen === 'screenMission') world.setPaused(true); }, FAST ? 0 : 1200);
}
function offerDoors(buttons) {
  const step = run?.session.steps[run.index];
  // under 600 px a rebus (F8P) is three stacked cards at the top, where the signs would hang (item 11)
  const top = buttons.length > 0 && trayCards(step, innerWidth);
  document.body.classList.toggle('p-top-cards', top);
  document.body.classList.toggle('p-has-cards', buttons.length > 0 && !top);
  // the sizes also serve the panel's cards (round 2: three written words always fit their cards)
  if (buttons.length) signSizes(buttons);
  if (!worldReady || !world || !sceneHere()) { if (!run?.walking) calm = true; return false; }
  const doors = doorsFor(step, innerWidth, innerHeight) && buttons.length > 0;

  // pictures on the door leaves (the story's answers): Paillette's « ? » moves to the left of her head (item 13);
  // on portrait phones it sits a little lower and to the left, clear of the third door (UX r5 plan, item 5)
  document.body.dataset.forkBubble = doors && buttons.some(b => b.classList.contains('p-voice') && b.querySelector('.p-emoji')) ? 'left' : doors && innerWidth < 600 && innerHeight > innerWidth ? 'low' : '';
  const placed = world.placeChoices(doors ? buttons : []);
  document.body.classList.toggle('p-has-cards', buttons.length > 0 && !placed && !top);
  // the hook keeps the world alive: its camera settles on Paillette (a still scene keeps the framing of its first frame)
  if (!run?.walking) sceneCalm(!placed && step?.fmt !== 'HOOK');
  requestAnimationFrame(panelState);
  return placed;
}
/** Door signs (UX r1 plan, item 9): letters as big as the sign allows (≈ 52 px on a tablet, 42 px on a phone), words
 * and several pictures shrink to the sign's width instead of overflowing it. CSS reads --sign-n (characters, a
 * picture counting for two) and --pics (pictures side by side). Presentation only. */
const graphemes = t => (Intl.Segmenter ? [...new Intl.Segmenter('fr', { granularity: 'grapheme' }).segment(t)].length : [...t].length);
function signSizes(buttons) {
  // one size for the whole crossroads: the three signs read alike, so only their content differs (UX r3 plan, item 13)
  const sizes = buttons.map(b => {
    // a picture's word counts where the sign shows it (round 2, « Où entends-tu… »: not on an upright phone's doors)
    const label = b.querySelector('.p-label, .p-opt-label')?.textContent || (innerWidth >= 600 ? b.querySelector('.p-cap')?.textContent : '') || '';
    const pics = b.querySelector('.p-emoji') ? graphemes(b.querySelector('.p-emoji').textContent) : 0;
    return { n: Math.max(1, graphemes(label) + pics * 2), pics: Math.max(1, pics) };
  });
  const n = Math.max(1, ...sizes.map(x => x.n)), pics = Math.max(1, ...sizes.map(x => x.pics));
  for (const b of buttons) { b.style.setProperty('--sign-n', n); b.style.setProperty('--pics', pics); b.style.removeProperty('--sign-k'); }
  signGuard.buttons = buttons;
  requestAnimationFrame(() => fitSigns(buttons));
}
/** m (parent test B, 390×844: « crocodile » at 18 px): the CSS sizes a word for an average letter (0.5 em, Andika bold);
 * a word of wide letters (« mm ») that would still overflow its sign is shrunk here, all signs alike (--sign-k). */
const signGuard = { buttons: [] };
function fitSigns(buttons) {
  if (!buttons.length || !buttons[0].isConnected) return;
  buttons.forEach(b => b.style.removeProperty('--sign-k'));
  const k = Math.min(1, ...buttons.map(b => {
    const l = b.querySelector('.p-label, .p-opt-label');
    if (!l || !b.hasAttribute('data-road-door')) return 1;
    const cs = getComputedStyle(b), room = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2;
    return room > 0 && l.scrollWidth > room ? room / l.scrollWidth : 1;
  }));
  if (k < 1) buttons.forEach(b => b.style.setProperty('--sign-k', (k * 0.98).toFixed(3)));
}
addEventListener('resize', () => requestAnimationFrame(() => fitSigns(signGuard.buttons)));
/** The bottom panel only shows when it holds something for her (a word, a picture, cards, tiles, an arrow); the
 * bulb is a round button of its own (UX r1 plan, item 9). */
function panelState() {
  const panel = $('#pPanel'); if (!panel) return;
  const doors = document.body.classList.contains('road-choices');
  // the story's small Paillette is not something for her when the doors carry the answers (UX r3 plan, item 13)
  // m1 (parent test A): a card and ▶ still waiting for their bridge line (p-later) are not there yet: no empty panel
  const items = [...panel.querySelectorAll('#pStim > *, #pChoices > *, #pActions > *')].filter(n => !n.hasAttribute('data-road-door') && !n.classList.contains('p-later') && !(doors && n.classList.contains('p-story')));
  document.body.classList.toggle('p-panel-empty', !items.length);
  // nothing but the gold ▶ (the hook, an explanation without a letter): no panel, the ▶ floats alone (items 9, 11)
  document.body.classList.toggle('p-panel-solo', items.length === 1 && items[0].classList.contains('p-arrow'));
}
if (window.MutationObserver) new window.MutationObserver(() => requestAnimationFrame(panelState)).observe(document.getElementById('pPanel'), { childList: true, subtree: true, attributes: true, attributeFilter: ['data-road-door', 'class'] });

/** The mission's crystals, grouped by stop like the first curriculum's « cristaux du voyage » (UX r1 plan, item 8):
 * each stop has its drawn picture (today's in full size on a pink disc, the past ones ticked) and one small diamond
 * per scored question, filled when she found it at the first try. No text, no number. */
function hud() {
  $('#screenMission').classList.toggle('tr-round', !!run.adv);
  if (run.adv) return hudTraining();
  $('#btnWorld').hidden = true; $('#pauseWorld').hidden = true;
  const steps = run.session.steps, step = steps[run.index];
  const box = $('#mStops');
  const stopsHere = STOPS.filter(s => steps.some(x => x.stop === s));
  const at = step ? stopsHere.indexOf(step.stop) : stopsHere.length;
  const key = stopsHere.join() + '|' + at;
  box.classList.remove('tr-hud');
  if (box.dataset.key !== key) {
    box.dataset.key = key;
    box.replaceChildren(...stopsHere.map((s, i) => {
      const g = el('span', 'stop' + (i === at ? ' cur' : '') + (i < at ? ' past' : '') + (i === at - 1 && box.dataset.ready ? ' cheer' : ''),
        `<i class="stop-ico">${icon(STOP_PICTURES[s])}<b class="stop-ok">${icon('check')}</b></i><span class="gems"></span><span class="gbar"><i></i></span>`);
      g.setAttribute('aria-label', STOP_LABELS[s]); g.dataset.stop = s;
      return g;
    }));
  }
  for (const g of box.children) {
    const scored = steps.filter(x => x.stop === g.dataset.stop && x.scored);
    const gems = g.querySelector('.gems');
    if (gems.children.length !== scored.length) gems.replaceChildren(...scored.map(() => el('b', 'gem')));
    let lit = 0;
    scored.forEach((x, i) => {
      const r = run.results[x.id], on = !!(r && r.ok && !r.assisted), gem = gems.children[i];
      if (on && !gem.classList.contains('on') && box.dataset.ready) gem.classList.add('pop');
      gem.classList.toggle('on', on); lit += on;
    });
    // phones: one small gauge per stop instead of diamonds too small to see (UX r3 plan, item 8)
    g.querySelector('.gbar i').style.width = scored.length ? Math.round(100 * lit / scored.length) + '%' : '0%';
    g.classList.toggle('empty', !scored.length);
  }
  $('#mGems').textContent = run.crystals;
  box.dataset.ready = '1';
}
/** A crystal lands in its slot (a small pop, the only animation; none in reduced motion). */
const gemLanded = () => hud();

function note(text) { const n = $('#mNote'); n.textContent = text; n.hidden = false; clearTimeout(note.t); note.t = setTimeout(() => { n.hidden = true; }, 3500); }
/** A notice for the child (« ui_resume », « ui_remedial », « ui_othertab »): she cannot read it, so it is a spoken
 * prompt whose own text is shown (UX W5). Returns the clip key, said in order with what follows. */
function tell(name) {
  const key = content.prompts[name];
  if (!key) return null;
  note(content.captions?.[key] || '');
  return key;
}

const STOP_WALK_MAX = 2400;
async function renderStep() {
  if (!run) return;
  const step = run.session.steps[run.index];
  // « Avec un grand »: the minutes with the grown-up and the paper are not screen time (tick skips them, the daily limit too)
  if (step?.fmt === 'GRAND' && !run.inGrand) { tick(); run.inGrand = true; }
  else if (step?.fmt !== 'GRAND' && run.inGrand) { tick(); run.inGrand = false; }
  if (!step) return finishMission();
  if (step.fmt === 'MODEL' && step.skipIfTestOut && run.testOk >= 5) { run.index++; return renderStep(); }
  let fresh = false;
  if (run.lastStop !== step.stop) {
    if (run.lastStop !== null) {
      // a short walk to the next stop (the HUD icon changes; no card, no spoken label); the mission's one comic
      // beat plays during it; never longer than STOP_WALK_MAX
      renderer.clear(); hud(); $('#btnHelp').hidden = true; panelState();
      // a short wordless cheer: the finished group glows in the bar (CSS) and Paillette is proud before she walks
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) world?.react('proud');
      const token = run;
      run.handlers = { replay: () => {} };
      run.walking = true; sceneCalm(false);
      await Promise.race([Promise.all([worldReady ? world.moveTo(STOPS.indexOf(step.stop)) : wait(FAST ? 20 : 600), ambience.walk(run, () => true)]), wait(FAST ? 20 : STOP_WALK_MAX)]);
      await whenRunning();
      if (!alive(token)) return;
      run.walking = false;
      fresh = true;
    }
    run.lastStop = step.stop;
  }
  // a clip of this item that cannot be played makes it « silent »: her answer is then not evidence
  // « Entraînement » (design r2): the list's name on the loading poster never stays behind the first doors
  if (run.session.kind === 'TRAINING') $('#posterTitle').textContent = '';
  run.tries = 0; run.assisted = false; run.silent = false; run.shownAt = Date.now();
  document.body.dataset.fmt = step.fmt;
  run.handlers = renderer.render(step); ambience.item(step, run);
  // the next item's clips are fetched and decoded now, so its first word comes without a wait (the LRU holds 32)
  const following = run.session.steps[run.index + 1];
  if (following) warm([...keysIn(following, new Set())]);
  $('#btnHelp').hidden = !run.handlers.help;
  // safety net: if the answers do not fit (very small screens), bring them into view rather than below the fold
  requestAnimationFrame(() => { const last = [...document.querySelectorAll('#pChoices .p-choice:not([data-road-door]), #pActions button, .p-pool')].pop(); if (last && last.getBoundingClientRect().bottom > innerHeight) last.scrollIntoView({ block: 'nearest' }); });
  if (run.handlers.help && !store.profile.helpHinted) {
    // the bulb is explained once, only if she hesitates
    const at = run.index, token = run;
    setTimeout(() => {
      if (!alive(token) || paused || run.index !== at || run.tries || run.locked || store.profile.helpHinted || run.hinted) return;
      // « Entraînement » never changes the path: the bulb may be explained there, but the missions' own hint stays
      if (run.session.kind === 'TRAINING') run.hinted = true; else store.update(p => { p.helpHinted = true; });
      $('#btnHelp').classList.add('pulse');
      speak([content.prompts.help_hint]);
      setTimeout(() => $('#btnHelp').classList.remove('pulse'), 4000);
    }, 9000);
  }
  if (!step.intro && !fresh && step.fmt !== 'F2') sfx.hop();  // a soft cue: a new item is here
  demo(step);
  hud();
}

/** The very first choice ever: a pointing hand shows the gesture (the step then counts as helped, not as evidence). */
function demo(step) {
  // alpha r2 bug 2: the very first choice of mission 1 keeps its demo even if she trained first
  if (store.profile.demoDone || !step.options || !step.scored || run.session.kind === 'TRAINING') return;
  run.assisted = true;
  store.update(p => { p.demoDone = true; });
  const token = run;
  // the demo line first, then the item's own instruction (one speech at a time)
  speak([content.prompts.demo]).then(said => { if (said && alive(token)) run.handlers?.replay?.(); });
  setTimeout(() => { if (alive(token)) document.querySelector(`[data-id="${CSS.escape(step.answer)}"]`)?.classList.add('p-demo'); }, 400);
}

function replay() { run?.handlers?.replay?.(); }
function help() { if (!run?.handlers?.help) return; run.assisted = true; run.handlers.help(); }

/** Returns true when correct (F6 uses it to keep or clear its slots). */
function answer(value, button) {
  if (!run || paused) return false;
  const step = run.session.steps[run.index];
  // locked during feedback only: after a miss she can tap another answer at once
  if (!step || run.locked) return false;
  if (run.adv) return trainingAnswer(step, value, button);
  const token = run;
  const ok = check(step, value);
  run.tries++;
  // first answer only, and never twice for the same item (e.g. after a reload in the middle of its praise)
  // a guess made while the item could not be heard is not practice: nothing is recorded (the item comes back with sound)
  if (run.tries === 1 && step.scored && !run.results[step.id] && !run.silent) {
    const rev = run.session.kind === 'REVISION' ? run.session.rev : undefined;
    store.answer(step, ok, { assisted: run.assisted, sessionId: run.sessionId, day: run.session.day, ms: Date.now() - run.shownAt, chose: typeof value === 'string' ? value : undefined, rev });
    if (!run.assisted) track(trackOf(run.session), 'record', ok);
    run.results[step.id] = { ok, assisted: run.assisted, ms: Date.now() - run.shownAt };
    if (step.testout && ok) run.testOk = (run.testOk || 0) + 1;
    save();
  }
  // B1 (alpha): a first answer given while the item could not be heard comes back later in the session (once), as
  // the comment above promised; it earns no crystal (its diamond stays off: the counter and the bar agree)
  if (run.tries === 1 && step.scored && run.silent && !run.results[step.id] && !step.retry)
    run.session.steps.splice(Math.min(run.session.steps.length, run.index + 4), 0, { ...step, id: step.id + 's', scored: false, retry: true, intro: false });
  if (ok) {
    run.locked = true;
    button?.classList.add('ok');
    ambience.right(step, run);
    if (run.tries === 1 && step.scored && !run.assisted && !run.silent) {
      const n = ++run.crystals;
      setTimeout(() => { if (!alive(token)) return; $('#mGems').textContent = n; gemLanded(); }, 250);
    }
    world?.react('proud');
    // the shared praise fits every format (« Bien lu ! » never follows a listening game: layout.test.mjs)
    const praise = content.positive[(run.index + run.tries) % content.positive.length];
    // the riddle on yesterday's word: the word itself is said only now that she has found it (review p2)
    speak([...(step.fmt === 'VOCABR' && step.vocab?.wa ? [step.vocab.wa, 300] : []), praise]).then(() => curtain(token)).then(() => wait(FAST ? 0 : 350)).then(whenRunning).then(() => { if (!alive(token)) return; run.locked = false; advance(); });
    return true;
  }
  button?.classList.add('no');
  setTimeout(() => button?.classList.remove('no'), 600);
  world?.react('encouraging'); ambience.wrong(step, run);
  if (run.tries === 1) {
    // a first miss is short: a wobble, Paillette's « hmm », and only the target again (never the whole instruction);
    // the other answers can be tapped at once (child-experience W3)
    if (button) button.disabled = true;
    const target = retryTarget(step);
    if (target) speak(target);
  }
  else {
    // second miss: show the answer, model it, and bring an equivalent item back later in the session
    run.locked = true; ambience.shown(step, run);
    document.querySelectorAll('#pChoices .p-choice, [data-road-door]').forEach(b => { if (b.dataset.id === step.answer) b.classList.add('ok', 'shown'); });
    run.handlers?.reveal?.();  // built words: the right spelling appears in the slots
    // an item that was already brought back is not brought back again
    if (!step.retry && !run.session.steps.some(x => x.id === step.id + 's')) run.session.steps.splice(Math.min(run.session.steps.length, run.index + 4), 0, { ...step, id: step.id + 'r', scored: false, retry: true, intro: false });
    const target = step.word?.a || step.sound || step.sentence?.a || (step.fmt === 'VOCABR' ? step.vocab?.wa : null);
    speak([content.prompts.show, 300, target]).then(() => curtain(token)).then(() => wait(FAST ? 0 : 600)).then(whenRunning).then(() => { if (!alive(token)) return; run.locked = false; advance(); });
  }
  return false;
}
/** Round 2 (science r2 7.4, teacher r2 P1-2): the fable's curtain: La Fontaine's words after the day-10 story question
 * (steps.js STORY handlers.curtain: the page, the band, PFM:NN). Nothing for any other step. */
function curtain(token) {
  if (!alive(token) || !run?.handlers?.curtain) return null;
  return whenRunning().then(() => (alive(token) ? run.handlers.curtain() : null));
}

/** What she hears again after a first miss: the sound or the word she is looking for, never a written answer. */
function retryTarget(step) {
  const it = step.item || {};
  if (step.fmt === 'F1') return step.sound ? [step.sound] : null;
  if (step.fmt === 'F6') return step.word?.a ? [step.word.a] : null;
  if (step.fmt === 'F2') {
    if (step.prompt === 'f2_paire' && step.pair) return [step.pair[0], 500, step.pair[1]];
    if (step.prompt?.startsWith('f2_fusion') && step.parts) return step.parts.flatMap(p => [p, 300]);
    if (step.prompt === 'f2_rime' && step.ref) return [step.ref.a, 400, it.a];
    return it.a ? [it.a] : null;
  }
  if (step.fmt === 'STORY') return step.q?.a ? [step.q.a] : null;
  if (step.fmt === 'VOCABR') return step.vocab?.ra ? [step.vocab.ra] : null;   // the riddle again, never the word
  return null;  // reading games: the written word stays on screen; saying it would give the answer away
}

function save() {
  tick();
  // never overwrite what another window saved; a finished mission is never saved again (it would come back)
  if (otherTab || !run || run.finished || run.slot === 'training') return;
  const slot = run.slot;
  store.update(p => { p[slot] = { session: run.session, index: run.index, results: run.results, sessionId: run.sessionId, startedAt: run.startedAt, testOk: run.testOk || 0, crystals: run.crystals || 0, v: SESSION_VERSION }; });
}
/** Play time: counted from the last tick while the mission runs (the clock stops on pause and on « pas de son »). */
function tick() {
  if (!run?.tickAt || otherTab) return;
  const min = (Date.now() - run.tickAt) / 60000; run.tickAt = Date.now();
  // « Avec un grand »: the grown-up's card is not counted in the daily play time (kept apart for the parents' tracker)
  if (run.inGrand) { if (min > 0 && min < 30) store.addGrandMinutes(min); return; }
  // alpha r2 bug 1 (owner): « Entraînement » never uses the day's play time of the missions; its minutes are kept apart
  if (min > 0 && min < 30) (run.session?.kind === 'TRAINING' ? store.addTrainingMinutes(min) : store.addMinutes(min));
}

function advance() {
  if (!run) return;
  run.index++; run.missed = 0;
  save();
  renderStep();
}

function leaveMission() {
  if (run?.session?.kind === 'TRAINING') return leaveTraining();
  tick(); if (run) save(); stop(); world?.setPaused(true); delete document.body.dataset.fmt;
  if (otherTab) { otherTab = false; run = null; store.reload(); }
  home();  // a mission that was finished during its final walk shows its ending there, once
}

/* ---------- no sound: never go on silently ---------- */
function soundFailed({ key, reason, streak }) {
  if (noSound) return;  // the « pas de son » screen is open: its own line may fail too, that is expected
  logSound({ key, reason, step: where().step });
  if (!run || document.body.dataset.pscreen !== 'screenMission') return;
  run.silent = true;
  // two clips missing in a row, or two missing in the same item even with a decoded clip between them (the
  // instruction plays from memory but the word she needs does not): « pas de son »
  run.missed = (run.missed || 0) + 1;
  if ((streak >= 2 || run.missed >= 2) && !paused) openNoSound(reason);
}
/** A picture-only screen (Paillette, a crossed speaker, « try again » and the house). It pauses the mission like the
 * pause screen; a sound that needs no file plays, then the line itself if that one still works. */
let noSoundReason = '', noSoundTries = 0;
const NOSOUND_TEXT = {
  load: 'Pour les parents : un fichier de voix n’a pas pu être chargé (pas de connexion, ou fichier absent : une mise à jour du jeu le corrigera). La mission attend ; après deux essais, ↻ passe cette question. Les réponses données sans le son ne comptent pas.',
  other: 'Pour les parents : le son ne marche pas (volume, bouton silencieux, connexion ?). La mission attend ; les réponses données sans le son ne comptent pas.'
};
function openNoSound(reason) {
  noSound = true; noSoundReason = reason; noSoundTries = 0;
  const adult = $('#noSoundDialog .p-nosound-adult'); if (adult) adult.textContent = NOSOUND_TEXT[reason === 'load' ? 'load' : 'other'];
  setPaused(true); pausedAt = Date.now(); tick(); run.tickAt = null; stop(); world?.setPaused(true);
  logDiag(`pas de son (${reason}) : la mission attend`, where());
  openDialog($('#noSoundDialog'));
  sfx.boing();
  setTimeout(() => { if (noSound) speak([content.prompts.nosound]); }, 500);
}
function closeNoSound() {
  noSound = false;
  const d = $('#noSoundDialog'); if (d?.open) d.close();
}
async function retrySound() {
  if (!noSound || !run) return;
  const step = run.session.steps[run.index];
  const box = $('#noSoundDialog'); box.classList.add('trying');
  const ok = await canPlay(keysIn(step || {}, new Set([content.prompts.again])));
  box.classList.remove('trying');
  if (!noSound || !run) return;
  if (!ok) {
    noSoundTries++;
    logDiag('pas de son : nouvel essai sans succès', where());
    // B1 (alpha): a voice file that cannot be loaded (absent from the server) never blocks her: after two tries the
    // question is passed (not scored); a muted or blocked device keeps waiting for the sound
    if (noSoundReason !== 'load' || noSoundTries < 2 || run.locked || run.walking) { sfx.boing(); return; }
    logDiag('pas de son : question passée (fichier de voix absent)', where());
    closeNoSound(); resetFailures(); run.missed = 0;
    setPaused(false); run.tickAt = Date.now(); world?.setPaused(calm);
    // « La roue des trésors »: the question is passed as the adventure passes one (a step on, nothing recorded)
    if (run.adv) { const g = run.adv.grade(true); if (!g) return; if (g.last) trainingDone(run); run.locked = true; hud(); return trainingForward(run); }
    return advance();
  }
  closeNoSound(); resetFailures(); run.missed = 0;
  setPaused(false); run.tickAt = Date.now(); world?.setPaused(calm);
  if (run.shownAt) run.shownAt += Date.now() - pausedAt;
  // the item starts again with its sound (a walk or the opening goes on by itself)
  if (!run.locked && !run.walking) renderStep();
}

/* ---------- ending ritual ---------- */
async function finishMission() {
  tick();
  renderer.clear();
  delete document.body.dataset.fmt;   // « Avec un grand » hides the panel while it is the step
  const token = run, session = run.session;
  run.finished = true;  // from now on this run is never saved again (a quit during the final walk, a reload)
  const results = Object.values(run.results);
  const firstOk = results.filter(r => r.ok && !r.assisted).length;
  if (session.kind === 'TRAINING') return finishTraining(token);
  if (session.kind === 'WORKSHOP') {
    const crystals = run.crystals;
    store.update(q => { q.workshop = null; q.sessions++; q.workshops = (q.workshops || 0) + 1; });
    track(WORKSHOP_TRACK, 'complete');
    run = null;
    return endScreen({ title: 'Bravo !', sticker: false, crystals, workshop: true });
  }
  if (session.kind === 'REVISION') {
    const d = session.day, n = session.rev;
    let ending = null;
    store.update(q => {
      const r = completeRevision(q, d, n);
      q.revision = null; q.sessions++;
      ending = q.pendingEnd = { title: 'Bravo !', sticker: false, crystals: token.crystals, chest: r.chest, revision: { day: d, n, before: r.before, after: r.after, green: r.green, turned: r.turned } };
    });
    if (!ending) { run = null; return home(); }
    track(REV_TRACK, 'complete');
    await whenRunning();
    if (!alive(token)) return;
    run = null;
    return endScreen(ending);
  }
  if (session.kind === 'REMEDIAL') {
    store.update(q => { q.current = null; q.sessions++; });
    track(MISSION_TRACK, 'complete');
    run = null;
    const rf = session.remedialFor;
    return endScreen({ title: 'Bravo !', sticker: false, crystals: token.crystals, note: rf ? `Pour les parents : c’était un petit entraînement sur « ${rf.g} », encore hésitant. ▶ ramène au chemin, où la mission ${rf.day} l’attend.` : null });
  }
  const d = session.day;
  let ending = null;
  store.update(q => {
    // B1 (alpha): begun before midnight and finished just after, it is the mission of the day it was begun
    const begun = token.startedAt && Date.now() - token.startedAt < 3 * 3600e3 ? dayKey(new Date(token.startedAt)) : null;
    const first = store.finishDay(q, d, { firstOk, scored: results.length, ...(begun && begun !== dayKey() ? { played: begun } : {}) });
    q.current = null; q.sessions++; q.remediations = 0;
    let chest = null, spin = false;
    if (first) {
      q.stickers.push(d);
      // revisions (2 Dec): a chest opens when its five missions are GREEN (revision.js), no longer every five missions
      // done; only a mission whose revisions came first (adults' tests) can open one here
      chest = openChest(q, d);
      // B1 (alpha): the end of a world is celebrated on the path even if she plays the book's revisions first
      // Fables: the end of a chapter (missions 10, 20 … 90) is celebrated on its album stone
      // UI F1 (alpha r1 bug 9): the tenth fable's album stone (mission 100) is celebrated too, without « Fable suivante »
      if (chaptersOn() ? d % 10 === 0 : mission(d)?.kind === 'BOOK' && d < 100) q.ceremonyDue = d;
    }
    if (q.settings.wheel && q.wheelDay !== dayKey()) { q.wheelDay = dayKey(); spin = true; }
    // kept until it is shown: leaving during the walk or reloading still shows this ending once
    ending = q.pendingEnd = { title: 'Bravo !', sticker: true, chest, spin, day: d, crystals: token.crystals };
  });
  if (!ending) { run = null; return home(); }
  track(MISSION_TRACK, 'complete');
  if (ending.spin) rewards.earn();
  // no empty final walk: the ending comes at once, on Paillette (child-experience W7)
  await whenRunning();
  if (!alive(token)) return;
  run = null;
  endScreen(ending);
}

/** The ending for the child, on the painting of her world (UX r1 plan, item 7): « Bravo ! », her crystals filling
 * one by one, today's stone lighting up (with its letter for a new sound) next to tomorrow's mystery stone (tap: the
 * sound of tomorrow), the chest every five missions, the wheel if the parents chose it, and one big gold ▶ back to
 * the path (a moon when today's time is used up; a workshop goes home). The small house always goes home. */
let endTarget = 'home', endRevise = null;
function endScreen({ title, sticker, chest = null, spin = false, day = null, crystals = 0, workshop = false, revision = null, note = null }) {
  const p = store.profile;
  // B1 (alpha): an ending with a spin stays pending until the wheel has turned (a reload shows it again with its spin;
  // the house waits until then), so the spin she won is never lost
  if (p.pendingEnd && !(spin && p.pendingEnd.spin)) store.update(q => { q.pendingEnd = null; });
  else if (p.pendingEnd) store.update(q => { q.pendingEnd = { ...q.pendingEnd, chest: null }; });
  trainingEndOff();
  const model = pathModel();
  const w = (day && model.find(x => x.stones.some(st => st.day === day))) || currentWorld(model);
  paint('#screenEnd', w.habitat);
  show('screenEnd');
  $('#endTitle').textContent = title;
  $('#endNote').hidden = !note; $('#endNote').textContent = note || '';
  // the crystals of the mission, drawn, filling one after the other (at most 24 drawn)
  const gems = $('#endCrystals'), n = Math.min(24, crystals || 0);
  gems.replaceChildren(...Array.from({ length: n }, (_, i) => { const g = el('i', 'p-end-gem', icon('gem')); g.style.animationDelay = (0.5 + i * 0.08) + 's'; return g; }));
  gems.hidden = !n;
  // today's stone lights up; tomorrow's waits beside it (its « ? » plays tomorrow's new sound)
  const strip = $('#endStrip');
  strip.hidden = !sticker;
  const nd = store.nextDay(), nm = nd && nd <= 100 && p.done[day] && nd !== day ? mission(nd) : null;
  const nextCard = sticker && nm && nm.kind === 'NEW' ? Object.values(content.graphemes).find(c => c.skill === nm.new) : null;
  // revisions (2 Dec): after a mission its stone is yellow with two empty dots; after a revision the stone of that
  // mission shows its dot filling, and after the second it turns green (a leaf with a tick grows on it)
  if (revision) {
    const st = model.flatMap(x => x.stones).find(x => x.day === revision.day) || { kind: 'PRACTICE', picture: 'star', day: revision.day };
    const shown = { ...st, status: 'done', revs: revision.after, green: revision.green };
    strip.hidden = false;
    strip.innerHTML = `<span class="pm-stone end-today rev-today k-${st.kind.toLowerCase()} done${st.kind === 'NEW' ? ' new' : ''}${revision.green ? ' green' : ''}${revision.turned ? ' turning' : ''}" data-day="${revision.day}">${stoneFace(shown)}${revMarks(shown)}</span>`;
    if (!revision.green) strip.querySelectorAll('.pm-revdots i')[revision.after - 1]?.classList.add('pop');
    if (revision.turned) setTimeout(() => sfx.sparkle(), FAST ? 0 : 900);
  } else if (sticker) {
    const today = w.stones.find(st => st.day === day) || { kind: 'PRACTICE', picture: 'star', status: 'done', day };
    const after = nm && model.flatMap(x => x.stones).find(st => st.day === nd);
    strip.innerHTML = `<span class="pm-stone end-today k-${today.kind.toLowerCase()} done${today.kind === 'NEW' ? ' new' : ''}${today.green ? ' green' : ''}">${stoneFace({ ...today, status: 'done' })}${revMarks({ ...today, status: 'done' })}</span>`
      + (after ? `<span class="p-end-road" aria-hidden="true"></span><span id="endTomorrow" class="p-end-next">${nextCard
        ? '<button type="button" class="pm-stone new future p-mystery" aria-label="Écouter le son de demain"><b class="pm-mystery">?</b></button>'
        : `<span class="pm-stone future k-${after.kind.toLowerCase()}">${stoneFace(after)}</span>`}</span>` : '');
    strip.querySelector('.p-mystery')?.addEventListener('click', () => speak([content.prompts.tomorrow, 300, nextCard.s]));
  } else strip.replaceChildren();
  // the chest opens big: its lid swings, the plush and the costume rise out of it (drawn where art exists)
  const chestBox = $('#endChest');
  chestBox.hidden = chest === null; chestBox.classList.remove('open');
  if (chest !== null) {
    // drawn plush and costume (UX r5 plan, item 7): the plush rises out of the chest, the costume lands beside it
    $('#endPlush').innerHTML = plushArt(chest);
    $('#endCostume').innerHTML = costumeArt(chest);
    chestBox.setAttribute('aria-label', `Dans le coffre : ${PLUSH[chest % PLUSH.length].replace(/^\S+ /, '')} et ${COSTUMES[chest % COSTUMES.length].replace(/^\S+ /, '')}`);
    setTimeout(() => chestBox.classList.add('open'), FAST ? 0 : 2000);
  }
  // UX r5 plan, item 6: a spin won makes the wheel the big gold button; ▶ (or the moon) comes once it has turned
  $('#endSpin').hidden = !spin;
  $('#endWheel').hidden = true;
  $('#endSpin').onclick = once(() => spinWheel());
  const tired = !ALL && store.resting();
  endTarget = workshop ? 'home' : revision ? { focus: revision.day, green: revision.turned } : (sticker ? day : null);
  // after the rewards, a big green button offers the mission's revisions (the next one); ▶ / the moon is « plus tard »
  const offer = revision ? (revision.after < REVISIONS ? revision.day : null) : sticker && day && !isGreen(p, day) ? day : null;
  endRevise = offer && revisable(offer) && (ALL || !store.revisionResting()) ? offer : null;
  const reviseBtn = $('#endRevise'), k = endRevise ? nextRevision(store.profile, endRevise) : 1;
  reviseBtn.innerHTML = `${icon('leaf')}<span class="p-revise-dots">${Array.from({ length: REVISIONS }, (_, i) => `<i class="${endRevise && i < revCount(store.profile, endRevise) ? 'on' : ''}"></i>`).join('')}</span>`;
  reviseBtn.setAttribute('aria-label', `Révision ${k}`);
  reviseBtn.hidden = !endRevise || spin;
  $('#screenEnd').classList.toggle('p-offer', !!endRevise);
  $('#screenEnd').classList.toggle('p-rev-end', !!revision);
  const next = $('#endNext');
  // the way on stays gold; when today is done it is a gold disc with a drawn moon (item 8)
  next.innerHTML = icon(workshop ? 'house' : tired ? 'moon' : 'play');
  next.setAttribute('aria-label', workshop ? 'Retour à la maison' : tired ? 'À demain' : 'Au chemin');
  next.classList.toggle('p-tomorrow-night', tired && !workshop);
  next.classList.toggle('p-end-workshop', workshop);
  next.classList.remove('p-after-spin');
  next.hidden = spin;
  $('#screenEnd').classList.toggle('p-spin-first', spin);
  $('#screenEnd').classList.toggle('p-has-chest', chest !== null);
  // m6 (parent test A): an ending with nothing for the right column (a workshop) is one centred column
  $('#screenEnd').classList.toggle('p-solo-end', !sticker && !revision && chest === null);
  $('#endHouse').hidden = workshop || spin;
  // a revision ends on a praise (no new line to record); a mission on its line, never « Paillette est fatiguée » while
  // its revisions are offered
  // review E1 (C15): a revision ends in the story (« Ta pierre est verte ! Les Lumis te disent merci. »)
  if (revision) speak([revision.turned ? (fableRevision(content, revision.day)?.close || content.prompts.rev_end2) : revision.after < REVISIONS ? content.prompts.rev_end1 : content.positive[(revision.day + revision.n) % content.positive.length]]);
  else speak([tired && !endRevise ? content.prompts.sleep : content.prompts.end]);
  if (chest !== null) setTimeout(() => { sfx.fanfare(); speak([content.prompts.chest]); }, 2200);
}

const spinWaiting = () => document.body.dataset.pscreen === 'screenEnd' && !$('#endSpin').hidden;
function spinWheel() {
  const r = rewards.spin();
  $('#endSpin').hidden = true;
  // a « roue des trésors » spin leaves a mission's pending ending alone (it is shown, with its own spin, later)
  if (store.profile?.pendingEnd && !$('#screenEnd').classList.contains('tr-end')) store.update(q => { q.pendingEnd = null; });
  if (!r) return afterSpin();
  const box = $('#endWheel'), n = SEGMENTS.length, slice = 360 / n;
  box.hidden = false; $('#wheelClose').hidden = true;
  openDialog($('#wheelDialog'));
  const grad = SEGMENTS.map((pz, i) => `${PRIZES[pz].color} ${i * slice}deg ${(i + 1) * slice}deg`).join(',');
  // drawn prizes on the ten segments (UX r5 plan, item 6), no emoji
  const icons = SEGMENTS.map((pz, i) => {
    const a = (i * slice + slice / 2) * Math.PI / 180;
    return `<span style="left:${(50 + 35 * Math.sin(a)).toFixed(1)}%;top:${(50 - 35 * Math.cos(a)).toFixed(1)}%;transform:rotate(${i * slice + slice / 2}deg)">${prizeArt(PRIZES[pz].id)}</span>`;
  }).join('');
  box.innerHTML = `<div class="wheel-wrap"><b class="wheel-pointer" aria-hidden="true"></b><div class="wheel-disc" style="background:conic-gradient(${grad})">${icons}</div></div><p class="prize" hidden></p>`;
  const disc = box.querySelector('.wheel-disc');
  // land the middle of the drawn segment under the pointer, after a few turns
  const target = 360 * 5 + (360 - (r.segment * slice + slice / 2));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  requestAnimationFrame(() => { disc.style.transition = reduce ? 'none' : 'transform 3.2s cubic-bezier(.15,.85,.25,1)'; disc.style.transform = `rotate(${target}deg)`; });
  setTimeout(() => {
    // the prize drawn big and bouncing, its own little sound, then said aloud (she cannot read the label)
    const pr = box.querySelector('.prize'); pr.innerHTML = `<b class="prize-ico">${prizeArt(r.prize.id)}</b><span>${esc(r.prize.label)} !</span>`; pr.hidden = false;
    pr.dataset.prize = r.prize.id;
    ({ coin: () => sfx.ding(), chocolate: () => sfx.gem(), candies: () => sfx.sparkle(), tv: () => sfx.hop() }[r.prize.id] || sfx.ding)();
    setTimeout(() => { if ($('#wheelDialog').open) speak([content.prompts['prize_' + r.prize.id]]); }, 450);
    $('#wheelClose').hidden = false;
  }, reduce ? 200 : 3400);
}
/** The wheel has turned (or there was no spin left): the way on appears where the wheel was. */
function afterSpin() {
  stop();
  const next = $('#endNext');
  if (!next.hidden || document.body.dataset.pscreen !== 'screenEnd') return;
  $('#screenEnd').classList.remove('p-spin-first');
  next.hidden = false; next.classList.add('p-after-spin');
  $('#endHouse').hidden = next.classList.contains('p-end-workshop');
  if (endRevise) $('#endRevise').hidden = false;
  // « La roue des trésors »: « Encore » and « Autre jeu » once the wheel has turned (no house: design r2)
  if ($('#screenEnd').classList.contains('tr-end')) { $('#endHouse').hidden = true; const o = $('#trOther'); if (o) o.hidden = false; }
}

/* ---------- « Avec un grand » (owner, 6 Dec): five words of each mission, written by a grown-up, read aloud ---------- */
/** Saved per mission in p.grand[day] = {at, done, items: [{t, ok}]}; the parents' tracker counts each word's first mark
 * (✓ right, « à revoir » wrong) and each card's first « C'est fait ». Never touches stones, mastery or rewards. */
function saveGrand(day, card, items, done) {
  let before = null;
  store.update(p => {
    const g = (p.grand ||= {});
    before = g[day] || null;
    g[day] = { at: Date.now(), done: done || !!before?.done, items: items.map(x => ({ t: x.t, ok: x.ok === true || x.ok === false ? x.ok : null })) };
  });
  items.forEach((x, i) => { const was = before?.items?.[i]?.ok ?? null; if ((x.ok === true || x.ok === false) && was === null) track(GRAND_TRACK, 'record', x.ok); });
  if (done && !before?.done) track(GRAND_TRACK, 'complete');
}
const grandApi = {
  saved: day => store.profile?.grand?.[day] || null,
  /** A parent's « Écouter »: the word's own recorded clip only (no clip on this device: no button) */
  listen: (day, t) => { const k = wordClip(content, day, t); return k && usableFiles().has(k) ? () => speak([k]) : null; },
  save: saveGrand,
  print: (day, card) => printGrand(day, card),
  card: day => mission(day)?.grand || null
};

/* ---------- reading aloud with an adult (F10) ---------- */
const grownItems = m => [...m.words.filter(w => w.tiles.length >= 2).slice(0, 5).map(w => ({ t: w.t })), ...(m.story[0] ? [{ t: shortPages(content, m.day, m.story)[0].t }] : [])].map(x => ({ ...x, ok: null }));
/** The child hears « Va chercher un grand », the list opens behind an adult gate; only ✓ marks, no ✗ in front of her. */
function withGrown(m) {
  const box = $('#grownDialog'), gate = box.querySelector('.grown-gate'), body = box.querySelector('.grown-body');
  const list = box.querySelector('.grown-list'); list.replaceChildren();
  const items = grownItems(m);
  if (!items.length) return;
  items.forEach(it => {
    const row = el('div', 'grown-row', `<span class="grown-text">${esc(it.t)}</span>`);
    const b = el('button', 'grown-mark', '✓'); b.type = 'button'; b.setAttribute('aria-label', 'Bien lu');
    b.addEventListener('click', () => { it.ok = it.ok ? null : true; b.classList.toggle('on', !!it.ok); });
    row.append(b); list.append(row);
  });
  box.querySelector('.grown-save').onclick = () => { store.update(p => p.adult.push({ day: m.day, at: Date.now(), items })); box.close(); };
  body.hidden = true; gate.hidden = false; gate.replaceChildren();
  gate.append(el('p', 'p-handover', '<span class="p-handover-art" aria-hidden="true">🦄<b>🧑‍🧒</b></span>'));
  // the same gate as the parents' area: a number written in words that she cannot read
  adultGate(gate, () => { gate.hidden = true; body.hidden = false; speak([content.prompts.grown]); }, { cancel: () => box.close() });
  openDialog(box);
  speak([content.prompts.ui_grown_call]);
}

/* ---------- « La roue des trésors » (owner, 4–5 Dec; first « Entraînement »): free practice lists, js/parcours/training.js ---------- */
let trainingData = null, trainingAgain = null, unitAgain = null, pendingUnit = null;

function chooseUnitWorld(unit) {
  if (!unitReady(store.profile, unit)) return sfx.boing();
  stop();
  pendingUnit = unit;
  fillWorldPicker(worldMemory.start);
}

async function startUnitReview(unit, theme) {
  const profile = store.profile, screen = document.body.dataset.pscreen;
  try { trainingData = trainingData || await loadTraining(); } catch { /* optional round narration */ }
  if (store.profile !== profile || document.body.dataset.pscreen !== screen || run) return;
  const history = 'unit:' + profile.id + ':' + unit;
  const session = buildUnitReview(content, unit, profile, newSeed(), trainingHistory.seen(history));
  if (!session) return sfx.boing();
  session.history = history;
  session.theme = theme;
  session.opening = trainingLine('ouverture') || null;
  begin(session);
}
const trainingHistory = createHistory(safeStorage(), ISOLATED ? HISTORY_KEY + '.test' : HISTORY_KEY);
/** Her chosen painted world and the worlds crossed (the online game's keys; the adults' tests keep their own). */
const worldMemory = createWorldMemory(safeStorage(), { worlds: PAINTED_WORLDS.length, suffix: ISOLATED ? '.test' : '' });
const voicedNow = k => usableFiles().has(k);
/** Recorded, and (offline) kept on this device. */
const playableNow = k => voicedNow(k) && (!trainingKept || trainingKept.has(k));
/** The mission she has reached (science / teacher r2): her rounds draw first what she can read; everything in the
 * adults' test mode. Missions done by the placement count too (she can read them). */
function reachedDay() {
  if (ALL || testOn) return Infinity;
  const done = store.profile?.done || {};
  return Object.keys(done).reduce((m, d) => (done[d] ? Math.max(m, Number(d) || 0) : m), 0);
}
async function openTraining() {
  run = null; stop();
  trainingEndOff();
  paint('#screenTraining', currentWorld(pathModel()).habitat);
  show('screenTraining');
  const box = $('#trainingLists'), note = $('#trainingNote');
  try { trainingData = trainingData || await loadTraining(); } catch (e) {
    logDiag('entraînement : ' + (e.message || e), where());
    note.hidden = false; note.textContent = 'Pour les parents : les jeux de la roue des trésors n’ont pas pu se charger. Rechargez la page avec une connexion.';
    return;
  }
  trainingKept = await trainingKeptKeys();
  if (navigator.onLine !== false) keepTrainingVoices();
  if (document.body.dataset.pscreen !== 'screenTraining') return;
  // owner, 6 Dec: nothing is locked, every list opens from the first lesson (what she cannot read yet is « listen and find »)
  note.hidden = true;
  renderTrainingScreen(box, trainingData, {
    reached: reachedDay(),
    onPick: (id, b) => {
      if (startTraining(id)) return;
      // only when not one question of the list can be said on this device (its voices are missing): a shake, and a line
      // for the parents; never a padlock
      nope(b);
      note.hidden = false; note.textContent = trainingKept ? 'Pour les parents : sans connexion, les voix de ce jeu ne sont pas encore sur cet appareil. Ouvrez « La roue des trésors » une fois avec une connexion : ses voix seront gardées.'
        : 'Pour les parents : les voix de ce jeu ne sont pas encore sur cet appareil. Reconnectez-vous ou rechargez la page.';
    }
  });
  if (playableNow(trainingData.menu)) speak([trainingData.menu]);
}
/** A list that cannot open answers like a locked workshop: a little shake and the « boing ». */
function nope(b) { b.classList.remove('pm-nope'); void b.offsetWidth; b.classList.add('pm-nope'); sfx.boing(); }
/** Owner (4 Dec, r2): the lists are independent of the path. A round never uses the missions' daily time (its minutes
 * are kept apart, for the parents) and is never closed by it; it changes no mission, stone or chest, and its spin of
 * the family wheel is its own (one per finished round, never the missions' once-a-day spin). */
function startTraining(id, seed = newSeed()) {
  if (!trainingData || !store.profile) return null;
  // round 3: an item plays its preferred clip chain once recorded, else the one recorded today (also in the test mode)
  const session = buildTraining(trainingData, id, { seed, seen: trainingHistory.seen(id), reached: reachedDay(), usable: testOn ? null : playableNow, voiced: playableNow });
  if (!session?.steps.length) { logDiag('entraînement sans question : ' + id, where()); return null; }
  trainingHistory.mark(id, sessionItems(session));
  // round 2: the new name's opening once it is recorded, else the recorded « On s'entraîne ! », else none (never locked)
  session.opening = trainingLine('ouverture') || (testOn || playableNow(session.opening) ? session.opening : null);
  trainingAgain = id;
  begin(session);
  return session;
}
/** The round is complete (its last question answered right): the parents' tracker counts it once, the worlds crossed
 * are kept (the next round starts in the following world when none was chosen) and, when the parents turned the
 * family wheel on, one spin is earned at once (the online game: every completed game earns one spin), so leaving
 * during the last walk or the ending never loses it. With the wheel off she keeps her crystals, as in the missions. */
function trainingDone(token) {
  if (!token || token.trainingDone) return;
  token.trainingDone = true;
  track(trainingTrack(trainingData, token.session), 'complete');
  worldMemory.complete(Math.ceil(token.session.steps.length / PER_WORLD));
  if (store.profile?.settings?.wheel) { rewards.earn(); token.spin = true; }
}
/** Leaving a round (pause → house, « pas de son » → house): nothing to keep; once its last question was answered (the
 * final praise or walk) it still ends with its « Bravo ! » (alpha r2 bug 4). */
function leaveTraining() {
  const token = run;
  tick(); stop(); world?.setPaused(true);
  if (otherTab) { otherTab = false; run = null; store.reload(); }
  if (token?.trainingDone && !token.finished) { token.finished = true; return finishTraining(token); }
  run = null;
  home();
}
/** The end of a round (design r2, owner 5 Dec): one centred column, Paillette, « Bravo ! », her twenty crystals, the list
 * done (its picture, its name and a tick); the family wheel's big button first when a spin was earned (as after a
 * mission), then ▶ « Encore » (the same list again) and « Autre jeu » (back to the lists). No stone, no chest, and a
 * mission's pending ending is left untouched (never endScreen()). */
function finishTraining(token) {
  unitAgain = token.session.unit || null;
  const crystals = token.session.steps.length;
  const list = unitAgain ? { title: token.session.title, books: 3, tone: 'rose' } : listOf(trainingData, token.session.list);
  trainingDone(token);
  run = null;
  // the painting of the world she finished in (her path's world when that one has no painting here)
  paint('#screenEnd', PANORAMA_OF(wantHabitat) ? wantHabitat : currentWorld(pathModel()).habitat);
  show('screenEnd');
  const scr = $('#screenEnd');
  scr.classList.remove('p-offer', 'p-rev-end', 'p-spin-first', 'p-has-chest', 'p-solo-end');
  $('#endNote').hidden = true;
  scr.classList.add('tr-end');
  const spin = !!token.spin;
  scr.classList.toggle('p-spin-first', spin);
  $('#endTitle').textContent = 'Bravo !';
  const gems = $('#endCrystals'), n = Math.min(24, crystals || 0);
  gems.replaceChildren(...Array.from({ length: n }, (_, i) => { const g = el('i', 'p-end-gem', icon('gem')); g.style.animationDelay = (0.5 + i * 0.08) + 's'; return g; }));
  gems.hidden = !n;
  const strip = $('#endStrip');
  strip.hidden = !list;
  strip.innerHTML = list ? `<span class="tr-done" data-tone="${esc(list.tone || 'rose')}"><span class="tr-ico">${listIcon(list)}</span><b>${esc(list.title)}</b><i class="tr-tick">${icon('check')}</i></span>` : '';
  $('#endChest').hidden = true; $('#endWheel').hidden = true; $('#endRevise').hidden = true;
  $('#endSpin').hidden = !spin;
  $('#endSpin').onclick = once(() => spinWheel());
  const next = $('#endNext');
  next.innerHTML = `${icon('play')}<span class="tr-btn-label">Encore</span>`;
  next.setAttribute('aria-label', unitAgain ? 'Rejouer la grande révision' : 'Encore : la même liste');
  next.classList.remove('p-tomorrow-night', 'p-end-workshop', 'p-after-spin');
  next.hidden = spin;
  let other = $('#trOther');
  if (!other) {
    other = el('button', 'p-icon-btn tr-other', `${TRAINING_ICON}<span class="tr-btn-label">Autre jeu</span>`);
    other.id = 'trOther'; other.type = 'button'; other.setAttribute('aria-label', 'Choisir un autre jeu');
    other.addEventListener('click', once(() => unitAgain ? openMap(unitAgain) : openTraining()));
    $('#screenEnd .p-end-actions').append(other);
  }
  other.querySelector('.tr-btn-label').textContent = unitAgain ? 'Carte' : 'Autre jeu';
  other.setAttribute('aria-label', unitAgain ? 'Retour à la carte' : 'Choisir un autre jeu');
  other.hidden = spin;
  $('#endHouse').hidden = true;
  endTarget = 'training-again'; endRevise = null;
  trainingAgain = token.session.list;
  // the online ending: a fanfare, then « Bravo ! Tu as réuni les vingt cristaux ! » (« … Tourne la roue ! » with a spin)
  sfx.fanfare();
  const line = trainingLine(spin ? 'fin-roue' : 'fin') || trainingLine('fin');
  setTimeout(() => { if (document.body.dataset.pscreen === 'screenEnd' && scr.classList.contains('tr-end')) speak([line || content.positive[crystals % content.positive.length]]); }, FAST ? 0 : 700);
}
/** A « roue des trésors » line (training.json `lines`), only once it is recorded: never a caption or device speech. */
function trainingLine(name) {
  const k = trainingData?.lines?.[name];
  return k && (testOn || playableNow(k)) ? k : null;
}

/* The online adventure inside the parcours scene (owner, 5 Dec; js/prototype/app.js answer(), ask(), progress()). */
/** The HUD of a round: twenty crystals (refuges at 5, 10 and 15) and one dot per world of the round
 * (no text, no number: she counts the crystals); the world's button beside « Réécouter ». */
function hudTraining() {
  const box = $('#mStops'), adv = run.adv, worlds = Math.ceil(adv.total / PER_WORLD);
  box.classList.add('tr-hud');
  if (box.dataset.key !== 'roue') {
    box.dataset.key = 'roue';
    box.innerHTML = `<span class="tr-worlds">${'<i></i>'.repeat(worlds)}</span><span class="tr-gems">${Array.from({ length: PER_WORLD }, (_, i) => `<b class="gem${(i + 1) % REFUGE === 0 && i + 1 < PER_WORLD ? ' refuge' : ''}"></b>`).join('')}</span>`;
  }
  const k = adv.inWorld;
  box.querySelectorAll('.tr-gems .gem').forEach((g, i) => {
    const on = i < k;
    if (on && !g.classList.contains('on') && box.dataset.ready) { g.classList.remove('pop'); void g.offsetWidth; g.classList.add('pop'); }
    g.classList.toggle('on', on);
  });
  box.querySelectorAll('.tr-worlds i').forEach((d, i) => { d.className = i < adv.world || adv.finished ? 'past' : i === adv.world ? 'cur' : ''; });
  box.setAttribute('aria-label', `Monde ${adv.world + 1} sur ${worlds} : ${k} cristaux sur ${PER_WORLD}, refuge tous les ${REFUGE} cristaux`);
  $('#mGems').textContent = adv.index;
  box.dataset.ready = '1';
  const busy = !!(run.walking || run.locked);
  const theme = PAINTED_WORLDS.find(t => t.habitat === wantHabitat) || PAINTED_WORLDS[0];
  const btn = $('#btnWorld');
  btn.hidden = false; btn.disabled = busy;
  if (btn.dataset.habitat !== theme.habitat) { btn.dataset.habitat = theme.habitat; btn.innerHTML = illustration(theme.icon, 'p-ico'); btn.style.setProperty('--world-sky', theme.sky); }
  btn.setAttribute('aria-label', 'Choisir un monde. Monde actuel : ' + theme.name);
  $('#pauseWorld').hidden = false; $('#pauseWorld').disabled = busy;
}
/** A new world arrived (her choice): its music, its button. */
function trainingBiome(b) {
  ambience.habitat(b.habitat);
  if (run?.adv) hud();
}
/** One answer of a round, as the online game grades it: right, Paillette walks one step (the crystal lands when she
 * arrives; a refuge every five crystals); wrong, the door rattles and she goes back to the refuge or
 * to the world's start, whose questions come again (the crystals lost come back as she answers them). A question
 * missed twice shows its answer first (the parcours' « Regarde, c'est celui-là ») so a round never loops. */
function trainingAnswer(step, value, button) {
  const token = run, adv = run.adv, ok = check(step, value);
  const r = adv.grade(ok);
  if (!r) return false;
  run.tries++;
  if (token.session.unit && !token.results[step.id]) {
    token.results[step.id] = {ok};
    if (!token.silent && !token.assisted) {
      trainingHistory.mark(token.session.history, [reviewKey(step)]);
      store.update(p => noteReview(p, token.session.unit, step, ok));
    }
  }
  // the parents' tracker counts every answer given with the sound (online: tracker.record at every answer)
  if (!run.silent && !run.assisted) track(trackOf(run.session), 'record', ok);
  tick();
  run.locked = true; hud();
  if (ok) {
    button?.classList.add('ok');
    ambience.right(step, run); world?.react('proud');
    if (r.last) trainingDone(run);
    const praise = content.positive[(adv.index + run.tries) % content.positive.length];
    speak([praise]).then(() => wait(FAST ? 0 : 250)).then(whenRunning).then(() => trainingForward(token));
    return true;
  }
  button?.classList.add('no');
  setTimeout(() => button?.classList.remove('no'), 600);
  world?.react('encouraging'); ambience.wrong(step, run);
  const reveal = !r.firstMistake;
  if (reveal) {
    document.querySelectorAll('#pChoices .p-choice, [data-road-door]').forEach(b => { if (b.dataset.id === step.answer) b.classList.add('ok', 'shown'); });
    run.handlers?.reveal?.();
  }
  // the answer itself is said (« Regarde, c'est celui-là : mouton »), not the whole question again (round 2: `reveal`)
  const target = step.reveal || step.word?.a || step.sound;
  const first = reveal ? speak([content.prompts.show, 300, ...[].concat(target || [])]) : wait(FAST ? 0 : world?.forked ? 900 : 500);
  first.then(() => wait(FAST ? 0 : 250)).then(whenRunning).then(async () => {
    if (!alive(token)) return;
    if (r.checkpoint !== r.from) {
      const line = trainingLine(r.checkpoint > 0 ? 'retour-refuge' : 'retour-debut');
      // the walk first: it clears the panel, and renderer.clear() stops the voice, so the line starts after it (B2:
      // started first, « Oups ! On retourne au refuge » was cancelled before a sound was heard)
      const walking = trainingWalk(token, r.checkpoint, { returning: true });
      const [walked] = await Promise.all([walking, line ? speak([line]) : null]);
      if (!walked || !alive(token)) return;
    }
    adv.recover(); run.index = adv.index; run.crystals = adv.index;
    run.locked = false; hud();
    renderStep();
  });
  return false;
}
/** After a right answer (or a question passed because its voice file cannot load): one step on, the crystal lands,
 * the refuge is announced, then the next question or the ending. */
async function trainingForward(token) {
  const adv = run?.adv;
  if (!adv || !alive(token) || !(await trainingWalk(token, adv.index + 1))) return;
  adv.next(); run.index = adv.index; run.crystals = adv.index;
  sfx.gem();
  run.locked = false; hud();
  if (adv.finished) return finishMission();
  const line = adv.index % REFUGE === 0 ? trainingLine('refuge') : null;
  if (line) { run.walking = true; hud(); await speak([line]); await whenRunning(); if (!alive(token)) return; run.walking = false; }
  renderStep();
}
/** Paillette walks to crystal `to` (back to a checkpoint with `returning`), with the online game's comic beat of that
 * crystal on the way; stay in the chosen world for the full round. */
async function trainingWalk(token, to, opts = {}) {
  renderer.clear(); $('#btnHelp').hidden = true; panelState();
  run.walking = true; sceneCalm(false); hud();
  const gag = opts.returning ? null : gagFor(to, sceneHabitat || wantHabitat);
  if (gag && !matchMedia('(prefers-reduced-motion: reduce)').matches) ambience.beat(gag);
  // a world still loading (just chosen) is waited for by world.js itself, so her place on the road stays right
  const moving = worldReady && world ? world.moveTo(to, { ...opts, reward: !opts.returning, comic: !!gag }) : wait(FAST ? 20 : 900);
  // never stuck on a walk (a scene that cannot load): at most nine seconds, a new world's loading included
  await Promise.race([moving, wait(FAST ? 60 : 9000)]);
  await whenRunning();
  if (!alive(token)) return false;
  run.walking = false;
  return true;
}
/* The world picker (online: the world's name → « Choisis ton monde », js/prototype/app.js openWorldPicker): the eleven
 * painted worlds, the current one ticked. Changing world keeps the question, the crystals and the round; never during
 * a walk or an answer's feedback. Her choice is kept (licorne.world-choice.v1) for the next rounds. */
let pickerFromPause = false;
function openWorldPicker() {
  if (!run?.adv || document.body.dataset.pscreen !== 'screenMission' || run.walking || run.locked || noSound) { sfx.boing(); return; }
  if (!paused) { setPaused(true); pausedAt = Date.now(); tick(); run.tickAt = null; stop(); world?.setPaused(true); ambience.pause(); }
  fillWorldPicker(HABITAT_ID[wantHabitat] ?? 0);
}
function fillWorldPicker(current) {
  const box = $('#worldChoices');
  if (!box.children.length) {
    for (const t of PAINTED_WORLDS) {
      const b = el('button', 'p-world-option', `<span class="p-world-pic" aria-hidden="true">${illustration(t.icon, 'p-ico')}</span><b>${esc(t.name)}</b><i class="p-world-tick" aria-hidden="true">${icon('check')}</i>`);
      b.type = 'button'; b.dataset.world = t.id; b.dataset.habitat = t.habitat; b.style.setProperty('--world-sky', t.sky);
      b.addEventListener('click', () => chooseWorld(t.id));
      box.append(b);
    }
  }
  for (const b of box.children) b.setAttribute('aria-pressed', String(Number(b.dataset.world) === current));
  openDialog($('#worldDialog'));
  $('#worldDialog').scrollTop = 0;
}
function chooseWorld(id) {
  const t = PAINTED_WORLDS.find(x => x.id === id);
  if (t && pendingUnit) {
    const unit = pendingUnit;
    pendingUnit = null;
    $('#worldDialog').close();
    worldMemory.choose(id);
    return startUnitReview(unit, id);
  }
  if (!t || !run?.adv) return;
  if (t.habitat !== wantHabitat) {
    if (world && worldReady) world.setTheme(id); else mountWorld(t.habitat);
    wantHabitat = t.habitat; run.theme = id;
  }
  worldMemory.choose(id);
  hud();
  $('#worldDialog').close();
}
/** The picker closes (its ▶, a world chosen, Escape): the round goes on, the question is heard again. */
function closedWorldPicker() {
  pendingUnit = null;
  if (!paused || !run) return;
  if (pickerFromPause) { pickerFromPause = false; }
  setPaused(false);
  run.tickAt = Date.now(); world?.setPaused(calm); ambience.resume();
  if (run.shownAt) run.shownAt += Date.now() - pausedAt;
  if (!run.locked) replay();
}

/** Any other ending (or the lists) takes the end card back to the missions' own layout. */
function trainingEndOff() {
  $('#screenEnd')?.classList.remove('tr-end');
  const other = $('#trOther'); if (other) other.hidden = true;
}

/* ---------- books and bedroom ---------- */
/** « Ma bibliothèque » (owner, 3 Dec): the ten albums of the fables first (a closed padlock until the fable's last
 * mission, « bientôt » while the fable is still being written), then the reading books of the path (Livres 1-7). */
function books() {
  const model = pathModel();
  paint('#screenBooks', currentWorld(model).habitat);
  show('screenBooks');
  const p = store.profile, box = $('#booksList'); box.replaceChildren();
  const shelf = (title, cls) => { const h = el('h2', 'p-section books-shelf ' + cls, esc(title)); box.append(h); const g = el('div', 'books ' + cls); box.append(g); return g; };
  const albumsShelf = shelf('Les albums des fables', 'books-albums');
  const files = usableFiles();
  albums(content, p, { all: testOn }).forEach(a0 => {
    // I2: an album the voice cannot tell yet (a clip not recorded or out of date) waits, « bientôt », like an unwritten
    // one: never a sound failure in the reader (adults' test mode shows it with captions)
    const voiced = testOn || !a0.ready || [...albumKeys(a0.fable)].every(k => files.has(k));
    const a = voiced ? a0 : { ...a0, readable: false, open: false, waiting: true };
    const cover = a.art?.cover;
    // Fables F1: an album can be opened from its fable's first episode (`readable`), its pages one by one
    const pic = a.readable && cover
      ? `<img class="alb-bg" src="${esc(cover.bg)}" alt="" loading="lazy" style="object-position:${cover.x}% 55%"><img class="alb-fg" src="${esc(cover.fg)}" alt="" loading="lazy">`
      : `<img class="alb-bg" src="${esc(thumb(a.habitat, true))}" alt="" loading="lazy">`;
    const total = a.fable?.album?.pages?.length || 0;
    const state = a.waiting ? ' · ses voix arrivent bientôt' : a.open ? '' : a.readable ? ` · ${a.pagesOpen} page${a.pagesOpen > 1 ? 's' : ''} sur ${total}, tout l’album après la mission ${a.unlock}` : a.ready ? ` · s’ouvre avec la mission ${a.fable?.days?.[0] ?? ''}` : ' · bientôt';
    const b = el('button', 'book-card album-card' + (a.readable ? '' : ' locked') + (a.ready ? '' : ' soon') + (a.readable && !a.open ? ' partial' : ''), `<span class="book-cover album-cover">${pic}${a.readable ? icon('book', 'book-badge') : icon('lock', 'book-badge')}${a.readable && !a.open ? `<span class="album-pages" aria-hidden="true">${[...Array(total)].map((_, k) => `<i class="${k < a.pagesOpen ? 'on' : ''}"></i>`).join('')}</span>` : ''}</span><span class="book-n">Album ${a.n}${a.ready ? '' : ' · bientôt'}</span><span class="book-t">${esc(a.title)}</span>`);
    b.type = 'button'; b.disabled = !a.readable; b.dataset.album = a.id;
    b.setAttribute('aria-label', `Album ${a.n} : ${a.title}${state ? ` (${state.slice(3)})` : ''}`);
    if (state) b.title = a.title + state;
    b.addEventListener('click', () => readAlbum(a.fable));
    albumsShelf.append(b);
  });
  // one cover per world: its painting, the book's title; a book not read yet is a pale cover with a padlock
  const booksShelf = shelf('Mes livres de lecture', 'books-reading');
  const worlds = worldModel(content, p, { next: store.nextDay() });
  content.missions.filter(m => m.kind === 'BOOK').forEach((m, i) => {
    // test mode (?tout) opens every book, like the albums
    const open = testOn || p.done[m.day], w = worlds[i] || worlds[0];
    const b = el('button', 'book-card' + (open ? '' : ' locked'), `<span class="book-cover"><img src="${thumb(w.habitat, !open)}" alt="" loading="lazy">${open ? icon('book', 'book-badge') : icon('lock', 'book-badge')}</span><span class="book-n">Livre ${i + 1}</span><span class="book-t">${esc(m.title.replace(/^Livre \d+ : /, ''))}</span>`);
    b.type = 'button'; b.disabled = !open; b.dataset.book = m.day;
    b.addEventListener('click', () => readBook(m));
    booksShelf.append(b);
  });
}
/** The album reader over the library (js/parcours/album.js); its events go to the parents' tracker.
 * An album's pictures are not installed (≤ 6 MB list): they are kept once its fable's last mission is done (keepAhead)
 * or here, at its first opening with a connection. Not kept and no connection: a friendly page, never a broken one. */
let albumView = null, albumOpening = null;
/** `back` (UI F1, alpha r1 bug 6): where closing the album goes; an album opened from its stone on the path goes back
 * to that path (« Fable suivante » waits there), one opened from the library stays in the library. */
function readAlbum(fable, { back = null } = {}) {
  if (!fable) return null;
  const files = albumFiles(content, fable.id);
  if (!files.length || typeof caches === 'undefined' || !navigator.serviceWorker?.controller) return openReader(fable, back);
  if (albumOpening) return albumOpening;
  albumOpening = countKept(files).then(async n => {
    if (n < files.length && (navigator.onLine === false || (await keepVoices(files, { width: 4 })).failed)) {
      const ch = chapters(content).find(c => c.id === fable.id);
      return (albumView = openAlbumUnavailable($('#albumReader'), fable, { picture: thumb(ch?.habitat || 'meadow'), onClose: () => { albumView = null; back?.(); } }));
    }
    return openReader(fable, back);
  }).catch(() => openReader(fable, back)).finally(() => { albumOpening = null; });
  return albumOpening;
}
function openReader(fable, back = null) {
  albumView = openAlbum($('#albumReader'), fable, {
    speak, stop, profile: store.profile, all: testOn, prompts: content.prompts,
    onEvent: kind => { try { store.update(q => { logEvent(q, fable.id, kind); }); } catch (e) { /* never blocks */ } track(FABLE_TRACK(kind), 'complete'); },
    onClose: () => { albumView = null; back?.(); }
  });
  return albumView;
}
/** What the parents' « Histoires » tab needs: each fable's state, the bedtime story, the original. */
const storiesApi = {
  state: () => storiesNow,
  bedtime: fable => openBedtime($('#bedtimeDialog'), fable, { speak, stop, onDone: () => { store.update(q => { logEvent(q, fable.id, 'bedtime'); }); track(FABLE_TRACK('bedtime'), 'complete'); } }),
  original: fable => { speak([fable.original.a]).then(done => { if (done) { store.update(q => { logEvent(q, fable.id, 'original'); }); } }); },
  usable: key => usableFiles().has(key),
  stop
};
function readBook(m) {
  const box = $('#bookReader'); box.hidden = false;
  box.innerHTML = `<div class="book-pages">${shortPages(content, m.day, m.story).map((s, i) => `<section class="book-page"><p>${esc(s.t)}</p><button type="button" class="p-listen" data-a="${esc(s.a)}" aria-label="Écouter">${icon('chapter-sounds')}</button><small>${i + 1}</small></section>`).join('')}${Number.isFinite(readingLimit(m.day)) ? '' : '<section class="book-page narr"><p>' + esc(m.narr.t) + '</p></section>'}</div><div class="book-tools"><button type="button" class="p-next" data-print>Imprimer</button><button type="button" class="p-next" data-close>Fermer</button></div>`;
  box.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => speak([b.dataset.a])));
  box.querySelector('[data-print]').addEventListener('click', () => { document.body.classList.add('printing-book'); window.print(); setTimeout(() => document.body.classList.remove('printing-book'), 500); });
  box.querySelector('[data-close]').addEventListener('click', () => { box.hidden = true; });
}
function room() {
  show('screenRoom');
  const p = store.profile, newest = p.chests[p.chests.length - 1];
  // her stars of the last two weeks (moved here from the home and the ending: the path shows her progress)
  calendar($('#homeCalendar'), p);
  const item = (art, names, i) => {
    const on = p.chests.includes(i), name = names[i].replace(/^\S+ /, '');
    const n = el('span', 'plush' + (on ? ' on' : '') + (on && i === newest && !p.roomSeen?.includes(i) ? ' new' : ''), `<b>${art(i)}</b>`);
    n.title = on ? name : 'Encore caché'; n.setAttribute('aria-label', on ? name : 'Encore caché'); return n;
  };
  // four shelves of five, like the plush bedroom world; drawn plushes and costumes (UX r5 plan, item 9)
  $('#roomPlush').replaceChildren(...PLUSH.map((_, i) => item(plushArt, PLUSH, i)));
  $('#roomCostumes').replaceChildren(...COSTUMES.map((_, i) => item(costumeArt, COSTUMES, i)));
  // the next chest as a drawn gauge of five notches (no sentence for her; the adult reads the label)
  // revisions (2 Dec): the next chest's five notches are its five missions, green once revised (yellow when only done)
  const nc = nextChest(p), days = nc ? Array.from({ length: 5 }, (_, i) => nc.g * 5 + i + 1) : [];
  const gauge = $('#roomChest');
  gauge.hidden = !nc;
  gauge.innerHTML = `<span class="room-chest-ico">${icon('chest')}</span><span class="room-notches">${days.map(d => `<i class="${isGreen(p, d) ? 'on green' : p.done[d] ? 'done' : ''}"></i>`).join('')}</span>`;
  gauge.setAttribute('aria-label', nc ? `Prochain coffre : ${nc.greens} mission${nc.greens > 1 ? 's' : ''} verte${nc.greens > 1 ? 's' : ''} sur 5 (missions ${days[0]} à ${days[4]} ; vert = mission et ses deux révisions faites)` : 'Tous les coffres sont ouverts');
  if (newest !== undefined) store.update(q => { q.roomSeen = [...new Set([...(q.roomSeen || []), newest])]; });
}

boot();
export { status };

/* Automated checks only: ?debug exposes a way to answer the current step. */
if (new URLSearchParams(location.search).has('debug')) {
  window.__parcours = {
    get run() { return run; }, get store() { return store; }, get content() { return content; }, get paused() { return paused; },
    get world() { return world; }, get worldReady() { return worldReady; }, get sceneHere() { return sceneHere(); }, get poster() { return !$('#pPoster').hidden; }, get begins() { return begins; }, get talking() { return isTalking(); },
    get noSound() { return noSound; }, get keeping() { return keeping; }, get testOn() { return testOn; }, voice() { return voiceState(); },
    usable(key) { return usableFiles().has(key); }, grown(day) { withGrown(mission(day)); }, playable(d) { return playable(d); },
    get ambience() { return ambience; },
    step() { return run?.session.steps[run.index]; },
    said() { return renderer.said; },
    replaySaid() { return renderer.capture(() => run?.handlers?.replay?.()); },
    end(opts) { rewards.earn(); store.update(p => { p.chests = [0, 1, 2]; }); endScreen({ title: 'Bravo !', sticker: true, spin: true, day: 12, crystals: 20, ...opts }); },
    map(n, opts) { return openMap(n, opts); }, worlds() { openWorlds(); },
    room() { room(); },
    get stories() { return storiesNow; }, get album() { return albumView; }, books() { books(); }, readAlbum(id) { return readAlbum(content.fables.find(f => f.id === id)); },
    storiesApi,
    start(day) { store.update(p => { for (let d = 1; d < day; d++) if (!p.done[d]) p.done[d] = { at: Date.now(), placed: true }; p.current = null; p.settings.limit = 999; }); startMission(day); },
    revise(day, n) { startRevision(day, n); },
    training(id, seed) { return id ? startTraining(id, seed) : openTraining(); }, get trainingData() { return trainingData; },
    round() { const a = run?.adv; return a ? { index: a.index, total: a.total, phase: a.phase, world: a.world, inWorld: a.inWorld, score: a.score, habitat: wantHabitat, scene: sceneHabitat, theme: world?.state?.().theme ?? null, walking: !!run.walking, locked: !!run.locked } : null; },
    pickWorld(id) { openWorldPicker(); chooseWorld(id); }, worldMemory: () => ({ chosen: worldMemory.chosen, completed: worldMemory.completed, start: worldMemory.start }), revision(day, n, seed = 1) { return buildRevision(content, day, n, store.profile, { seed }); },
    green(day) { return isGreen(store.profile, day); },
    correct() {
      const step = run?.session.steps[run.index];
      if (!step) return false;
      if (step.fmt === 'F6') return answer(step.answer, null);
      if (step.options && step.answer !== undefined) return answer(step.answer, document.querySelector(`[data-id="${step.answer}"]`));
      advance(); return true;
    },
    wrong() {
      const step = run?.session.steps[run.index];
      const o = step?.options?.find(x => x.id !== step.answer);
      return o ? answer(o.id, document.querySelector(`[data-id="${o.id}"]`)) : false;
    }
  };
}
