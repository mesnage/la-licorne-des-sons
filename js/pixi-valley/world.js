/* global performance, ResizeObserver, cancelAnimationFrame */
/* La vallée des dinosaures, entirely in PixiJS 8.
 *
 * The gouache panorama is split into four depth planes (sky, volcano, mesas,
 * cycad grove) that slide, tilt and zoom at their own rates; the clearing is a
 * perspective ground with a trail and a pond; plants cut from the painting stand
 * on it at their own depths and bend in the wind; the cast walks among them.
 * One light pass tints the clearing and everyone on it with the hour of the day
 * and with the glow of Paillette's horn. */
import { Application, Assets, Container, Filter, Geometry, GlProgram, Mesh, Shader, Sprite } from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import { worldAssetUrl } from '../pixi-stage.js';
import * as glsl from './shaders.js';
import { TAU, clamp, lerp, smooth, ease, between, createKit, spring } from './paint.js';
import { createPaillette, createMomo } from './cast.js';
import { createDinosaur, createGlider } from './dinosaurs.js';
import { HOURS, hourAt } from './hours.js';

const ART = worldAssetUrl('assets/pixi-valley/');
const P0 = .30, ZK = 750, TILE = 300;                       // far scale of the clearing, its depth constant, grass tile
export const STOPS = [420, 1320, 2260, 3180];
const MID = (STOPS[0] + STOPS[3]) / 2;
const POND = [2440, 1010, 290, 185];                        // centre x, centre z, radii
export const pathScale = x => 1 + .045 * Math.sin(x / 310) + .02 * Math.sin(x / 127 + 1);
const depth = d => P0 + (1 - P0) * d;

const vec = n => ({ value: new Float32Array(n), type: `vec${n}<f32>` });
const quad = () => new Geometry({
  attributes: { aPosition: { buffer: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), format: 'float32x2' } },
  indexBuffer: new Uint16Array([0, 1, 2, 0, 2, 3])
});

