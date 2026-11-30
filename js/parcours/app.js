/* Paillette · 100 missions pour apprendre à lire — controller (screens, mission runner, rewards). */
import { buildMission, buildRemedial, buildWorkshop, workshopOpen, WORKSHOPS, check, STOPS, STOP_LABELS, STOP_ICONS } from './session.js';
import { illustration } from '../illustrations.js';
import { createStore, dayKey, STORE_KEY } from './store.js';
import { gateOpen, status } from './mastery.js';
import { newSeed } from './rng.js';
import { createRenderer } from './steps.js';
import { doorsFit, onDoors } from './layout.js';
import { adultGate } from './gate.js';
import { initVoice, speak, stop, sfx, setTestMode, setFast, coverage, isTalking, clipFiles, voiceInfo, usableFiles, resetFailures, canPlay } from './voice.js';
import { keysIn, missionNeeds, firstLocked, sessionNeeds } from './voicecheck.js';
import { openParent } from './parent.js';
import { logDiag, logSound } from './diag.js';
import { registerOffline, keepVoices, persistStorage, onOfflineChange } from './offline.js';
import { ambience } from './ambience.js';
import { createRewards, PRIZES, SEGMENTS } from '../reward-store.js';

const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const HABITAT_ID = { meadow: 0, forest: 1, jungle: 2, beach: 3, ice: 4, clouds: 5, moon: 6, prehistoric: 7, desert: 8, fairy: 9, peluches: 10 };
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
const rewards = createRewards(safeStorage());
function safeStorage() { try { return window.localStorage; } catch (e) { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; } }

/* ---------- diagnostics: the last errors, kept for the parents' area ---------- */
const where = () => ({ step: run ? `${run.session.day}-${run.index}` : '' });
window.addEventListener('error', e => logDiag(e.message || e.type, where()));
window.addEventListener('unhandledrejection', e => logDiag(e.reason?.message || e.reason || 'rejection', where()));

/* ---------- flow guard: every delayed action checks the mission is still the same and waits while paused ---------- */
// adults' test mode (captions, voiceless missions): only with ?test or the parents' switch, which is off by default
let testOn = false;
// ?tout (adults, testing only): every mission and workshop open, no daily limit, captions for missing voices
const ALL = QS.has('tout');
const testMode = p => ALL || QS.has('test') || p?.settings.captions === true;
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
  run.tickAt = Date.now(); world?.setPaused(false); ambience.resume();
  // the answer clock does not count the pause (response times feed the parents' speed per sound)
  if (run.shownAt) run.shownAt += Date.now() - pausedAt;
  if (!run.locked) replay();
}

/* ---------- the same game in another tab or window ---------- */
let parentView = null;
addEventListener('storage', e => {
  if (e.key !== STORE_KEY || !store) return;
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
  else if (id && id !== 'screenHome' && id !== 'screenSetup') home();
});

function show(id) {
  $('#bootStatus').hidden = true;
  document.querySelectorAll('[data-screen]').forEach(s => { s.hidden = s.id !== id; });
  const was = document.body.dataset.pscreen;
  document.body.dataset.pscreen = id;
  if (id !== 'screenMission') { world?.setPaused(true); $('#caption').hidden = true; ambience.leave(); }
  if (was !== id) syncHistory(id);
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
addEventListener('resize', () => {
  const now = !doorsFit(innerWidth, innerHeight);
  if (now === layoutSideways) return;
  layoutSideways = now;
  if (run && document.body.dataset.pscreen === 'screenMission') offerDoors([...document.querySelectorAll('#pChoices .p-choice')]);
});
const mission = d => content.missions[d - 1];
const worldOf = d => content.worlds.find(w => w.missions.includes(d));

/* ---------- start ---------- */
async function boot() {
  // an old browser was told what it lacks (support.js): nothing more would work there
  if (window.__parcoursUnsupported) return;
  registerOffline();
  try {
    content = await (await fetch('content/parcours/parcours-v3.json', { cache: 'no-cache' })).json();
  } catch (e) { $('#bootStatus').textContent = 'Le parcours ne peut pas se charger. Recharge la page.'; return; }
  store = createStore(safeStorage());
  setFast(FAST);
  await initVoice(content, { showCaption: t => { const c = $('#caption'); c.textContent = t; c.hidden = !t; }, failure: soundFailed, pretend: VOICED });
  testOn = testMode(store.profile); setTestMode(testOn);
  // voices of the missions to come are kept on the device as soon as the offline worker takes over
  onOfflineChange(s => { if (s.worker === 'ready' && document.body.dataset.pscreen === 'screenHome') keepAhead(); });
  renderer = createRenderer({
    stim: $('#pStim'), choices: $('#pChoices'), actions: $('#pActions'), prompts: content.prompts, heldout: content.heldout.H7,
    answer: (value, button) => answer(value, button), next: () => advance(), doors: buttons => offerDoors(buttons),
    adult: items => store.update(p => p.adult.push({ day: run?.session.day, at: Date.now(), items, heldout: 'H7' }))
  });
  ambience.attach({ world: () => world, talking: isTalking, paused: () => paused, store: () => store, content: () => content });
  wire();
  if (!store.profile) setupScreen(); else home();
}

function wire() {
  $('#btnContinue').addEventListener('click', once(() => startNext()));
  $('#btnParent').addEventListener('click', () => { parentView = openParent({ content, store, onClose: home, show, voiceState }); });
  $('#btnBooks').addEventListener('click', () => books());
  $('#btnRoom').addEventListener('click', () => room());
  $('#screenHome .p-hero-art').addEventListener('click', () => welcome());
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
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (run) openPause(); else stop(); } });
}

