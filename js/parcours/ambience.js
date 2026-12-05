/* Paillette 100 jours — sound and presence during a mission: the world's music, the effects, Paillette's babble,
 * the lanterns that light one per solved item, one comic beat on a walk, and taps on Paillette, Momo and the animals.
 * app.js calls a few hooks; everything here is fire-and-forget: it never blocks an answer and never records one.
 */
import { audio, setOutputs } from '../audio.js?v=review-16';
import { createMusic, quietStep, audioSettings, motifIndex, motifMidi, midiHz } from './music.js';
import { createSfx, rateLimiter } from './sfx.js';
import { STOPS } from './session.js';
import { nextGag, gagById, fitsHabitat, REDUCED_CUES, REACTION_SOUND } from '../meadow/gags.js?v=monde-21';

export const music = createMusic({ context: () => audio() });
export const fx = createSfx({ context: () => audio(), out: () => music.buses()?.fx ?? null, enabled: () => settings.effects });
let settings = { music: 'douce', effects: true };
let deps = null, current = null, timers = [], release = null;
const taps = rateLimiter(1200);
const stats = { pokes: 0, reactions: 0, sounds: [], gags: [] };
// what children tap: everything that is not a control, the question panel, the header or a door sign
const CONTROLS = 'button, a, input, select, textarea, dialog, [role="button"], .p-panel, .p-mission-head, .p-hud, [data-road-door], .p-note, .p-caption';
const MISSION_KINDS = kind => !['REMEDIAL', 'WORKSHOP', 'PLACEMENT'].includes(kind);

function later(ms, fn) { const t = setTimeout(() => { timers = timers.filter(x => x !== t); fn(); }, ms); timers.push(t); return t; }
function clearLater() { timers.forEach(clearTimeout); timers = []; }
function sound([kind, name], delay = 0) {
  stats.sounds.push(kind + ':' + name); if (stats.sounds.length > 40) stats.sounds.shift();
  return kind === 'sfx' ? fx.play(name, delay) : fx.babble(name, delay);
}
/** Music layers before the Lumis exist (D1): one per NEW mission done in this world, at most eight. */
export function worldLayers(content, profile, day) {
  const w = content?.worlds?.find(x => x.missions.includes(day));
  if (!w || !profile) return 0;
  return Math.min(8, w.missions.filter(d => profile.done?.[d] && !profile.done[d].placed && content.missions[d - 1]?.kind === 'NEW').length);
}
/** The walk that carries the mission's comic beat: into « Construction » when there is one, else the middle walk. */
export function gagWalk(steps) {
  const stops = [...new Set(steps.map(s => s.stop))];
  if (stops.length < 2) return null;
  return stops.includes('build') && stops.indexOf('build') > 0 ? 'build' : stops[Math.ceil(stops.length / 2)];
}
/** Lanterns of a stop: one per scored item; lit = those already completed (before `index`, or done now). */
export function stopLanterns(steps, stop, index, done = new Set()) {
  const here = steps.map((s, i) => ({ s, i })).filter(x => x.s.stop === stop && x.s.scored);
  return { total: here.length, lit: here.filter(x => x.i < index || done.has(x.s.id)).length };
}

function onSpeech(on) {
  // music drops to a quarter under the narrator; it comes back gently after a short pause, not between two clips
  clearTimeout(release);
  if (on) music.duck(true); else release = setTimeout(() => music.duck(false), 450);
}
function onTap(e) {
  if (!deps || !current || document.body.dataset.pscreen !== 'screenMission' || deps.paused()) return;
  if (e.target?.closest?.(CONTROLS)) return;
  const w = deps.world();
  if (!w?.poke || !taps.ready()) return;
  stats.pokes++;
  const hit = w.poke(e.clientX, e.clientY);
  if (!hit) return;
  taps.allow(); stats.reactions++;
  // the narrator always wins: a reaction during speech is silent
  if (!deps.talking()) sound(REACTION_SOUND[hit.kind] || REACTION_SOUND.animal);
}