export async function createValley(view, { reduced = false, onReady } = {}) {
  const app = new Application();
  const kit = createKit(Math.min(2, Math.max(1.5, window.devicePixelRatio || 1)));
  let destroyed = false, raf = 0, observer;
  const loaded = [];
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(raf);
    observer?.disconnect();
    kit.destroy();
    if (app.renderer) app.destroy({ removeView: true }, { children: true });
    for (const url of loaded) Assets.unload(url).catch(() => {});
  }
  try {
    await app.init({ preference: 'webgl', autoStart: false, antialias: false, autoDensity: true, background: '#40304e',
      resolution: Math.min(1.5, window.devicePixelRatio || 1, 1800 / Math.max(view.clientWidth, view.clientHeight, 1)) });
    const names = ['sky', 'far', 'mesa', 'grove', 'grass', 'treefern-full', 'cycad-full', 'bush-left-full', 'bush-right-full', 'horsetails'];
    const art = {};
    await Promise.all(names.map(async name => { const url = ART + name + '.webp'; art[name] = await Assets.load(url); loaded.push(url); }));
    art.sky.source.autoGenerateMipmaps = true; art.sky.source.updateMipmaps?.();
    Object.assign(art.grass.source, { autoGenerateMipmaps: true });
    art.grass.source.addressMode = 'repeat'; art.grass.source.updateMipmaps?.();
    app.canvas.className = 'valley-canvas';
    app.canvas.setAttribute('aria-hidden', 'true');
    view.prepend(app.canvas);

    // ---------------------------------------------------------------- planes
    const U = { view: vec(4), cam: vec(4), clock: vec(4), ambient: vec(3), skyMul: vec(3), skyAdd: vec(3), fog: vec(3), air: vec(4), sun: vec(4), sunCol: vec(3) };
    const backdrop = new Mesh({ geometry: quad(), shader: Shader.from({ gl: { vertex: glsl.quadVertex, fragment: glsl.backdropFragment },
      resources: { uSky: art.sky.source, uFar: art.far.source, uMesa: art.mesa.source, uGrove: art.grove.source,
        valley: { uView: U.view, uCam: U.cam, uClock: U.clock, uAmbient: U.ambient, uSkyMul: U.skyMul, uSkyAdd: U.skyAdd, uFog: U.fog, uAir: U.air, uSun: U.sun, uSunCol: U.sunCol } } }) });
    const G = { cam: vec(4), lay: vec(4), pond: vec(4), skyTint: vec(3), haze: vec(3), ring: vec(4) };
    G.pond.value.set(POND);
    const ground = new Mesh({ geometry: quad(), shader: Shader.from({ gl: { vertex: glsl.quadVertex, fragment: glsl.groundFragment },
      resources: { uGrass: art.grass.source,
        clearing: { uView: U.view, uCam: G.cam, uLay: G.lay, uPond: G.pond, uSkyTint: G.skyTint, uSunCol: U.sunCol, uHaze: G.haze, uRing: G.ring } } }) });
    const V = { sun: vec(4), fog: vec(4), frame: vec(4) };
    const veil = new Mesh({ geometry: quad(), shader: Shader.from({ gl: { vertex: glsl.quadVertex, fragment: glsl.veilFragment },
      resources: { veil: { uView: U.view, uSun: V.sun, uSunCol: U.sunCol, uFog: V.fog, uFrame: V.frame } } }) });
    const Lt = { ambient: vec(3), lampA: vec(4), lampAColor: vec(3), lampB: vec(4), lampBColor: vec(3), lampC: vec(4), lampCColor: vec(3), glow: vec(4) };
    const light = new Filter({ glProgram: GlProgram.from({ vertex: glsl.lightVertex, fragment: glsl.lightFragment, name: 'valley-light' }),
      resources: { hour: { uAmbient: Lt.ambient, uLampA: Lt.lampA, uLampAColor: Lt.lampAColor, uLampB: Lt.lampB, uLampBColor: Lt.lampBColor,
        uLampC: Lt.lampC, uLampCColor: Lt.lampCColor, uGlow: Lt.glow } },
      resolution: app.renderer.resolution, antialias: 'off', padding: 0 });
    const skyLife = new Container(), world = new Container(), field = new Container(), airborne = new Container(), glow = new Container();
    field.sortableChildren = true;
    world.addChild(ground, field, airborne);
    world.filters = [light];
    world.filterArea = app.screen;
    app.stage.addChild(backdrop, skyLife, world, glow, veil);

    // ---------------------------------------------------------------- layout and camera
    let W = 1, H = 1, S = 1, hz = 1, GY = 175, sP = 1, VW = 1, VH = 1;
    const cam = { x: STOPS[0] - 40, tilt: reduced ? 0 : 255, zoom: reduced ? 1 : 1.3 };
    const camX = spring(cam.x), camZoom = spring(cam.zoom), shake = spring(0);
    let intro = reduced ? 1 : 0, time = 0, focus = 0;
    function layout() {
      W = Math.max(1, view.clientWidth); H = Math.max(1, view.clientHeight);
      app.renderer.resize(W, H);
      const portrait = W / H < .95;
      S = Math.min(H / 720, W / 600); VW = W / S; VH = H / S;
      hz = H * (portrait ? .46 : .50);
      GY = 175 * clamp(VH * (portrait ? .54 : .50) / 360, 1, 1.9);
      const span = STOPS[3] - STOPS[0] + 320;
      sP = clamp(Math.max(1, (hz / S + 10) / 440, (glsl.PLANES.grove[0] * span / 2 + VW / 2 / .9) / 1000), 1, 1.7);
      for (const mesh of [backdrop, ground, veil]) mesh.scale.set(W, H);
      U.view.value.set([W, H, hz, S]);
      G.lay.value.set([P0, GY, ZK, TILE]);
      light.resolution = app.renderer.resolution;
    }
    const project = (X, p) => {
      const k = p * S * cam.zoom;
      return { x: W / 2 + (X - cam.x) * k, y: hz + (GY * (p - P0) / (1 - P0) + cam.tilt) * S * cam.zoom, k };
    };

    // ---------------------------------------------------------------- plants
    const plantProgram = GlProgram.from({ vertex: glsl.plantVertex, fragment: glsl.plantFragment, name: 'valley-plant' });
    const plants = [];
    function plant(name, X, d, scale, { flip = 1, sway = 1, flutter = .5, tall = false } = {}) {
      const texture = art[name], w = texture.width, h = texture.height, cols = 8, rows = 6;
      const positions = [], uvs = [], indices = [];
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
        positions.push((i / cols - .5) * w, (j / rows - 1) * h); uvs.push(i / cols, j / rows);
      }
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const a = j * (cols + 1) + i; indices.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1);
      }
      const uSway = vec(4), uTint = vec(4), uMist = vec(4);
      uSway.value.set([reduced ? 0 : sway * (5 + h * .014), between(0, 9), flutter, 0]);
      const mesh = new Mesh({ geometry: new Geometry({ attributes: { aPosition: { buffer: new Float32Array(positions), format: 'float32x2' },
        aUV: { buffer: new Float32Array(uvs), format: 'float32x2' } }, indexBuffer: new Uint16Array(indices) }),
      shader: new Shader({ glProgram: plantProgram, resources: { uTexture: texture.source, plant: { uSway, uTint, uMist } } }) });
      const p = depth(d);
      mesh.zIndex = p * 1000;
      field.addChild(mesh);
      plants.push({ mesh, X, p, scale, flip, w, h, tall, uSway, uTint, uMist });
    }
    // The painted plants return at their own depths: tree ferns close to the lens,
    // cycads and horsetails across the clearing, mossy banks at the very front.
    plant('treefern-full', -40, 1.34, 1, { tall: true, sway: .7 });
    plant('treefern-full', 2010, 1.42, 1, { tall: true, sway: .7, flip: -1 });
    plant('treefern-full', 3790, 1.34, 1, { tall: true, sway: .7 });
    for (const [X, d, s, flip] of [[110, .42, .60, 1], [770, .56, .66, -1], [1130, .28, .50, 1], [1800, .36, .92, 1], [1990, .34, .56, -1],
      [2780, .36, .72, 1], [2975, .20, .46, -1], [3330, .62, .80, 1], [3600, .36, .60, -1], [520, .16, .40, 1], [2330, .08, .36, 1]])
      plant('cycad-full', X, d, s, { flip, sway: .8, flutter: .7 });
    for (const [X, d, s] of [[905, .70, .95], [1262, .76, 1.05], [2090, .58, .9], [2790, .62, 1.1], [3075, .74, 1], [640, .30, .7], [1420, .18, .6], [2890, .40, .8], [300, .74, 1]])
      plant('horsetails', X, d, s, { sway: .35, flutter: .1 });
    for (const [name, X, d, s, flip] of [['bush-right-full', 1010, .44, .36, 1], ['bush-left-full', 1700, .24, .30, 1], ['bush-right-full', 2930, .70, .42, -1],
      ['bush-left-full', 60, .66, .44, 1], ['bush-right-full', 2160, .30, .30, 1], ['bush-left-full', 3460, .50, .40, -1], ['bush-right-full', 1500, .76, .30, -1]])
      plant(name, X, d, s, { flip, sway: .3 });
    for (const [name, X, d, s, flip] of [['bush-left-full', 700, 2.22, .30, 1], ['bush-right-full', 1180, 2.34, .34, 1], ['bush-left-full', 1660, 2.2, .28, -1],
      ['bush-right-full', 2440, 2.3, .36, -1], ['bush-left-full', 2940, 2.24, .30, 1], ['bush-right-full', 3360, 2.36, .34, 1], ['bush-right-full', 250, 2.3, .34, -1]])
      plant(name, X, d, s, { flip, sway: .45 });

    // little painted tufts and flowers: cheap sprites that lean with the gusts
    const tuftTex = [0, 1, 2].map(kind => kit.texture(44, 40, c => {
      c.translate(22, 38);
      for (let i = 0; i < 9; i++) {
        const a = (i - 4) * .22 + between(-.08, .08), len = between(16, 34), g = c.createLinearGradient(0, 0, 0, -len);
        g.addColorStop(0, '#5d7a3c'); g.addColorStop(1, kind === 2 ? '#d9cf7a' : '#a9c064');
        c.strokeStyle = g; c.lineWidth = between(1.4, 2.6);
        c.beginPath(); c.moveTo(i - 4, 0); c.quadraticCurveTo(Math.sin(a) * len * .5, -len * .6, Math.sin(a) * len, -Math.cos(a) * len); c.stroke();
        if (kind === 1 && i % 3 === 0) { c.fillStyle = i % 2 ? '#f7c6d2' : '#fff0b8'; c.beginPath(); c.arc(Math.sin(a) * len, -Math.cos(a) * len, 2.6, 0, TAU); c.fill(); }
      }
    }, 2));
    const tufts = [];
    for (let i = 0; i < 64; i++) {
      const sprite = new Sprite(tuftTex[i % 3]);
      sprite.anchor.set(.5, .95);
      let d = between(.05, 1.5);
      if (d > .74 && d < 1.24) d = d < 1 ? d - .26 : d + .26;                 // keep the trail clear
      const p = depth(d);
      sprite.zIndex = p * 1000 - 1;
      field.addChild(sprite);
      tufts.push({ sprite, X: between(-100, STOPS[3] + 500), p, phase: between(0, 9), scale: between(.7, 1.3) * (i % 2 ? 1 : -1) });
    }

    // ---------------------------------------------------------------- the cast
    const shadowTex = kit.texture(128, 40, c => {
      const g = c.createRadialGradient(64, 20, 2, 64, 20, 62);
      g.addColorStop(0, '#2a2146cc'); g.addColorStop(.6, '#2a214655'); g.addColorStop(1, '#2a214600');
      c.save(); c.translate(0, 20); c.scale(1, .31); c.translate(0, -20); c.fillStyle = g; c.fillRect(0, -44, 128, 128); c.restore();
    });
    const actors = [];
    function cast(rig, X, p, { facing = 1, shadow = 110 } = {}) {
      const shade = new Sprite(shadowTex); shade.anchor.set(.5);
      field.addChild(shade, rig.view);
      const actor = { rig, X, p, facing, shadow, shade, lift: 0 };
      actors.push(actor);
      return actor;
    }
    const paillette = cast(createPaillette(kit), STOPS[0], pathScale(STOPS[0]), { shadow: 118 });
    const momo = cast(createMomo(kit), STOPS[0] - 112, 1, { shadow: 56 });
    Object.assign(paillette, { speed: 0, goal: STOPS[0], walked: 0, arrival: null, stop: 0 });
    Object.assign(momo, { speed: 0, walked: 0 });

    const trotte = cast(createDinosaur(kit, 'triceratops'), 705, depth(.83), { facing: -1, shadow: 120 });
    const brachio = cast(createDinosaur(kit, 'brachiosaurus'), 1575, depth(.47), { facing: -1, shadow: 330 });
    const stego = cast(createDinosaur(kit, 'stegosaurus'), 2500, depth(.15), { facing: -1, shadow: 240 });
    const para = cast(createDinosaur(kit, 'parasaurolophus'), 2700, depth(.83), { facing: -1, shadow: 200 });
    const rex = cast(createDinosaur(kit, 'tyrannosaurus'), 3390, depth(.84), { facing: -1, shadow: 110 });
    const elder = cast(createDinosaur(kit, 'brachiosaurus'), 3300, depth(.03), { facing: -1, shadow: 330 });
    trotte.rig.sleep = 1; trotte.state = 'asleep'; trotte.clock = 0;
    brachio.state = 'browse'; brachio.clock = 0;
    para.state = 'drink'; para.clock = 0;
    rex.state = 'play'; rex.clock = 0; rex.home = rex.X;

    // ---------------------------------------------------------------- small life
    const moteTex = kit.texture(32, 32, c => {
      const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, '#ffffff'); g.addColorStop(.25, '#fff7d8cc'); g.addColorStop(1, '#fff7d800');
      c.fillStyle = g; c.fillRect(0, 0, 32, 32);
    });
    const starTex = kit.texture(32, 32, c => {
      c.translate(16, 16); c.fillStyle = '#fffbe6';
      c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(2, -2, 12, 0); c.quadraticCurveTo(2, 2, 0, 14); c.quadraticCurveTo(-2, 2, -12, 0); c.quadraticCurveTo(-2, -2, 0, -14); c.fill();
    }, 2);
    const leafTex = kit.texture(36, 26, c => {
      c.translate(18, 13);
      const g = c.createLinearGradient(-16, 8, 16, -8); g.addColorStop(0, '#7f9a4c'); g.addColorStop(1, '#e3c873');
      c.fillStyle = g; c.beginPath(); c.moveTo(-16, 8); c.bezierCurveTo(-13, -12, 4, -14, 16, -9); c.bezierCurveTo(12, 1, 1, 15, -16, 8); c.fill();
      c.strokeStyle = '#6a7f3c88'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-14, 7); c.quadraticCurveTo(0, 2, 13, -8); c.stroke();
    }, 2);
    const puffTex = kit.texture(48, 48, c => {
      const g = c.createRadialGradient(24, 24, 2, 24, 24, 23);
      g.addColorStop(0, '#f3dcb4cc'); g.addColorStop(1, '#f3dcb400'); c.fillStyle = g; c.fillRect(0, 0, 48, 48);
    });
    const heartTex = kit.texture(30, 28, c => {
      c.fillStyle = '#f58aa0'; c.beginPath(); c.moveTo(15, 26); c.bezierCurveTo(-6, 10, 4, -4, 15, 7); c.bezierCurveTo(26, -4, 36, 10, 15, 26); c.fill();
      c.fillStyle = '#ffd3dc'; c.beginPath(); c.ellipse(9.5, 8.5, 3, 2, -.6, 0, TAU); c.fill();
    }, 2);
    const add = (parent, texture, blend) => { const s = new Sprite(texture); s.anchor.set(.5); if (blend) s.blendMode = blend; s.visible = false; parent.addChild(s); return s; };
    const motes = Array.from({ length: reduced ? 0 : 30 }, (_, i) => ({ sprite: add(airborne, i % 5 === 4 ? leafTex : moteTex), leaf: i % 5 === 4,
      seed: i * 2.39996, p: .45 + (i % 9) * .16 }));
    const flies = Array.from({ length: reduced ? 8 : 30 }, (_, i) => ({ sprite: add(glow, moteTex, 'add'), seed: i * 2.39996, p: .5 + (i % 7) * .16, x: 0, y: 0 }));
    const sparks = Array.from({ length: 56 }, () => ({ sprite: add(glow, starTex, 'add'), life: 0 }));
    const hearts = Array.from({ length: 10 }, () => ({ sprite: add(airborne, heartTex), life: 0 }));
    const puffs = Array.from({ length: 14 }, () => ({ sprite: add(airborne, puffTex), life: 0 }));
    const hornGlow = add(glow, moteTex, 'add');
    const gliderArt = createGlider(kit);
    const gliders = Array.from({ length: reduced ? 1 : 4 }, (_, i) => {
      const body = new Container(), a = new Sprite(gliderArt.wing), b = new Sprite(gliderArt.wing), trunk = new Sprite(gliderArt.body);
      a.anchor.set(.06, .70); b.anchor.set(.06, .70); trunk.anchor.set(.4, .5);
      body.addChild(a, trunk, b); skyLife.addChild(body);
      return { body, a, b, seed: i * 2.39996, lane: i };
    });
    let sparkAt = 0;
    function spark(x, y, vx, vy, life = .9, size = .5, tint = 0xfff2b0) {
      const s = sparks[sparkAt = (sparkAt + 1) % sparks.length];
      Object.assign(s, { x, y, vx, vy, life, span: life, size, spin: between(-3, 3) });
      s.sprite.tint = tint; s.sprite.visible = true;
    }
    function burst(x, y, n = 12, tint) {
      for (let i = 0; i < n; i++) { const a = between(0, TAU), v = between(40, 190) * S; spark(x, y, Math.cos(a) * v, Math.sin(a) * v - 60 * S, between(.5, 1.1), between(.3, .7), tint); }
    }
    function heart(x, y) {
      const h = hearts.find(item => item.life <= 0); if (!h) return;
      Object.assign(h, { x, y, life: 1.3, sway: between(0, TAU) }); h.sprite.visible = true;
    }
    function puff(X, p, size = 1) {
      const d = puffs.find(item => item.life <= 0); if (!d) return;
      Object.assign(d, { X, p, life: .7, size, rise: 0 }); d.sprite.visible = true;
    }

    // ---------------------------------------------------------------- behaviour
    let hour = hourAt(0), journey = 0, burstCue = 0, starCue = 0, lampB = 0, lampBAt = [0, 0], ringAge = 9, flash = 0;
    const screenOf = actor => { const at = project(actor.X, actor.p); at.k *= actor.rig.size; return at; };
    // a point on screen, expressed in a dinosaur's own drawing space
    const toRig = (actor, x, y) => { const at = screenOf(actor); return [(x - at.x) / (at.k * actor.facing), (y - at.y) / at.k]; };

    function walkPaillette(dt) {
      const a = paillette, gap = a.goal - a.X, dir = Math.sign(gap) || 1;
      const cruise = 168, brake = Math.sqrt(2 * 150 * Math.abs(gap));
      a.speed = ease(a.speed, Math.abs(gap) > 2 ? Math.min(cruise, brake + 14) : 0, dt, Math.abs(gap) > 2 ? 2.4 : 7);
      const step = Math.min(Math.abs(gap), a.speed * dt) * dir;
      a.X += step; a.walked += step;
      a.p = pathScale(a.X);
      if (step) a.facing = dir;
      if (a.arrival && Math.abs(gap) <= 2 && a.speed < 8) { const done = a.arrival; a.arrival = null; a.facing = 1; done(true); }
      const w = clamp(a.speed / 120, 0, 1);
      a.rig.update(dt, { time, walking: w, distance: a.walked / a.rig.size, wind: Math.sin(time * .6) * .4 });
      // a ribbon of horn-light follows her trot
      if (!reduced && w > .5 && Math.random() < dt * 14) {
        const at = screenOf(a);
        spark(at.x + (20 - between(0, 90)) * at.k * a.facing, at.y - between(60, 150) * at.k, -30 * a.facing * S, -18 * S, between(.5, .9), between(.16, .34), [0xfff2b0, 0xffc7d8, 0xbfeee6][Math.floor(between(0, 3))]);
      }
      return w;
    }
    function followMomo(dt) {
      const a = momo, lead = paillette, want = lead.X - 112 * lead.facing, gap = want - a.X;
      a.speed = ease(a.speed, clamp(Math.abs(gap) * 2.2, 0, 240) * (Math.abs(gap) > 6 ? 1 : 0), dt, 5);
      const step = Math.sign(gap) * Math.min(Math.abs(gap), a.speed * dt);
      a.X += step; a.walked += Math.abs(step);
      a.p = pathScale(a.X) + .035;
      if (Math.abs(step) > .02) a.facing = Math.sign(step); else a.facing = lead.facing;
      a.rig.update(dt, { time, walking: clamp(a.speed / 90, 0, 1), distance: a.walked / a.rig.size });
    }
    function follow(actor, target, dt, speed, margin = 8) {
      const gap = target - actor.X, moving = Math.abs(gap) > margin;
      actor.pace = ease(actor.pace ?? 0, moving ? speed : 0, dt, 3);
      const step = Math.sign(gap) * Math.min(Math.abs(gap), actor.pace * dt);
      actor.X += step; actor.rig.distance += Math.abs(step) / actor.rig.size;
      actor.rig.walking = clamp(actor.pace / (speed * .8), 0, 1);
      if (Math.abs(step) > .01) actor.facing = Math.sign(step);
      return moving;
    }
    function herd(dt) {
      const hero = paillette, heroAt = screenOf(hero);
      // Trotte, the small triceratops, sleeps by the first ferns and then tags along.
      { const a = trotte, rig = a.rig; a.clock += dt;
        if (a.state === 'asleep' && (hero.X > a.X - 150 || a.poked)) { a.state = 'waking'; a.clock = 0; rig.yawn(); }
        if (a.state === 'waking') { rig.sleep = ease(rig.sleep, 0, dt, 2.2); if (a.clock > 1.7) { a.state = 'tag'; rig.cheer(); } }
        if (a.state === 'tag') {
          const moving = follow(a, hero.X - 262 * hero.facing, dt, 200, 26);
          if (!moving) a.facing = hero.X > a.X ? 1 : -1;
          a.p = ease(a.p, pathScale(a.X) - .075, dt, 2);
          if (hero.stop === 3 && !moving && hero.speed < 5 && a.clock > 6) { a.state = 'nap'; a.clock = 0; rig.yawn(); }
        }
        if (a.state === 'nap') { rig.walking = ease(rig.walking, 0, dt, 4); if (a.clock > 1.4) rig.sleep = ease(rig.sleep, 1, dt, 1.2); if (hero.stop !== 3) { a.state = 'waking'; a.clock = 0; } }
      }
      // The brachiosaurus browses a cycad crown, then lowers her head to greet Paillette.
      { const a = brachio, rig = a.rig; a.clock += dt;
        const near = Math.abs(hero.X - STOPS[1]) < 150 && hero.speed < 60;
        if (near && a.state !== 'greet') { a.state = 'greet'; a.clock = 0; }
        if (!near && a.state === 'greet' && Math.abs(hero.X - STOPS[1]) > 330) { a.state = 'browse'; a.clock = 0; }
        if (a.state === 'browse') {
          const cycle = a.clock % 7;
          rig.target = cycle < 4.2 ? [rig.restHead[0] + 46, rig.restHead[1] + 70 + Math.sin(time * 6) * (cycle > 1 ? 3 : 0)] : null;
          rig.mouth = cycle > 1.2 && cycle < 4 && Math.sin(time * 7) > 0 ? 1 : 0;
        } else {
          const [tx, ty] = toRig(a, heroAt.x + 150 * heroAt.k, heroAt.y - 232 * heroAt.k);
          rig.target = [tx, ty + Math.sin(time * 1.4) * 5]; rig.mouth = 0;
          if (a.clock > 1.6 && !a.greeted) { a.greeted = true; rig.cheer(); hero.rig.cheer(); momo.rig.cheer(); const h = screenOf(a); heart(h.x + rig.headAt[0] * h.k * a.facing, h.y + rig.headAt[1] * h.k - 20); }
          if (!near) a.greeted = false;
        }
      }
      // The stegosaurus plods along the far edge of the clearing all day.
      { const a = stego; a.turn = a.turn ?? -1;
        if (a.X < 900) a.turn = 1; if (a.X > 2900) a.turn = -1;
        follow(a, a.X + a.turn * 100, dt, 30);
      }
      { const a = elder; a.turn = a.turn ?? -1;
        if (a.X < 1500) a.turn = 1; if (a.X > 4300) a.turn = -1;
        follow(a, a.X + a.turn * 100, dt, 24);
      }
      // The parasaurolophus drinks at the pond and calls when friends arrive.
      { const a = para, rig = a.rig; a.clock += dt;
        const near = Math.abs(hero.X - STOPS[2]) < 170 && hero.speed < 60 && hero.stop === 2;
        if (near && a.state === 'drink') { a.state = 'call'; a.clock = 0; }
        if (!near && a.state === 'call' && a.clock > 6) { a.state = 'drink'; a.clock = 0; a.called = false; }
        if (a.state === 'drink') {
          const cycle = a.clock % 8, down = cycle < 4.6;
          rig.target = down ? [rig.shoulder[0] + 98, -4 + Math.sin(time * 5) * 1.5] : null;
          if (down && cycle > 1.3 && ringAge > 1.5) { const at = screenOf(a); const X = a.X + a.facing * 150 * a.rig.size; G.ring.value.set([X, ZK / (a.p - .03), 0, 1]); ringAge = 0; void at; }
        } else {
          rig.target = a.clock < 3.4 ? [rig.restHead[0] - 10, rig.restHead[1] - 22] : null;
          rig.mouth = a.clock > .9 && a.clock < 2.6 ? 1 : 0;
          if (a.clock > .9 && !a.called) { a.called = true; rig.cheer(); hero.rig.hop(); const h = screenOf(a);
            for (let i = 0; i < 5; i++) spark(h.x + (rig.headAt[0] + 30) * h.k * a.facing, h.y + rig.headAt[1] * h.k, a.facing * between(60, 140) * S, -between(30, 110) * S, 1.2, .5, 0xd9f2ff); }
        }
      }
      // The little tyrannosaurus chases fireflies and runs up to say goodnight.
      { const a = rex, rig = a.rig; a.clock += dt;
        const near = hero.stop === 3 && Math.abs(hero.X - STOPS[3]) < 120 && hero.speed < 40;
        if (near) {
          const moving = follow(a, hero.X + 196, dt, 150, 14);
          if (!moving) { a.facing = -1; if (!a.met) { a.met = true; rig.cheer(); hero.rig.cheer(); } if (a.clock > 3.2) { a.clock = 0; rig.hop(); } }
        } else {
          a.met = false;
          if (a.clock > 2.4) { a.clock = 0; a.dash = a.home + between(-110, 130); rig.hop(); }
          follow(a, a.dash ?? a.home, dt, 130, 10);
        }
        rig.target = hour.flies > .4 ? [rig.restHead[0] + 4, rig.restHead[1] - 12 + Math.sin(time * 2.2) * 8] : null;
      }
      for (const a of [trotte, brachio, stego, para, rex, elder]) {
        a.rig.update(dt, { time, wind: Math.sin(time * .6 + a.X) * .4 });
        if (a.rig.stepped && a.rig.weight > .7 && a !== elder) { puff(a.X - a.facing * 20, a.p, 1.4 * a.p); if (a === brachio) shake.velocity += 26; }
      }
    }

    // ---------------------------------------------------------------- one frame
    function setLight() {
      journey = ease(journey, clamp((paillette.X - STOPS[0]) / (STOPS[3] - STOPS[0]), 0, 1), .016, 4);
      hour = hourAt(journey);
      const night = hour.air[2];
      U.ambient.value.set(hour.ambient); U.skyMul.value.set(hour.skyMul); U.skyAdd.value.set(hour.skyAdd);
      U.fog.value.set(hour.fog); U.air.value.set(hour.air); U.sun.value.set(hour.sun); U.sunCol.value.set(hour.sunCol);
      Lt.ambient.value.set(hour.ambient);
      G.skyTint.value.set([.80 * hour.skyMul[0] + .05, .72 * hour.skyMul[1] + .05, .90 * hour.skyMul[2] + .06]);
      G.haze.value.set([lerp(.80, hour.fog[0], .25), lerp(.69, hour.fog[1], .25), lerp(.38, hour.fog[2], .25)]);
      V.sun.value.set([hour.sun[0], hour.sun[1], hour.sun[3], time]);
      V.fog.value.set([hour.fog[0], hour.fog[1], hour.fog[2], hour.low]);
      V.frame.value.set([hour.vignette, flash, hz / H + cam.tilt * S / H, 0]);
      // the volcano breathes; at night its light reaches the clearing
      const cycle = (time + 2) % 19, ramp = x => smooth(x);
      burstCue = reduced ? .26 : ramp(cycle / 2.7) * (1 - ramp((cycle - 3.1) / 4.6));
      const fall = (time + 1) % 23;
      starCue = reduced ? 0 : ramp(fall / .5) * (1 - ramp((fall - 2.6) / .5));
      U.clock.value.set([time, burstCue, Math.min(1, fall / 3), starCue * night]);
      Lt.glow.value.set([.13 * burstCue * hour.air[3], .05 * burstCue * hour.air[3], .012 * burstCue * hour.air[3], time]);
    }
    function frameCamera(dt, walking) {
      const a = paillette, stop = a.stop, resting = a.speed < 20;
      intro = Math.min(1, intro + dt / 6.5);
      const open = smooth(intro);
      const frames = [[70, 1.12, 0], [150, 1.04, 10], [200, 1.06, 0], [70, 1.0, 30]][stop];
      const narrow = clamp(VW / 1100, .35, 1);
      const lead = (resting ? frames[0] : 150 * a.facing) * narrow;
      cam.x = camX.step(clamp(a.X + lead, STOPS[0] - 60, STOPS[3] + 140), dt, 5.5, 4.6);
      const breathe = reduced ? 0 : 1;
      cam.zoom = camZoom.step((resting ? frames[1] : .95) + .30 * (1 - open), dt, 7, 5.6);
      shake.step(0, dt, 220, 14);
      const restTilt = resting ? frames[2] : 0;
      focus = ease(focus, restTilt, dt, .8);
      cam.tilt = 255 * (1 - open) ** 1.6 + focus + breathe * (2.2 * Math.sin(time * .31) + shake.value * .12);
      cam.x += breathe * 3.5 * Math.sin(time * .23);
      U.cam.value.set([cam.x - MID, cam.tilt, cam.zoom, sP]);
      G.cam.value.set([cam.x, cam.tilt, cam.zoom, time]);
      void walking;
    }
    function place() {
      const night = hour.air[2], wind = Math.sin(time * .6);
      for (const item of plants) {
        const at = project(item.X, item.p), mesh = item.mesh;
        let s = item.scale;
        if (item.tall) {
          if (W / H < 1.1) { mesh.visible = false; continue; }                           // no room for a trunk on a phone held upright
          s = ((at.y / (S * cam.zoom) + 60) / (item.h * item.p)) * 1.04;                  // crown always leaves the frame
        }
        const half = item.w * s * at.k * .5;
        mesh.visible = at.x + half > -40 && at.x - half < W + 40;
        if (!mesh.visible) continue;
        mesh.position.set(at.x, at.y + (item.p > 1.5 ? 0 : 4 * at.k));
        mesh.scale.set(s * at.k * item.flip, s * at.k);
        item.uSway.value[3] = time;
        const near = clamp((item.p - 1.12) / .5, 0, 1), far = clamp((.62 - item.p) / .32, 0, 1);
        // close plants fall into silhouette, far ones take the colour of the air
        item.uTint.value.set([lerp(1, .46, near), lerp(1, .44, near), lerp(1, .56, near), 1]);
        item.uMist.value.set([hour.fog[0], hour.fog[1], hour.fog[2], far * (.10 + .5 * hour.air[0])]);
      }
      for (const t of tufts) {
        const at = project(t.X, t.p), sprite = t.sprite;
        sprite.visible = at.x > -60 && at.x < W + 60;
        if (!sprite.visible) continue;
        sprite.position.set(at.x, at.y);
        sprite.scale.set(t.scale * at.k * 1.25, Math.abs(t.scale) * at.k * 1.25);
        sprite.rotation = reduced ? 0 : (.10 * Math.sin(time * 1.25 - t.X * .021 + t.phase * .2) + .05 * wind);
        const near = clamp((t.p - 1.12) / .5, 0, 1);
        sprite.tint = near > .1 ? 0x6d8468 : 0xffffff;
      }
      for (const actor of actors) {
        const at = screenOf(actor), view = actor.rig.view;
        actor.lift = actor.rig.lift ?? 0;
        view.position.set(at.x, at.y);
        view.scale.set(at.k * actor.facing, at.k);
        view.zIndex = actor.p * 1000 + 2;
        const shade = actor.shade, grounded = clamp(1 - actor.lift / 90, .25, 1);
        shade.position.set(at.x + 14 * at.k * (hour.sun[0] < .5 ? 1 : -1), at.y + 3 * at.k);
        shade.scale.set(actor.shadow / 128 * at.k * (1.1 + .35 * (1 - grounded)) / actor.rig.size * actor.rig.size, at.k * 1.1 / 1);
        shade.alpha = (.62 - .30 * night) * grounded;
        shade.zIndex = actor.p * 1000 - 3;
        const half = 320 * at.k;
        view.visible = shade.visible = at.x > -half && at.x < W + half;
      }
    }
    function life(dt) {
      const night = hour.air[2], heroAt = screenOf(paillette);
      const horn = { x: heroAt.x + 66 * heroAt.k * paillette.facing, y: heroAt.y - (178 + paillette.lift) * heroAt.k };
      for (const [i, m] of motes.entries()) {
        const k = m.p * S * cam.zoom, span = W + 240;
        const drift = time * (m.leaf ? 26 : 9) * m.p;
        let x = ((m.seed * 311 + drift - cam.x * m.p * S) % span + span) % span - 120;
        const fallY = m.leaf ? (time * 22 * m.p + m.seed * 97) % (H * .9) : 0;
        let y = m.leaf ? H * .02 + fallY : hz + (Math.sin(m.seed * 7) * .5 - .1) * H * .5 + Math.cos(time * .5 + m.seed) * 16 * S;
        y += cam.tilt * S * cam.zoom * .6;
        x += Math.sin(time * (.4 + m.p * .3) + m.seed) * 22 * S;
        m.sprite.visible = true;
        m.sprite.position.set(x, y);
        m.sprite.scale.set((m.leaf ? .5 : .22 + .16 * (i % 4)) * k);
        m.sprite.rotation = m.leaf ? time * (1 + m.p) + m.seed : 0;
        m.sprite.alpha = (m.leaf ? .9 : .30 + .35 * Math.sin(time * 1.3 + m.seed) ** 2) * hour.motes;
        m.sprite.tint = m.leaf ? 0xffffff : 0xfff0c0;
      }
      const gather = paillette.speed < 20 ? 1 : .25;
      for (const [i, f] of flies.entries()) {
        const span = W + 200, k = f.p * S * cam.zoom;
        let x = ((f.seed * 257 + time * 6 * f.p - cam.x * f.p * S) % span + span) % span - 100 + Math.sin(time * (.5 + f.p * .4) + f.seed) * 34 * S;
        let y = hz + (.06 + .30 * ((f.seed * .37) % 1)) * H + Math.cos(time * .7 + f.seed * 3) * 22 * S + cam.tilt * S * cam.zoom;
        if (i < 9) {                                       // a few are drawn to the horn
          const pull = gather * (.55 + .25 * Math.sin(time * .5 + f.seed)) * hour.flies;
          x += (horn.x + Math.sin(time * 1.1 + f.seed) * 70 * heroAt.k - x) * pull;
          y += (horn.y + Math.cos(time * .9 + f.seed * 2) * 44 * heroAt.k - y) * pull;
        }
        f.x = x; f.y = y;
        f.sprite.visible = hour.flies > .02;
        f.sprite.position.set(x, y);
        const pulse = .35 + .65 * Math.sin(time * (1.6 + f.p) + f.seed * 5) ** 2;
        f.sprite.scale.set((.20 + .16 * pulse) * k);
        f.sprite.alpha = pulse * hour.flies;
        f.sprite.tint = i % 3 ? 0xf6f08a : 0xc8f29a;
      }
      for (const s of sparks) {
        if (s.life <= 0) { s.sprite.visible = false; continue; }
        s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 90 * S * dt; s.vx *= 1 - dt * 1.2;
        const k = s.life / s.span;
        s.sprite.position.set(s.x, s.y); s.sprite.scale.set(s.size * S * (.4 + .6 * k) * 1.3); s.sprite.rotation += s.spin * dt; s.sprite.alpha = Math.min(1, k * 2.2);
      }
      for (const h of hearts) {
        if (h.life <= 0) { h.sprite.visible = false; continue; }
        h.life -= dt; h.y -= 46 * S * dt;
        const k = h.life / 1.3;
        h.sprite.position.set(h.x + Math.sin(time * 4 + h.sway) * 8 * S, h.y); h.sprite.scale.set(S * (.5 + .5 * smooth((1 - k) * 4))); h.sprite.alpha = Math.min(1, k * 2.5);
      }
      for (const d of puffs) {
        if (d.life <= 0) { d.sprite.visible = false; continue; }
        d.life -= dt; d.rise += dt;
        const at = project(d.X, d.p), k = d.life / .7;
        d.sprite.position.set(at.x, at.y - d.rise * 26 * at.k); d.sprite.scale.set(at.k * d.size * (.5 + 1.1 * (1 - k))); d.sprite.alpha = k * .6;
      }
      for (const g of gliders) {
        const span = W + 300, lane = g.lane, k = (.34 + lane * .11) * S;
        const x = ((g.seed * 211 + time * (17 + lane * 5) - cam.x * .10 * S) % span + span) % span - 150;
        const y = hz - (250 - lane * 46) * S * cam.zoom * .8 + Math.sin(time * .5 + g.seed) * 16 * S + cam.tilt * S * cam.zoom * .55;
        const glide = Math.sin(time * .43 + g.seed) > 0, beat = glide ? .80 : .5 + .5 * Math.cos(time * (3.2 + lane * .2) + g.seed);
        g.body.position.set(x, y); g.body.scale.set(k);
        g.body.rotation = Math.sin(time * .47 + g.seed) * .12;
        g.a.scale.set(1, beat); g.b.scale.set(1, -beat * .9); g.a.rotation = -.1; g.b.rotation = .1;
        g.body.alpha = .9 - .25 * night;
      }
      const tint = (r, g, b) => (Math.min(255, r * 255) << 16) + (Math.min(255, g * 255) << 8) + Math.min(255, b * 255) | 0;
      skyLife.tint = tint(lerp(hour.ambient[0], hour.fog[0], .35), lerp(hour.ambient[1], hour.fog[1], .35), lerp(hour.ambient[2], hour.fog[2], .35));
      // Paillette's horn is a small lamp: faint by day, the heart of the night scene
      const lampK = hour.lamp * (.86 + .14 * Math.sin(time * 2.3));
      hornGlow.visible = true; hornGlow.position.set(horn.x, horn.y);
      hornGlow.scale.set(heroAt.k * (1.5 + 2.6 * lampK)); hornGlow.alpha = .22 + .30 * lampK; hornGlow.tint = 0xffe6a0;
      Lt.lampA.value.set([horn.x, horn.y + 70 * heroAt.k, (150 + 230 * hour.lamp) * heroAt.k, lampK * .92]);
      Lt.lampAColor.value.set([1.0, .80, .50]);
      lampB = Math.max(0, lampB - dt * 1.6);
      Lt.lampB.value.set([lampBAt[0], lampBAt[1], 150 * S, lampB * (.35 + .9 * night)]);
      Lt.lampBColor.value.set([1, .86, .62]);
      const rexAt = screenOf(rex);
      Lt.lampC.value.set([rexAt.x, rexAt.y - 40 * rexAt.k, 130 * rexAt.k, .34 * hour.flies]);
      Lt.lampCColor.value.set([.80, .95, .50]);
      ringAge += dt; G.ring.value[2] = ringAge;
      flash = Math.max(0, flash - dt * .7);
    }
    function update(dt) {
      time += dt;
      setLight();
      const walking = walkPaillette(dt);
      followMomo(dt);
      herd(dt);
      const lookUp = hour.air[2] * burstCue * (paillette.speed < 10 ? 1 : 0);
      paillette.rig.lookUp(lookUp); momo.rig.lookUp(lookUp);
      frameCamera(dt, walking);
      place();
      life(dt);
    }
    let paused = false, last = 0, frames = 0, slow = 0, load = .016, settled = 0, opened;
    const opening = new Promise(resolve => { opened = resolve; });
    function tick(now) {
      raf = requestAnimationFrame(tick);
      const dt = clamp((now - last) / 1000, 0, .05); last = now;
      if (paused) return;
      if (dt > .034) slow++;
      frames++;
      if (intro > .9 && opened) { opened(); opened = null; }
      // a tablet that cannot hold the pace gets a slightly softer canvas, never a slower valley
      load = lerp(load, dt, .04); settled += dt;
      if (settled > 4 && load > .027 && app.renderer.resolution > 1) {
        app.renderer.resolution = Math.max(1, app.renderer.resolution * .8);
        settled = 0; load = .016; layout();
      }
      update(dt);
      app.render();
    }
    layout();
    observer = new ResizeObserver(() => { layout(); if (paused) { update(0); app.render(); } });
    observer.observe(view);
    update(0); app.render();
    raf = requestAnimationFrame(tick);
    onReady?.();

    return {
      destroy,
      stops: STOPS.length, opening,
      setPaused(value) { paused = value; last = performance.now(); },
      /* Walk to a halt. Resolves when Paillette has arrived. */
      moveTo(index) {
        paillette.arrival?.(false);
        paillette.stop = clamp(index, 0, STOPS.length - 1);
        paillette.goal = STOPS[paillette.stop];
        intro = Math.max(intro, .7);
        return new Promise(resolve => { paillette.arrival = resolve; });
      },
      /* A tap: whoever is under the finger is delighted; anywhere else the horn throws a spark. */
      poke(x, y) {
        let best = null, bestGap = 1e9;
        for (const actor of actors) {
          const at = screenOf(actor), h = actor.rig.height * at.k, w = (actor.shadow * .6 + 30) * at.k / actor.rig.size * actor.rig.size;
          const head = actor.rig.headAt ? [at.x + actor.rig.headAt[0] * at.k * actor.facing, at.y + actor.rig.headAt[1] * at.k] : null;
          const inBody = Math.abs(x - at.x) < w && y < at.y + 12 * at.k && y > at.y - h;
          const inHead = head && Math.hypot(x - head[0], y - head[1]) < 60 * at.k;
          if (!inBody && !inHead) continue;
          const gap = Math.abs(x - at.x) - actor.p * 40;
          if (gap < bestGap) { best = actor; bestGap = gap; }
        }
        flash = .6; lampB = 1; lampBAt = [x, y];
        if (best) {
          best.rig.cheer(); best.poked = true;
          burst(x, y, 10, 0xffd6e2); heart(x, y - 20 * S);
          return best.rig.kind ?? (best === paillette ? 'paillette' : 'momo');
        }
        burst(x, y, 14);
        paillette.rig.hop();
        return null;
      },
      state() {
        return { ready: true, renderer: 'pixijs-8', stop: paillette.stop, x: paillette.X, moving: paillette.speed > 4, journey, frames, slow,
          hour: journey * (HOURS.length - 1), camera: { ...cam }, size: [W, H] };
      },
      /* Place everyone at a halt at once: used to begin again, and by the checks. */
      jump(index, seconds = 0) {
        paillette.arrival?.(false); paillette.arrival = null;
        paillette.stop = index; paillette.X = paillette.goal = STOPS[index]; paillette.speed = 0; paillette.p = pathScale(paillette.X);
        momo.X = paillette.X - 112; journey = index / (STOPS.length - 1); intro = 1;
        camX.value = cam.x = paillette.X; camX.velocity = 0; camZoom.value = 1; camZoom.velocity = 0;
        if (index > 0) { trotte.state = 'tag'; trotte.rig.sleep = 0; trotte.X = paillette.X - 262; trotte.clock = 0; }
        else { trotte.state = 'asleep'; trotte.rig.sleep = 1; trotte.X = 705; trotte.p = depth(.83); trotte.poked = false; trotte.facing = -1; }
        paillette.facing = 1; momo.facing = 1;
        for (let t = 0; t < seconds; t += 1 / 30) update(1 / 30);
        update(0); app.render();
      }
    };
  } catch (error) { destroy(); throw error; }
}
