/* Paillette · 100 missions pour apprendre à lire — controller (screens, mission runner, rewards). */
import { buildMission, buildRemedial, buildPlacement, placementStart, buildWorkshop, workshopOpen, WORKSHOPS, check, STOPS, STOP_LABELS, STOP_ICONS } from './session.js';
import { illustration } from '../illustrations.js';
import { createStore, dayKey, STORE_KEY } from './store.js';
import { gateOpen, status } from './mastery.js';
import { newSeed } from './rng.js';
import { createRenderer } from './steps.js';
import { initVoice, speak, stop, sfx, setTestMode, setFast, coverage, has, isTalking } from './voice.js';
import { openParent } from './parent.js';
import { logDiag } from './diag.js';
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
const rewards = createRewards(safeStorage());
function safeStorage() { try { return window.localStorage; } catch (e) { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; } }

/* ---------- diagnostics: the last errors, kept for the parents' area ---------- */
const where = () => ({ step: run ? `${run.session.day}-${run.index}` : '' });
window.addEventListener('error', e => logDiag(e.message || e.type, where()));
window.addEventListener('unhandledrejection', e => logDiag(e.reason?.message || e.reason || 'rejection', where()));

/* ---------- flow guard: every delayed action checks the mission is still the same and waits while paused ---------- */
let testOn = false;
/** Every clip key a mission refers to (words, sentences, options, narration, title…), plus the shared prompts. */
function missionKeys(m) {
  const keys = new Set(Object.values(content.prompts));
  const walk = v => { if (typeof v === 'string') { if (/^(P[A-Z0-9]*|W|w|n|u|SY):/.test(v)) keys.add(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(m);
  return [...keys];
}
let paused = false, quitting = false, pausedAt = 0, otherTab = false, begins = 0;
/** Saved half-missions carry the engine version: an older one is restarted instead of resumed. */
const SESSION_VERSION = 5;
/** One action per tap: a second tap within 700 ms (double tap, impatient fingers) is ignored. */
const once = fn => { let at = 0; return (...a) => { if (Date.now() - at < 700) return; at = Date.now(); return fn(...a); }; };
const waiters = [];
const alive = token => !!token && run === token;
const whenRunning = () => (paused ? new Promise(r => waiters.push(r)) : Promise.resolve());
function setPaused(on) { paused = on; if (!on) waiters.splice(0).forEach(r => r()); }
/** Pause button, Escape, Back and a hidden page all land here. */
function openPause() {
  if (!run || paused || document.body.dataset.pscreen !== 'screenMission') return;
  setPaused(true); pausedAt = Date.now(); tick(); stop(); world?.setPaused(true);
  const d = $('#pauseDialog'); if (!d.open) d.showModal();
}
function resumeFromPause() {
  if (!paused) return;
  const d = $('#pauseDialog'); if (d.open) d.close();
  setPaused(false);
  if (!run) return;
  if (otherTab) {
    // progress changed in another window: take it as it is now instead of overwriting it
    otherTab = false;
    const mine = run.sessionId; store.reload(); run = null;
    return store.profile?.current?.sessionId === mine ? resume() : home();
  }
  run.tickAt = Date.now(); world?.setPaused(false);
  // the answer clock does not count the pause (response times feed the parents' speed per sound)
  if (run.shownAt) run.shownAt += Date.now() - pausedAt;
  if (!run.locked) replay();
}

/* ---------- the same game in another tab or window ---------- */
addEventListener('storage', e => {
  if (e.key !== STORE_KEY || !store) return;
  if (run && document.body.dataset.pscreen === 'screenMission') { otherTab = true; openPause(); note('Paillette joue aussi dans une autre fenêtre.'); return; }
  store.reload();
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
  if (id !== 'screenMission') { world?.setPaused(true); $('#caption').hidden = true; }
  if (was !== id) syncHistory(id);
}

/* ---------- sideways phones: question panel on the right, answers as cards (doors would hide behind it) ---------- */
const sideways = () => innerWidth > innerHeight && innerHeight < 540;
const narrow = () => innerWidth < 360;  // door signs would be smaller than a finger
// the adult's caption floats just above the question panel, whatever its height (never inside it, never over a card)
if (window.ResizeObserver) new ResizeObserver(() => {
  const r = document.getElementById('pPanel')?.getBoundingClientRect();
  if (r && r.height) document.documentElement.style.setProperty('--panel-h', Math.round(innerHeight - r.top) + 'px');
}).observe(document.getElementById('pPanel'));
let layoutSideways = sideways() || narrow();
addEventListener('resize', () => {
  const now = sideways() || narrow();
  if (now === layoutSideways) return;
  layoutSideways = now;
  if (run && document.body.dataset.pscreen === 'screenMission') offerDoors([...document.querySelectorAll('#pChoices .p-choice')]);
});
const mission = d => content.missions[d - 1];
const worldOf = d => content.worlds.find(w => w.missions.includes(d));

/* ---------- start ---------- */
async function boot() {
  try {
    content = await (await fetch('content/parcours/parcours-v3.json', { cache: 'no-cache' })).json();
  } catch (e) { $('#bootStatus').textContent = 'Le parcours ne peut pas se charger. Recharge la page.'; return; }
  store = createStore(safeStorage());
  setFast(FAST);
  await initVoice(content, { showCaption: t => { const c = $('#caption'); c.textContent = t; c.hidden = !t; } });
  setTestMode(new URLSearchParams(location.search).has('test') || store.profile?.settings.captions !== false);
  renderer = createRenderer({
    stim: $('#pStim'), choices: $('#pChoices'), actions: $('#pActions'), prompts: content.prompts, heldout: content.heldout.H7,
    answer: (value, button) => answer(value, button), next: () => advance(), doors: buttons => offerDoors(buttons),
    adult: items => store.update(p => p.adult.push({ day: run?.session.day, at: Date.now(), items, heldout: 'H7' }))
  });
  wire();
  if (!store.profile) setupScreen(); else home();
}

function wire() {
  $('#btnContinue').addEventListener('click', once(() => startNext()));
  $('#btnParent').addEventListener('click', () => openParent({ content, store, onClose: home, rewards }));
  $('#btnBooks').addEventListener('click', () => books());
  $('#btnRoom').addEventListener('click', () => room());
  $('#screenHome .p-hero-art').addEventListener('click', () => welcome());
  $('#btnPause').addEventListener('click', () => openPause());
  $('#pauseResume').addEventListener('click', () => resumeFromPause());
  // Escape / the dialog's own close: same as Continuer, unless she chose to stop
  $('#pauseDialog').addEventListener('close', () => { if (!quitting) resumeFromPause(); });
  $('#pauseQuit').addEventListener('click', () => { quitting = true; $('#pauseDialog').close(); quitting = false; leaveMission(); setPaused(false); });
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
  $('#setupWheel').checked = !!localStorage.getItem('licorne.rewards.v1');
  $('#setupStart').onclick = () => {
    const p = store.createProfile({ avatar, wheel: $('#setupWheel').checked, limit: Number($('#setupLimit').value), school: [...picked] });
    testOn = QS.has('test') || p.settings.captions !== false; setTestMode(testOn);
    home();
    return p;
  };
}

/* ---------- home ---------- */
function home() {
  run = null; stop();
  const p = store.profile;
  if (!p) return setupScreen();
  testOn = QS.has('test') || p.settings.captions !== false; setTestMode(testOn);
  show('screenHome');
  // Paillette introduces herself the first time the home screen opens (always after a tap on the setup screen)
  if (!p.welcomed) welcome();
  const d = store.nextDay(), m = mission(d), w = worldOf(d);
  const tired = store.minutesToday() >= p.settings.limit && !p.extraToday?.includes(dayKey());
  $('#homeStorage').hidden = store.persistent;
  $('#homeAvatar').textContent = p.avatar;
  $('#homeWorld').textContent = `Monde ${w.n} · ${w.title}`;
  $('#homeMission').textContent = `Mission ${d} · ${m.title}`;
  // a mission whose voices are missing never starts for the child (captions are for adults, she cannot read them)
  const cov = coverage(missionKeys(m));
  const voiceless = cov.missing.length > 0 && !testOn;
  $('#btnContinue').disabled = tired || voiceless;
  $('#homeTired').hidden = !(tired || voiceless);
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
  $('#homeAudio').textContent = voiceless
    ? `Pour les parents : les voix de la mission ${d} ne sont pas encore prêtes (${cov.missing.length} manquantes). Sur l’ordinateur : python3 tools/parcours/voice_build.py --generate --missions ${d}-${Math.min(100, d + 9)}`
    : `Mode test : ${cov.missing.length} voix de cette mission restent à générer (sous-titres affichés).`;
}

/** The four revision workshops, always visible next to the adventure; a workshop opens once it has something to revise. */
function workshops(p) {
  $('#homeWorkshops').replaceChildren(...WORKSHOPS.map(w => {
    const open = workshopOpen(w, p);
    const b = el('button', 'p-workshop' + (open ? '' : ' locked'), `${illustration(w.icon, 'p-workshop-icon')}<b>${w.title}</b><small>${open ? w.text : `🔒 après la mission ${w.after}`}</small>`);
    b.type = 'button'; b.disabled = !open; b.dataset.workshop = w.id;
    b.addEventListener('click', once(() => startWorkshop(w)));
    return b;
  }));
}

function startWorkshop(w) {
  const session = buildWorkshop(content, w.id, store.profile, { seed: newSeed() });
  if (!session.steps.length) return note('Rien à réviser pour l’instant.');
  // the same rule as missions: no workshop without its voices unless test mode is on
  const missing = coverage(missionKeys(session)).missing;
  if (missing.length && !testOn) return note(`Pour les parents : ${missing.length} voix manquantes pour cet atelier.`);
  begin(session);
}

/** Paillette introduces herself once (after a tap, so the audio is unlocked); tapping her plays it again. */
function welcome() {
  const hero = $('#screenHome .p-hero-art');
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
      b.disabled = !done && d !== next;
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
  // an unfinished workshop is not resumed by the adventure button
  if (p.current?.session?.kind === 'WORKSHOP') store.update(q => { q.current = null; });
  if (p.current && p.current.v !== SESSION_VERSION) store.update(q => { q.current = null; });
  else if (p.current && !p.current.finished) return resume();
  startMission(store.nextDay());
}

function startMission(day) {
  const p = store.profile, m = mission(day);
  // gate: a new correspondence waits until the previous one is secure (at most two short trainings in a row)
  const prev = previousNew(day);
  if (m.kind === 'NEW' && prev && !p.done[day] && !gateOpen(p.skills[prev]) && p.remediations < 2) {
    store.update(q => { q.remediations++; });
    return begin(buildRemedial(content, day, p, prev, newSeed()), 'Paillette te propose un petit entraînement.');
  }
  if (m.kind === 'NEW' && prev && !gateOpen(p.skills[prev]) && p.remediations >= 2)
    store.update(q => { if (!q.flags.some(f => f.skill === prev)) q.flags.push({ at: Date.now(), skill: prev, text: `Le son « ${content.graphemes[prev]?.g || prev} » reste fragile après deux entraînements : prenez 2 minutes avec l’activité « À la maison ».` }); });
  const card = Object.values(content.graphemes).find(c => c.skill === m.new);
  const testOut = !!card && p.settings.school.includes(card.g) && !p.done[day];
  begin(buildMission(content, day, p, { seed: newSeed(), testOut }));
}


function begin(session, notice) {
  const id = 'S' + Date.now().toString(36);
  begins++;
  store.update(p => { p.current = { session, index: 0, results: {}, sessionId: id, startedAt: Date.now(), v: SESSION_VERSION }; });
  enterMission(notice);
}
function resume() { enterMission('On reprend où tu t’étais arrêtée.'); }

function enterMission(notice) {
  const cur = store.profile.current;
  setPaused(false);
  run = { ...cur, crystals: cur.crystals || 0, tickAt: Date.now(), tries: 0, assisted: false, lastStop: null, locked: false };
  show('screenMission');
  const d = cur.session.day, m = d ? mission(d) : null;
  const ws = WORKSHOPS.find(w => w.id === cur.session.workshop);
  $('#mTitle').textContent = m ? `Mission ${d} · ${m.title}` : ws ? `Atelier · ${ws.title}` : 'Petit entraînement';
  hud();
  mountWorld(worldOf(d || Math.min(100, store.nextDay() || 1)).habitat);
  if (notice) note(notice);
  opening(run, m && cur.index === 0 ? m.titleAudio : (ws && cur.index === 0 ? content.prompts.workshop : null));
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
  if (!worldReady || !world) return false;
  if (sideways() || narrow()) { world.placeChoices([]); return false; }
  const short = buttons.length && buttons.length <= 3 && buttons.every(b => (b.textContent || '').trim().length <= 4);
  return world.placeChoices(short ? buttons : []);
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
      await Promise.all([worldReady ? world.moveTo(STOPS.indexOf(step.stop)) : wait(FAST ? 20 : 1200), speak([content.prompts['stop_' + step.stop]])]);
      await whenRunning();
      if (!alive(token)) return;
      fresh = true;
    }
    run.lastStop = step.stop;
  }
  $('#pStopName').textContent = STOP_LABELS[step.stop];
  run.tries = 0; run.assisted = false; run.shownAt = Date.now();
  run.handlers = renderer.render(step);
  $('#btnHelp').hidden = !run.handlers.help;
  // safety net: if the answers do not fit (very small screens), bring them into view rather than below the fold
  requestAnimationFrame(() => { const last = [...document.querySelectorAll('#pChoices .p-choice:not([data-road-door]), #pActions button, .p-pool')].pop(); if (last && last.getBoundingClientRect().bottom > innerHeight) last.scrollIntoView({ block: 'nearest' }); });
  if (run.handlers.help && !store.profile.helpHinted && run.session.kind !== 'PLACEMENT') {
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
  if (run.tries === 1 && step.scored && !run.results[step.id]) {
    store.answer(step, ok, { assisted: run.assisted, sessionId: run.sessionId, day: run.session.day, ms: Date.now() - run.shownAt });
    run.results[step.id] = { ok, assisted: run.assisted, ms: Date.now() - run.shownAt };
    if (step.testout && ok) run.testOk = (run.testOk || 0) + 1;
    if (run.session.kind === 'PLACEMENT') run.results[step.id].block = step.block;
    save();
  }
  if (ok) {
    run.locked = true;
    button?.classList.add('ok');
    sfx.ding();
    if (run.tries === 1 && step.scored && !run.assisted) {
      const n = ++run.crystals;
      setTimeout(() => { if (!alive(token)) return; sfx.gem(); const g = $('#mGems'); g.textContent = n; g.parentElement.classList.remove('bump'); void g.offsetWidth; g.parentElement.classList.add('bump'); }, 250);
    }
    world?.react('proud');
    const praise = content.positive[(run.index + run.tries) % content.positive.length];
    speak([praise]).then(() => wait(FAST ? 0 : 350)).then(whenRunning).then(() => { if (!alive(token)) return; run.locked = false; advance(); });
    return true;
  }
  button?.classList.add('no');
  setTimeout(() => button?.classList.remove('no'), 600);
  world?.react('encouraging');
  run.coolUntil = Date.now() + (FAST ? 0 : 900);
  if (run.tries === 1) { speak([content.prompts.again]).then(said => { if (said && alive(token)) run.handlers?.replay?.(); }); if (button) button.disabled = true; }
  else {
    // second miss: show the answer, model it, and bring an equivalent item back later in the session
    run.locked = true;
    document.querySelectorAll('#pChoices .p-choice, [data-road-door]').forEach(b => { if (b.dataset.id === step.answer) b.classList.add('ok', 'shown'); });
    // an item that was already brought back is not brought back again
    if (!step.retry) run.session.steps.splice(Math.min(run.session.steps.length, run.index + 4), 0, { ...step, id: step.id + 'r', scored: false, retry: true, intro: false });
    const target = step.word?.a || step.sound || step.sentence?.a;
    speak([content.prompts.show, 300, target]).then(() => wait(FAST ? 0 : 600)).then(whenRunning).then(() => { if (!alive(token)) return; run.locked = false; advance(); });
  }
  return false;
}

function save() {
  tick();
  if (otherTab) return;  // never overwrite what another window saved
  store.update(p => { p.current = { session: run.session, index: run.index, results: run.results, sessionId: run.sessionId, startedAt: run.startedAt, testOk: run.testOk || 0, crystals: run.crystals || 0, v: SESSION_VERSION }; });
}
function tick() { if (!run?.tickAt || otherTab) return; const min = (Date.now() - run.tickAt) / 60000; run.tickAt = Date.now(); if (min > 0 && min < 30) store.addMinutes(min); }

function advance() {
  if (!run) return;
  // placement stops at the first block that is not secure: no need to show her harder sounds
  if (run.session.kind === 'PLACEMENT') {
    const cur = run.session.steps[run.index], nxt = run.session.steps[run.index + 1];
    const failed = Object.values(run.results).some(r => r.block === cur?.block && !r.ok);
    if (failed && nxt && nxt.block !== cur.block) run.index = run.session.steps.length - 1;
  }
  run.index++;
  save();
  renderStep();
}

function leaveMission() {
  tick(); if (run) save(); stop(); world?.setPaused(true);
  if (otherTab) { otherTab = false; run = null; store.reload(); }
  home();
}

/* ---------- ending ritual ---------- */
async function finishMission() {
  tick();
  renderer.clear();
  const token = run, session = run.session, p = store.profile;
  const results = Object.values(run.results);
  const firstOk = results.filter(r => r.ok && !r.assisted).length;
  if (session.kind === 'PLACEMENT') {
    const start = placementStart(Object.values(run.results).map(r => ({ block: r.block, ok: r.ok })));
    store.update(q => { q.placement = { start, at: Date.now() }; for (let d = 1; d < start; d++) q.done[d] = { at: Date.now(), placed: true }; q.current = null; });
    run = null;
    return endScreen({ title: start > 1 ? `Tu connais déjà plein de sons ! On commence à la mission ${start}.` : 'C’est parti pour la première mission !', sticker: false });
  }
  if (session.kind === 'WORKSHOP') {
    const crystals = run.crystals;
    store.update(q => { q.current = null; q.sessions++; q.workshops = (q.workshops || 0) + 1; });
    run = null;
    return endScreen({ title: 'Atelier terminé ! Bravo !', sticker: false, crystals });
  }
  if (session.kind === 'REMEDIAL') {
    store.update(q => { q.current = null; q.sessions++; });
    run = null;
    return endScreen({ title: 'Bravo ! Le son est plus solide maintenant.', sticker: false });
  }
  const d = session.day;
  let chest = null, spin = false;
  store.update(q => {
    const first = !q.done[d];
    q.done[d] = { at: Date.now(), firstOk, scored: results.length };
    q.current = null; q.sessions++; q.remediations = 0;
    if (first) {
      q.stickers.push(d);
      const count = Object.values(q.done).filter(x => !x.placed).length;
      if (count % 5 === 0) { chest = q.chests.length; q.chests.push(chest); }
    }
    if (q.settings.wheel && q.wheelDay !== dayKey()) { q.wheelDay = dayKey(); spin = true; }
  });
  if (spin) rewards.earn();
  const crystals = run.crystals;
  if (worldReady && !FAST) await world.moveTo(STOPS.length);
  await whenRunning();
  if (!alive(token)) return;
  run = null;
  endScreen({ title: 'Belle aventure !', sticker: true, chest, spin, day: d, crystals });
}

function endScreen({ title, sticker, chest = null, spin = false, day = null, crystals = null }) {
  show('screenEnd');
  const p = store.profile, m = day ? mission(day) : null;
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
  $('#endGrown').hidden = !m || m.kind === 'CHECK';
  $('#endGrown').onclick = () => withGrown(m);
  const tired = store.minutesToday() >= p.settings.limit;
  $('#endNext').textContent = tired ? '🌙 Paillette va dormir. À demain !' : '🗺️ Retour à la carte';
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
function withGrown(m) {
  const box = $('#grownDialog');
  const list = box.querySelector('.grown-list'); list.replaceChildren();
  const items = [...m.words.filter(w => w.tiles.length >= 2).slice(0, 5).map(w => ({ t: w.t })), ...(m.story[0] ? [{ t: m.story[0].t }] : [])].map(x => ({ ...x, ok: null }));
  items.forEach(it => {
    const row = el('div', 'grown-row', `<span class="grown-text">${esc(it.t)}</span>`);
    ['✓', '✗'].forEach((s, i) => { const b = el('button', 'grown-mark', s); b.type = 'button'; b.addEventListener('click', () => { it.ok = i === 0; row.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); }); row.append(b); });
    list.append(row);
  });
  box.querySelector('.grown-save').onclick = () => { store.update(p => p.adult.push({ day: m.day, at: Date.now(), items })); box.close(); };
  box.showModal();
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
    step() { return run?.session.steps[run.index]; },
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