/* ---------- first run (parent) ---------- */
function setupScreen() {
  show('screenSetup');
  const avatars = $('#setupAvatars'); avatars.replaceChildren();
  let avatar = '🦄';
  ['🦄', '🐻', '🦊', '🐰', '🐼', '🐸'].forEach(a => {
    const b = el('button', 'avatar' + (a === avatar ? ' on' : ''), a); b.type = 'button';
    b.addEventListener('click', () => { avatar = a; avatars.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
    avatars.append(b);
  });
  const school = $('#setupSchool'); school.replaceChildren();
  const picked = new Set();
  Object.values(content.graphemes).filter(g => g.day <= 42 && g.s).sort((a, b) => a.day - b.day).forEach(g => {
    const b = el('button', 'chip', esc(g.g)); b.type = 'button';
    b.addEventListener('click', () => { picked.has(g.g) ? picked.delete(g.g) : picked.add(g.g); b.classList.toggle('on'); });
    school.append(b);
  });
  // the family wheel (food, TV) is a parent's explicit choice: never ticked in advance
  $('#setupWheel').checked = false;
  $('#setupStart').onclick = () => {
    const p = store.createProfile({ avatar, wheel: $('#setupWheel').checked, limit: Number($('#setupLimit').value), school: [...picked] });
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
  // Paillette introduces herself the first time the home screen opens (always after a tap on the setup screen)
  if (!p.welcomed) welcome();
  const d = store.nextDay(), m = mission(d), w = worldOf(d);
  const tired = !ALL && store.minutesToday() >= p.settings.limit && !p.extraToday?.includes(dayKey());
  $('#homeStorage').hidden = store.persistent && !store.problem;
  if (store.problem) $('#homeStorage').textContent = '⚠️ Pour les parents : la progression enregistrée n’a pas pu être lue. Une copie a été gardée : voir Parents › Réglages › Sauvegarde.';
  $('#homeAvatar').textContent = p.avatar;
  $('#homeWorld').textContent = `Monde ${w.n} · ${w.title}`;
  $('#homeMission').textContent = `Mission ${d} · ${m.title}`;
  // a mission whose voices are missing or out of date never starts for the child (captions are for adults: she
  // cannot read them); a session also borrows the words of earlier missions, so every one of those is checked too
  const cov = coverage(missionNeeds(content, d));
  const voiceless = cov.missing.length > 0 && !testOn;
  $('#btnContinue').disabled = tired || voiceless;
  $('#homeTired').hidden = !(tired || voiceless);
  // a sleeping Paillette says it herself: the child cannot read « Paillette dort » (UX W5)
  $('#screenHome .p-hero-art').classList.toggle('p-asleep', tired || voiceless);
  if (tired && p.welcomed) speak([content.prompts.sleep]);
  const doneCount = Object.keys(p.done).length;
  $('#homeProgress').style.setProperty('--p', doneCount + '%');
  $('#homeProgressLabel').textContent = `${doneCount} / 100 missions`;
  calendar($('#homeCalendar'), p);
  workshops(p);
  map($('#homeMap'), p);
  $('#homeProfiles').replaceChildren(...store.profiles.filter(x => x.id !== p.id).map(x => {
    const b = el('button', 'avatar small', x.avatar); b.type = 'button'; b.setAttribute('aria-label', 'Changer de joueur');
    b.addEventListener('click', () => { store.select(x.id); home(); }); return b;
  }));
  $('#homeAudio').hidden = !cov.missing.length;
  const stale = cov.stale.length ? ` dont ${cov.stale.length} à réenregistrer (texte modifié)` : '';
  $('#homeAudio').textContent = voiceless
    ? `Pour les parents : les voix de la mission ${d} ne sont pas encore enregistrées (${cov.missing.length} voix${stale}). La mission s’ouvrira dès qu’elles seront ajoutées au jeu.`
    : `Mode test (adultes) : ${cov.missing.length} voix de cette mission manquent${stale} ; sous-titres affichés.`;
  keepAhead();
}

/** Keeps on the device (offline) the clips of the current session first, then of every mission up to a little
 * ahead of the child: the next one, what the workshops may revise, and the earlier words sessions borrow. */
let keeping = Promise.resolve(null);
function keepAhead(first = []) {
  const p = store.profile; if (!p || FAST) return keeping;
  const next = store.nextDay(), reached = Math.max(0, ...Object.keys(p.done).map(Number));
  const upTo = Math.min(100, Math.max(next + 1, reached + 5, 12));
  const keys = new Set([...first, ...missionNeeds(content, next), ...Object.values(content.prompts)]);
  content.missions.slice(0, upTo).forEach(x => keysIn(x, keys));
  Object.values(content.graphemes).forEach(g => { if (g.s && g.day <= upTo) keys.add(g.s); });
  keeping = keepVoices(clipFiles(keys));
  return keeping;
}

/** The four revision workshops, always visible next to the adventure; a workshop opens once it has something to revise. */
function workshops(p) {
  $('#homeWorkshops').replaceChildren(...WORKSHOPS.map(w => {
    const open = ALL || workshopOpen(w, p);
    const b = el('button', 'p-workshop' + (open ? '' : ' locked'), `${illustration(w.icon, 'p-workshop-icon')}<b>${w.title}</b><small>${open ? w.text : `🔒 après la mission ${w.after}`}</small>`);
    b.type = 'button'; b.disabled = !open; b.dataset.workshop = w.id;
    b.addEventListener('click', once(() => startWorkshop(w)));
    return b;
  }));
}

function startWorkshop(w) {
  // a workshop may revise games a little ahead of the adventure: draw again (a few times) if one has no voice yet
  let session = null;
  for (let i = 0; i < 6; i++) {
    session = buildWorkshop(content, w.id, store.profile, { seed: newSeed() + i });
    if (testOn || !coverage(sessionKeys(session)).missing.length) break;
  }
  // (a workshop opens only once it has something to revise: an empty one is a bug, logged for the parents' diagnostics)
  if (!session.steps.length) { logDiag('atelier sans exercice : ' + w.id, where()); return; }
  begin(session);
}

/** Paillette introduces herself once (after a tap, so the audio is unlocked); tapping her plays it again. */
function welcome() {
  const hero = $('#screenHome .p-hero-art');
  if (hero.classList.contains('p-asleep')) return speak([content.prompts.sleep]);
  hero.classList.add('talking');
  speak([content.prompts.welcome]).then(() => hero.classList.remove('talking'));
  store.update(p => { p.welcomed = true; });
}

function calendar(box, p) {
  box.replaceChildren();
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const day = new Date(today); day.setDate(today.getDate() - i);
    const k = dayKey(day);
    const played = (p.minutes[k] || 0) > 0;
    const c = el('span', 'cal' + (played ? ' on' : '') + (i === 0 ? ' today' : ''), played ? '⭐' : '');
    c.title = k; box.append(c);
  }
}

function map(box, p) {
  box.replaceChildren();
  const next = store.nextDay();
  content.worlds.forEach(w => {
    const sec = el('section', 'map-world');
    sec.append(el('h3', '', `${w.n}. ${esc(w.title)}`));
    const row = el('div', 'map-row');
    w.missions.forEach(d => {
      const m = mission(d), done = p.done[d];
      const b = el('button', 'node' + (done ? ' done' : '') + (d === next ? ' current' : '') + (m.kind === 'BOOK' ? ' book' : ''), m.kind === 'BOOK' ? '📕' : String(d));
      b.type = 'button'; b.title = `Mission ${d} · ${m.title}`;
      b.disabled = !ALL && ((!done && d !== next) || (!testOn && !dayVoiced(d)));
      b.addEventListener('click', once(() => startMission(d)));
      row.append(b);
    });
    sec.append(row); box.append(sec);
  });
}

/* ---------- mission flow ---------- */
function previousNew(d) {
  for (let x = d - 1; x >= 1; x--) { const m = mission(x); if (m.kind === 'NEW' && m.new && content.skills[m.new]) return m.new; }
  return null;
}

function startNext() {
  const p = store.profile;
  if (p.current && p.current.v !== SESSION_VERSION) store.update(q => { q.current = null; });
  else if (p.current && !p.current.finished) return resume();
  startMission(store.nextDay());
}

function startMission(day) {
  const p = store.profile, m = mission(day);
  // gate: a new correspondence waits until the previous one is secure (at most two short trainings in a row)
  const prev = previousNew(day);
  if (!ALL && m.kind === 'NEW' && prev && !p.done[day] && !gateOpen(p.skills[prev]) && p.remediations < 2) {
    store.update(q => { q.remediations++; });
    return begin(buildRemedial(content, day, p, prev, newSeed()), 'ui_remedial');
  }
  if (m.kind === 'NEW' && prev && !gateOpen(p.skills[prev]) && p.remediations >= 2)
    store.update(q => { if (!q.flags.some(f => f.skill === prev)) q.flags.push({ at: Date.now(), skill: prev, text: `Le son « ${content.graphemes[prev]?.g || prev} » reste fragile après deux entraînements : prenez 2 minutes avec l’activité « À la maison ».` }); });
  const card = Object.values(content.graphemes).find(c => c.skill === m.new);
  const testOut = !!card && p.settings.school.includes(card.g) && !p.done[day];
  begin(buildMission(content, day, p, { seed: newSeed(), testOut }));
}


/** Workshops have their own slot: opening one never replaces a half-finished mission. */
const slotOf = session => (session.kind === 'WORKSHOP' ? 'workshop' : 'current');

/** `notice`: the name of a spoken prompt (« ui_resume »…), shown and said when the mission opens. */
function begin(session, notice) {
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
  const cur = { session, index: 0, results: {}, sessionId: id, startedAt: Date.now(), v: SESSION_VERSION };
  const slot = slotOf(session);
  store.update(p => { p[slot] = cur; });
  enterMission(cur, notice);
  keepAhead([...sessionKeys(session)]);
}
function resume() { enterMission(store.profile.current, 'ui_resume'); }

/** Notices are said, not only written: she cannot read them (UX W5). */
function enterMission(cur, notice) {
  setPaused(false);
  resetFailures();
  run = { ...cur, slot: slotOf(cur.session), crystals: cur.crystals || 0, tickAt: Date.now(), tries: 0, assisted: false, lastStop: null, locked: false };
  show('screenMission');
  const d = cur.session.day, m = d ? mission(d) : null;
  const ws = WORKSHOPS.find(w => w.id === cur.session.workshop);
  $('#mTitle').textContent = cur.session.kind === 'REMEDIAL' ? 'Petit entraînement' : m ? `Mission ${d} · ${m.title}` : ws ? `Atelier · ${ws.title}` : 'Petit entraînement';
  renderer.reset();
  hud();
  mountWorld(worldOf(d || Math.min(100, store.nextDay() || 1)).habitat);
  ambience.mission(run, worldOf(d || Math.min(100, store.nextDay() || 1)));
  const title = cur.session.kind === 'REMEDIAL' ? null : m && cur.index === 0 ? m.titleAudio : (ws && cur.index === 0 ? content.prompts.workshop : null);
  const told = notice ? tell(notice) : null;
  opening(run, told ? [told, 300, title] : title);
}

/** Every mission (and every resume) opens on the first stop's card while the painted world loads, with the title
 * and the stop's cue: nothing jumps from cards to doors, and the title is heard before the first instruction. */
async function opening(token, title) {
  const step = run.session.steps[run.index];
  if (!step) return renderStep();
  renderer.clear(); $('#btnHelp').hidden = true; $('#pStopName').textContent = '';
  $('#pStim').append(stopCard(step.stop));
  run.handlers = { replay: () => speak([title, 300, content.prompts['stop_' + step.stop]]) };
  const t0 = Date.now();
  const said = speak([title, title ? 300 : 0, content.prompts['stop_' + step.stop]]);
  while (!FAST && !worldReady && !$('#pWorld').classList.contains('pilot-world-static') && Date.now() - t0 < 3000) await wait(100);
  // the scene reports ready before it has faded in: keep the card at least 1.6 s so the doors never float on an empty sky
  if (!FAST) await wait(Math.max(0, 1600 - (Date.now() - t0)));
  await Promise.race([said, wait(FAST ? 0 : 4000)]);
  await whenRunning();
  if (!alive(token)) return;
  run.lastStop = step.stop;
  renderStep();
}

function stopCard(stop) {
  const all = STOPS.filter(s => run.session.steps.some(x => x.stop === s));
  return el('div', 'p-stopcard', `<span class="p-stopcard-icon">${STOP_ICONS[stop]}</span><b>${STOP_LABELS[stop]}</b><small>Étape ${all.indexOf(stop) + 1} sur ${all.length}</small>`);
}

const STORYBOOK = { meadow: 'meadow.jpg', forest: 'forest.webp', jungle: 'jungle.webp', beach: 'beach.webp', ice: 'ice.webp', peluches: 'peluches.webp', fairy: 'fairy.webp' };
function mountWorld(habitat) {
  // the world's painting shows at once and stays if the live scene cannot load; the scene covers it when painted
  $('#pWorld').style.background = `#cfe3d6 url(assets/storybook/${STORYBOOK[habitat] || 'meadow.jpg'}) center/cover no-repeat`;
  if (NOWORLD) { $('#pWorld').classList.add('pilot-world-static'); return; }
  const target = HABITAT_ID[habitat] ?? 0;
  const at = STOPS.indexOf(run.session.steps[run.index]?.stop ?? 'warm');
  if (world) { world.reset(STOPS.length + 1, target, Math.max(0, at)); world.setPaused(false); return; }
  import('../meadow/world.js?v=monde-21').then(({ createWorld }) => {
    world = createWorld($('#pWorld'), {
      onReady() { worldReady = true; world.reset(STOPS.length + 1, target, Math.max(0, at)); world.setPaused(false); },
      onError() { $('#pWorld').classList.add('pilot-world-static'); }
    });
  }).catch(() => $('#pWorld').classList.add('pilot-world-static'));
}

function offerDoors(buttons) {
  document.body.classList.toggle('p-has-cards', buttons.length > 0);
  if (!worldReady || !world) return false;
  const doors = doorsFit(innerWidth, innerHeight) && buttons.length > 0 && onDoors(run?.session.steps[run.index]);
  const placed = world.placeChoices(doors ? buttons : []);
  document.body.classList.toggle('p-has-cards', buttons.length > 0 && !placed);
  return placed;
}

function hud() {
  const steps = run.session.steps, step = steps[run.index];
  const dots = $('#mStops'); dots.replaceChildren();
  const stopsHere = STOPS.filter(s => steps.some(x => x.stop === s));
  stopsHere.forEach(s => {
    const cur = step && s === step.stop, past = step ? stopsHere.indexOf(s) < stopsHere.indexOf(step.stop) : true;
    const n = el('span', 'stop' + (cur ? ' cur' : '') + (past ? ' past' : ''), `<i aria-hidden="true">${STOP_ICONS[s]}</i>${cur ? `<b>${STOP_LABELS[s]}</b>` : ''}`);
    n.setAttribute('aria-label', STOP_LABELS[s]);
    dots.append(n);
  });
  $('#mGems').textContent = run.crystals;
  const scored = steps.filter(s => s.scored).length, doneScored = steps.slice(0, run.index).filter(s => s.scored).length;
  $('#mBar').style.setProperty('--p', Math.round(doneScored / Math.max(1, scored) * 100) + '%');
}

function note(text) { const n = $('#mNote'); n.textContent = text; n.hidden = false; clearTimeout(note.t); note.t = setTimeout(() => { n.hidden = true; }, 3500); }
/** A notice for the child (« ui_resume », « ui_remedial », « ui_othertab »): she cannot read it, so it is a spoken
 * prompt whose own text is shown (UX W5). Returns the clip key, said in order with what follows. */
function tell(name) {
  const key = content.prompts[name];
  if (!key) return null;
  note(content.captions?.[key] || '');
  return key;
}

async function renderStep() {
  if (!run) return;
  const step = run.session.steps[run.index];
  if (!step) return finishMission();
  if (step.fmt === 'MODEL' && step.skipIfTestOut && run.testOk >= 5) { run.index++; return renderStep(); }
  let fresh = false;
  if (run.lastStop !== step.stop) {
    if (run.lastStop !== null) {
      // the walk to the next stop becomes a short announcement instead of an empty panel
      renderer.clear(); hud(); $('#btnHelp').hidden = true;
      $('#pStopName').textContent = '';
      $('#pStim').append(stopCard(step.stop));
      const token = run;
      // the ear button during the walk repeats the stop's cue, not the previous item
      run.handlers = { replay: () => speak([content.prompts['stop_' + step.stop]]) };
      await Promise.all([worldReady ? world.moveTo(STOPS.indexOf(step.stop)) : wait(FAST ? 20 : 1200), ambience.walk(run, () => speak([content.prompts['stop_' + step.stop]]))]);
      await whenRunning();
      if (!alive(token)) return;
      fresh = true;
    }
    run.lastStop = step.stop;
  }
  $('#pStopName').textContent = STOP_LABELS[step.stop];
  // a clip of this item that cannot be played makes it « silent »: her answer is then not evidence
  run.tries = 0; run.assisted = false; run.silent = false; run.shownAt = Date.now();
  run.handlers = renderer.render(step); ambience.item(step, run);
  $('#btnHelp').hidden = !run.handlers.help;
  // safety net: if the answers do not fit (very small screens), bring them into view rather than below the fold
  requestAnimationFrame(() => { const last = [...document.querySelectorAll('#pChoices .p-choice:not([data-road-door]), #pActions button, .p-pool')].pop(); if (last && last.getBoundingClientRect().bottom > innerHeight) last.scrollIntoView({ block: 'nearest' }); });
  if (run.handlers.help && !store.profile.helpHinted) {
    // the bulb is explained once, only if she hesitates
    const at = run.index, token = run;
    setTimeout(() => {
      if (!alive(token) || paused || run.index !== at || run.tries || run.locked || store.profile.helpHinted) return;
      store.update(p => { p.helpHinted = true; });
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
  if (store.profile.demoDone || !step.options || !step.scored) return;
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
  // locked during feedback; after a miss, taps are ignored briefly so "essaie encore" is heard
  if (!step || run.locked || Date.now() < (run.coolUntil || 0)) return false;
  const token = run;
  const ok = check(step, value);
  run.tries++;
  // first answer only, and never twice for the same item (e.g. after a reload in the middle of its praise)
  // a guess made while the item could not be heard is not practice: nothing is recorded (the item comes back with sound)
  if (run.tries === 1 && step.scored && !run.results[step.id] && !run.silent) {
    store.answer(step, ok, { assisted: run.assisted, sessionId: run.sessionId, day: run.session.day, ms: Date.now() - run.shownAt, chose: typeof value === 'string' ? value : undefined });
    run.results[step.id] = { ok, assisted: run.assisted, ms: Date.now() - run.shownAt };
    if (step.testout && ok) run.testOk = (run.testOk || 0) + 1;
    save();
  }
  if (ok) {
    run.locked = true;
    button?.classList.add('ok');
    ambience.right(step, run);
    if (run.tries === 1 && step.scored && !run.assisted) {
      const n = ++run.crystals;
      setTimeout(() => { if (!alive(token)) return; const g = $('#mGems'); g.textContent = n; g.parentElement.classList.remove('bump'); void g.offsetWidth; g.parentElement.classList.add('bump'); }, 250);
    }
    world?.react('proud');
    // the shared praise fits every format (« Bien lu ! » never follows a listening game: layout.test.mjs)
    const praise = content.positive[(run.index + run.tries) % content.positive.length];
    speak([praise]).then(() => wait(FAST ? 0 : 350)).then(whenRunning).then(() => { if (!alive(token)) return; run.locked = false; advance(); });
    return true;
  }
  button?.classList.add('no');
  setTimeout(() => button?.classList.remove('no'), 600);
  world?.react('encouraging'); ambience.wrong(step, run);
  run.coolUntil = Date.now() + (FAST ? 0 : 900);
  if (run.tries === 1) { speak([content.prompts.again]).then(said => { if (said && alive(token)) run.handlers?.replay?.(); }); if (button) button.disabled = true; }
  else {
    // second miss: show the answer, model it, and bring an equivalent item back later in the session
    run.locked = true; ambience.shown(step, run);
    document.querySelectorAll('#pChoices .p-choice, [data-road-door]').forEach(b => { if (b.dataset.id === step.answer) b.classList.add('ok', 'shown'); });
    run.handlers?.reveal?.();  // built words: the right spelling appears in the slots
    // an item that was already brought back is not brought back again
    if (!step.retry) run.session.steps.splice(Math.min(run.session.steps.length, run.index + 4), 0, { ...step, id: step.id + 'r', scored: false, retry: true, intro: false });
    const target = step.word?.a || step.sound || step.sentence?.a;
    speak([content.prompts.show, 300, target]).then(() => wait(FAST ? 0 : 600)).then(whenRunning).then(() => { if (!alive(token)) return; run.locked = false; advance(); });
  }
  return false;
}

function save() {
  tick();
  // never overwrite what another window saved; a finished mission is never saved again (it would come back)
  if (otherTab || !run || run.finished) return;
  const slot = run.slot;
  store.update(p => { p[slot] = { session: run.session, index: run.index, results: run.results, sessionId: run.sessionId, startedAt: run.startedAt, testOk: run.testOk || 0, crystals: run.crystals || 0, v: SESSION_VERSION }; });
}
/** Play time: counted from the last tick while the mission runs (the clock stops on pause and on « pas de son »). */
function tick() { if (!run?.tickAt || otherTab) return; const min = (Date.now() - run.tickAt) / 60000; run.tickAt = Date.now(); if (min > 0 && min < 30) store.addMinutes(min); }

function advance() {
  if (!run) return;
  run.index++;
  save();
  renderStep();
}

function leaveMission() {
  tick(); if (run) save(); stop(); world?.setPaused(true);
  if (otherTab) { otherTab = false; run = null; store.reload(); }
  home();  // a mission that was finished during its final walk shows its ending there, once
}

/* ---------- no sound: never go on silently ---------- */
function soundFailed({ key, reason, streak }) {
  if (noSound) return;  // the « pas de son » screen is open: its own line may fail too, that is expected
  logSound({ key, reason, step: where().step });
  if (!run || document.body.dataset.pscreen !== 'screenMission') return;
  run.silent = true;
  if (streak >= 2 && !paused) openNoSound(reason);
}
/** A picture-only screen (Paillette, a crossed speaker, « try again » and the house). It pauses the mission like the
 * pause screen; a sound that needs no file plays, then the line itself if that one still works. */
function openNoSound(reason) {
  noSound = true;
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
  if (!ok) { sfx.boing(); logDiag('pas de son : nouvel essai sans succès', where()); return; }
  closeNoSound(); resetFailures();
  setPaused(false); run.tickAt = Date.now(); world?.setPaused(false);
  if (run.shownAt) run.shownAt += Date.now() - pausedAt;
  // the item starts again with its sound (a walk or the opening goes on by itself)
  if (!run.locked && !document.querySelector('#pStim .p-stopcard')) renderStep();
}

/* ---------- ending ritual ---------- */
async function finishMission() {
  tick();
  renderer.clear();
  const token = run, session = run.session;
  run.finished = true;  // from now on this run is never saved again (a quit during the final walk, a reload)
  const results = Object.values(run.results);
  const firstOk = results.filter(r => r.ok && !r.assisted).length;
  if (session.kind === 'WORKSHOP') {
    const crystals = run.crystals;
    store.update(q => { q.workshop = null; q.sessions++; q.workshops = (q.workshops || 0) + 1; });
    run = null;
    return endScreen({ title: 'Atelier terminé ! Bravo !', sticker: false, crystals });
  }
  if (session.kind === 'REMEDIAL') {
    store.update(q => { q.current = null; q.sessions++; });
    run = null;
    return endScreen({ title: 'Bravo ! Le son est plus solide maintenant.', sticker: false });
  }
  const d = session.day;
  let ending = null;
  store.update(q => {
    const first = store.finishDay(q, d, { firstOk, scored: results.length });
    q.current = null; q.sessions++; q.remediations = 0;
    let chest = null, spin = false;
    if (first) {
      q.stickers.push(d);
      const count = Object.values(q.done).filter(x => !x.placed).length;
      if (count % 5 === 0) { chest = q.chests.length; q.chests.push(chest); }
    }
    if (q.settings.wheel && q.wheelDay !== dayKey()) { q.wheelDay = dayKey(); spin = true; }
    // kept until it is shown: leaving during the walk or reloading still shows this ending once
    ending = q.pendingEnd = { title: 'Belle aventure !', sticker: true, chest, spin, day: d, crystals: token.crystals };
  });
  if (!ending) { run = null; return home(); }
  if (ending.spin) rewards.earn();
  if (worldReady && !FAST) await world.moveTo(STOPS.length);
  await whenRunning();
  if (!alive(token)) return;
  run = null;
  endScreen(ending);
}

function endScreen({ title, sticker, chest = null, spin = false, day = null, crystals = null }) {
  show('screenEnd');
  const p = store.profile, m = day ? mission(day) : null;
  if (p.pendingEnd) store.update(q => { q.pendingEnd = null; });
  $('#endTitle').textContent = title;
  $('#endSticker').hidden = !sticker;
  $('#endGems').hidden = crystals === null;
  $('#endGems').textContent = `💎 ${crystals} cristaux trouvés`;
  // the sticker lands on the two-week strip
  $('#endStrip').hidden = !sticker;
  if (sticker) { calendar($('#endStrip'), p); $('#endStrip').lastElementChild?.classList.add('land'); }
  // chest progress: five missions per chest, never lost
  const count = Object.values(p.done).filter(x => !x.placed).length, left = 5 - (count % 5);
  $('#endChestBar').hidden = !sticker || chest !== null;
  $('#endChestBar').innerHTML = `<span class="dots">${'●'.repeat(5 - left)}${'○'.repeat(left)}</span> encore ${left} mission${left > 1 ? 's' : ''} avant le coffre 🎁`;
  // tomorrow: a new sound is teased by its voice, not its letter
  const nd = store.nextDay(), nm = nd && nd <= 100 ? mission(nd) : null;
  const nextCard = nm && nm.kind === 'NEW' ? Object.values(content.graphemes).find(c => c.skill === nm.new) : null;
  $('#endTomorrow').hidden = !sticker || !nm;
  $('#endTomorrow').innerHTML = nextCard ? `<span class="p-mystery">?</span><span>Demain : un nouveau son</span><button type="button" class="p-listen" aria-label="Écouter le son de demain">🔊</button>` : (nm ? `<span class="p-mystery">📕</span><span>Demain : ${esc(nm.title)}</span>` : '');
  $('#endTomorrow').querySelector('button')?.addEventListener('click', () => speak([content.prompts.tomorrow, 300, nextCard.s]));
  $('#endChest').hidden = chest === null;
  if (chest !== null) $('#endChestText').textContent = `${PLUSH[chest % PLUSH.length]} et ${COSTUMES[chest % COSTUMES.length]} pour Paillette !`;
  $('#endSpin').hidden = !spin;
  $('#endSpin').onclick = once(() => spinWheel());
  $('#endHome').hidden = !m?.home;
  if (m) $('#endHomeText').textContent = m.home;
  $('#endGrown').hidden = !m || m.kind === 'CHECK' || !grownItems(m).length;
  $('#endGrown').onclick = () => withGrown(m);
  const tired = !ALL && store.minutesToday() >= p.settings.limit;
  $('#endNext').textContent = tired ? '🌙 Paillette va dormir. À demain !' : '🏠 Retour';
  speak([tired ? content.prompts.sleep : content.prompts.end]);
  if (chest !== null) setTimeout(() => { sfx.fanfare(); speak([content.prompts.chest]); }, 2200);
}

function spinWheel() {
  const r = rewards.spin();
  $('#endSpin').hidden = true;
  if (!r) return;
  const box = $('#endWheel'), n = SEGMENTS.length, slice = 360 / n;
  box.hidden = false;
  const grad = SEGMENTS.map((pz, i) => `${PRIZES[pz].color} ${i * slice}deg ${(i + 1) * slice}deg`).join(',');
  const icons = SEGMENTS.map((pz, i) => {
    const a = (i * slice + slice / 2) * Math.PI / 180;
    return `<span style="left:${(50 + 36 * Math.sin(a)).toFixed(1)}%;top:${(50 - 36 * Math.cos(a)).toFixed(1)}%;transform:rotate(${i * slice + slice / 2}deg)">${PRIZES[pz].icon}</span>`;
  }).join('');
  box.innerHTML = `<div class="wheel-wrap"><b class="wheel-pointer" aria-hidden="true">▼</b><div class="wheel-disc" style="background:conic-gradient(${grad})">${icons}</div></div><p class="prize" hidden></p>`;
  const disc = box.querySelector('.wheel-disc');
  // land the middle of the drawn segment under the pointer, after a few turns
  const target = 360 * 5 + (360 - (r.segment * slice + slice / 2));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  requestAnimationFrame(() => { disc.style.transition = reduce ? 'none' : 'transform 3.2s cubic-bezier(.15,.85,.25,1)'; disc.style.transform = `rotate(${target}deg)`; });
  setTimeout(() => { const pr = box.querySelector('.prize'); pr.textContent = `${r.prize.icon} ${r.prize.label} !`; pr.hidden = false; sfx.fanfare(); }, reduce ? 200 : 3400);
}

/* ---------- reading aloud with an adult (F10) ---------- */
const grownItems = m => [...m.words.filter(w => w.tiles.length >= 2).slice(0, 5).map(w => ({ t: w.t })), ...(m.story[0] ? [{ t: m.story[0].t }] : [])].map(x => ({ ...x, ok: null }));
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

/* ---------- books and bedroom ---------- */
function books() {
  show('screenBooks');
  const p = store.profile, box = $('#booksList'); box.replaceChildren();
  content.missions.filter(m => m.kind === 'BOOK').forEach((m, i) => {
    const open = p.done[m.day];
    const b = el('button', 'book-card' + (open ? '' : ' locked'), `<span class="book-n">📕 Livre ${i + 1}</span><span>${esc(m.title.replace(/^Livre \d+ : /, ''))}</span>`);
    b.type = 'button'; b.disabled = !open;
    b.addEventListener('click', () => readBook(m));
    box.append(b);
  });
}
function readBook(m) {
  const box = $('#bookReader'); box.hidden = false;
  box.innerHTML = `<div class="book-pages">${m.story.map((s, i) => `<section class="book-page"><p>${esc(s.t)}</p><button type="button" class="p-listen" data-a="${esc(s.a)}">🔊</button><small>${i + 1}</small></section>`).join('')}<section class="book-page narr"><p>${esc(m.narr.t)}</p></section></div><div class="book-tools"><button type="button" class="p-next" data-print>Imprimer</button><button type="button" class="p-next" data-close>Fermer</button></div>`;
  box.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => speak([b.dataset.a])));
  box.querySelector('[data-print]').addEventListener('click', () => { document.body.classList.add('printing-book'); window.print(); setTimeout(() => document.body.classList.remove('printing-book'), 500); });
  box.querySelector('[data-close]').addEventListener('click', () => { box.hidden = true; });
}
function room() {
  show('screenRoom');
  const p = store.profile, newest = p.chests[p.chests.length - 1];
  const item = (list, i) => {
    const on = p.chests.includes(i), [icon, ...name] = list[i].split(' ');
    const n = el('span', 'plush' + (on ? ' on' : '') + (on && i === newest && !p.roomSeen?.includes(i) ? ' new' : ''), `<b>${icon}</b>${on ? `<small>${esc(name.join(' '))}</small>` : ''}`);
    n.title = on ? list[i] : 'Encore caché'; return n;
  };
  // four shelves of five, like the plush bedroom world
  $('#roomPlush').replaceChildren(...PLUSH.map((_, i) => item(PLUSH, i)));
  $('#roomCostumes').replaceChildren(...COSTUMES.map((_, i) => item(COSTUMES, i)));
  const left = 5 - (Object.values(p.done).filter(x => !x.placed).length % 5);
  $('#roomStickers').textContent = `⭐ ${p.stickers.length} autocollants · 🎁 prochain coffre dans ${left} mission${left > 1 ? 's' : ''}`;
  if (newest !== undefined) store.update(q => { q.roomSeen = [...new Set([...(q.roomSeen || []), newest])]; });
}

boot();
export { status };

/* Automated checks only: ?debug exposes a way to answer the current step. */
if (new URLSearchParams(location.search).has('debug')) {
  window.__parcours = {
    get run() { return run; }, get store() { return store; }, get content() { return content; }, get paused() { return paused; },
    get world() { return world; }, get worldReady() { return worldReady; }, get begins() { return begins; }, get talking() { return isTalking(); },
    get noSound() { return noSound; }, get keeping() { return keeping; }, get testOn() { return testOn; }, voice() { return voiceState(); },
    usable(key) { return usableFiles().has(key); }, grown(day) { withGrown(mission(day)); },
    get ambience() { return ambience; },
    step() { return run?.session.steps[run.index]; },
    said() { return renderer.said; },
    replaySaid() { return renderer.capture(() => run?.handlers?.replay?.()); },
    end(opts) { rewards.earn(); store.update(p => { p.chests = [0, 1, 2]; }); endScreen({ title: 'Belle aventure !', sticker: true, spin: true, day: 12, crystals: 20, ...opts }); },
    room() { room(); },
    start(day) { store.update(p => { for (let d = 1; d < day; d++) if (!p.done[d]) p.done[d] = { at: Date.now(), placed: true }; p.current = null; p.settings.limit = 999; }); startMission(day); },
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