export const ambience = {
  music, fx, stats,
  /** Once, at boot: getters for the scene, the narrator state, pause, the store and the content. */
  attach(d) {
    if (deps) return;
    deps = d;
    setOutputs({ voice: () => music.buses()?.voice, fx: () => music.buses()?.fx, speaking: onSpeech });
    const arm = () => { music.arm(); ['pointerdown', 'touchend', 'keydown'].forEach(ev => document.removeEventListener(ev, arm, true)); };
    ['pointerdown', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, arm, { capture: true, passive: true }));
    document.addEventListener('pointerdown', onTap, { passive: true });
    document.addEventListener('visibilitychange', () => {
      music.hide(document.hidden);
      if (document.hidden) { fx.stopAll(); clearLater(); }
    });
  },
  /** A mission (or workshop) starts or resumes: the world's theme, the lanterns of the current stop, today's beat. */
  mission(run, world) {
    if (!deps) return;
    const store = deps.store(), p = store?.profile, s = run.session;
    settings = audioSettings(p);
    music.resume(); music.configure(settings);
    const day = s.day || 0, habitat = world?.habitat || 'meadow';
    music.start(habitat, { layers: worldLayers(deps.content(), p, day) });
    const seed = (Number(s.seed) || 1) + day * 131;
    const gag = MISSION_KINDS(s.kind) && day ? nextGag(p?.gags || [], { habitat, seed }) : null;
    current = { run, habitat, stop: null, done: new Set(), gag, walk: gag ? gagWalk(s.steps) : null, played: false };
    music.silence(false);
  },
  /** A new item is on screen: the music keeps quiet for listening items; a new stop gets its lantern post. */
  item(step, run) {
    if (!current || current.run !== run || !step) return;
    if (current.stop !== step.stop) {
      current.stop = step.stop;
      // « La roue des trésors » walks one step per crystal: no lantern post (its crystals are in the HUD)
      if (run.session?.kind === 'TRAINING') { current.total = 0; current.lit = 0; music.silence(quietStep(step)); return; }
      const L = stopLanterns(run.session.steps, step.stop, run.index, current.done);
      deps.world()?.lanterns?.(L.total, L.lit, Math.max(0, STOPS.indexOf(step.stop)));
      current.lit = L.lit; current.total = L.total;
    }
    music.silence(quietStep(step));
  },
  /** The walk between two stops (`say` starts the stop's cue): the comic beat plays first, then the narrator. */
  walk(run, say) {
    music.silence(false);
    const next = run?.session.steps[run.index];
    if (!current || current.run !== run || current.played || !current.gag || next?.stop !== current.walk) return say();
    current.played = true;
    const id = current.gag, g = gagById(id), shown = deps.world()?.gag?.(id);
    const cues = shown ? g.cues : REDUCED_CUES;
    for (const [t, kind, name] of cues) later(t * 1000, () => { if (!deps.talking()) sound([kind, name]); });
    stats.gags.push(id);
    deps.store()?.update(p => { p.gags = [...(p.gags || []), id].slice(-12); });
    const wait = Math.min(g.d, Math.max(...cues.map(c => c[0])) + 0.55) * 1000;
    return new Promise(resolve => later(wait, resolve)).then(() => (current?.run === run ? say() : false));
  },
  /** A right answer: a bright little sound, and for a scored item its lantern lights with the next motif note. */
  right(step, run) {
    sound(['sfx', 'right']);
    this.solved(step, run, 160);
  },
  /** A gentle "not yet" (never a buzzer). */
  wrong() { sound(['sfx', 'wrong']); sound(['babble', 'hmm'], 0.25); },
  /** The answer was shown after two tries: the item is done, so its lantern lights too (effort counts). */
  shown(step, run) { this.solved(step, run, 700); },
  solved(step, run, delay) {
    if (!current || current.run !== run || !step?.scored || !current.total || current.done.has(step.id) || step.stop !== current.stop) return;
    current.done.add(step.id);
    const n = Math.min(current.total, (current.lit || 0) + 1), total = current.total;
    current.lit = n;
    later(delay, () => {
      if (current?.run !== run) return;
      deps.world()?.light?.(n);
      sound(['sfx', 'lantern'], 0.05);
      fx.note(midiHz(motifMidi(current.habitat, motifIndex(n, total))), 0.12);
    });
  },
  /** « La roue des trésors »: a walk's comic beat (training.js gagFor, the online schedule), with its sounds; never
   * written into her profile (the missions' rotation of beats stays theirs). */
  beat(id) {
    const g = gagById(id);
    if (!deps || !current || !g || !fitsHabitat(g, current.habitat)) return false;
    const shown = deps.world()?.gag?.(id), cues = shown ? g.cues : REDUCED_CUES;
    for (const [t, kind, name] of cues) later(t * 1000, () => { if (!deps.talking()) sound([kind, name]); });
    stats.gags.push(id);
    return !!shown;
  },
  /** The world changed during a round (portal, picker): its own music. */
  habitat(h) {
    if (!current || !h || current.habitat === h) return;
    current.habitat = h;
    music.start(h, { layers: 0 });
  },
  pause() { clearLater(); fx.stopAll(); music.pause(); },
  resume() { music.resume(); },
  /** Leaving the mission screen (home, end, quit): the music fades, effects stop. */
  leave() { clearLater(); fx.stopAll(); music.stop({ fade: 0.6 }); current = null; },
  state() { return { music: music.state(), fxLive: fx.live, current: current && { habitat: current.habitat, stop: current.stop, gag: current.gag, walk: current.walk, played: current.played, lit: current.lit, total: current.total }, stats }; }
};
