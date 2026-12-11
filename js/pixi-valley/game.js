/* global performance */
/* La vallée des dinosaures inside the reading game.
 *
 * The game keeps what it owns: the scene clock, the camera, Paillette, Momo, the
 * lanterns, the doors and their answer signs. This stage draws everything else
 * for the "prehistoric" world on one Pixi canvas placed behind them: the four
 * depth planes of the painting, the clearing with its trail, the painted plants,
 * the herd, the small life and the light of the hour. It answers the same calls
 * as the other painted worlds (draw, cheer, lightCast, dressFork, destroy). */
import { Application, Assets, Container, Filter, Geometry, GlProgram, Mesh, Shader, Sprite } from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import { worldAssetUrl } from '../pixi-stage.js';
import * as glsl from './shaders.js';
import { TAU, clamp, lerp, smooth, ease, between, createKit } from './paint.js';
import { createDinosaur, createGlider } from './dinosaurs.js';
import { hourAt } from './hours.js';

const ART = worldAssetUrl('assets/pixi-valley/');
const HORIZON = 330, BAND = [420, 562], P0 = .30;          // world y: horizon, the flat band around the trail
const BEHIND = (1 - P0) / (BAND[0] - HORIZON), AHEAD = .7 / 158;
const TILE = 300, LAP = 4800, START = 320, HALT = 640;
const rowOf = p => p <= 1 ? HORIZON + (p - P0) / BEHIND : BAND[1] + (p - 1) / AHEAD;
const depth = d => P0 + (1 - P0) * d;
const rootDepth = p => p > 1.5 ? 0 : 4;
const vec = n => ({ value: new Float32Array(n), type: `vec${n}<f32>` });
const quad = () => new Geometry({
  attributes: { aPosition: { buffer: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), format: 'float32x2' } },
  indexBuffer: new Uint16Array([0, 1, 2, 0, 2, 3])
});

export async function createValleyWorld(view, reduced, { dress, lightCast, coats } = {}) {
  const app = new Application();
  const kit = createKit(Math.min(2, Math.max(1.5, window.devicePixelRatio || 1)));
  const loaded = [];
  let destroyed = false;
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    kit.destroy();
    if (app.renderer) app.destroy({ removeView: true }, { children: true });
    for (const url of loaded) Assets.unload(url).catch(() => {});
  }
  try {
    await app.init({ preference: 'webgl', autoStart: false, antialias: false, autoDensity: true, background: '#40304e',
      resolution: Math.min(1.5, window.devicePixelRatio || 1, 1800 / Math.max(view.clientWidth, view.clientHeight, 1)) });
    const names = ['sky', 'far', 'mesa', 'grove', 'grass', 'cycad-full', 'bush-left-full', 'bush-right-full', 'horsetails'];
    const art = {};
    await Promise.all([...names.map(async name => { const url = ART + name + '.webp'; art[name] = await Assets.load(url); loaded.push(url); }),
      (async () => { const url = worldAssetUrl('assets/pixi-worlds/fern-canopy.webp'); art.canopy = await Assets.load(url); loaded.push(url); })()]);
    art.sky.source.autoGenerateMipmaps = true; art.sky.source.updateMipmaps?.();
    art.grass.source.autoGenerateMipmaps = true; art.grass.source.addressMode = 'repeat'; art.grass.source.updateMipmaps?.();
    app.canvas.className = 'pixi-landscape';
    app.canvas.setAttribute('aria-hidden', 'true');
    view.insertBefore(app.canvas, view.querySelector('#worldA'));

    // ---------------------------------------------------------------- planes
    const U = { view: vec(4), cam: vec(4), clock: vec(4), ambient: vec(3), skyMul: vec(3), skyAdd: vec(3), fog: vec(3), air: vec(4), sun: vec(4), sunCol: vec(3) };
    const backdrop = new Mesh({ geometry: quad(), shader: Shader.from({ gl: { vertex: glsl.quadVertex, fragment: glsl.backdrop(glsl.GAME_PLANES, glsl.GAME_SPAN) },
      resources: { uSky: art.sky.source, uFar: art.far.source, uMesa: art.mesa.source, uGrove: art.grove.source,
        valley: { uView: U.view, uCam: U.cam, uClock: U.clock, uAmbient: U.ambient, uSkyMul: U.skyMul, uSkyAdd: U.skyAdd, uFog: U.fog, uAir: U.air, uSun: U.sun, uSunCol: U.sunCol } } }) });
    const G = { view: vec(4), cam: vec(4), lay: vec(4), haze: vec(3) };
    G.lay.value.set([HORIZON, BAND[0], BAND[1], P0]);
    const ground = new Mesh({ geometry: quad(), shader: Shader.from({ gl: { vertex: glsl.quadVertex, fragment: glsl.gameGroundFragment },
      resources: { uGrass: art.grass.source, clearing: { uView: G.view, uCam: G.cam, uLay: G.lay, uSunCol: U.sunCol, uHaze: G.haze } } }) });
    const V = { sun: vec(4), fog: vec(4), frame: vec(4) };
    const veil = new Mesh({ geometry: quad(), shader: Shader.from({ gl: { vertex: glsl.quadVertex, fragment: glsl.veilFragment },
      resources: { veil: { uView: U.view, uSun: V.sun, uSunCol: U.sunCol, uFog: V.fog, uFrame: V.frame } } }) });
    const Lt = { ambient: vec(3), lampA: vec(4), lampAColor: vec(3), lampB: vec(4), lampBColor: vec(3), lampC: vec(4), lampCColor: vec(3), glow: vec(4) };
    const light = new Filter({ glProgram: GlProgram.from({ vertex: glsl.lightVertex, fragment: glsl.lightFragment, name: 'valley-light' }),
      resources: { hour: { uAmbient: Lt.ambient, uLampA: Lt.lampA, uLampAColor: Lt.lampAColor, uLampB: Lt.lampB, uLampBColor: Lt.lampBColor,
        uLampC: Lt.lampC, uLampCColor: Lt.lampCColor, uGlow: Lt.glow } },
      resolution: app.renderer.resolution, antialias: 'off', padding: 0 });
    const skyLife = new Container(), world = new Container(), field = new Container(), airborne = new Container(), glow = new Container(), frame = new Container();
    field.sortableChildren = true;
    world.addChild(ground, field, airborne);
    world.filters = [light];
    world.filterArea = app.screen;
    app.stage.addChild(backdrop, skyLife, world, glow, veil, frame);

    // ---------------------------------------------------------------- the game's camera
    let W = 0, H = 0, K = 1, top = 0, scroll = 0, centre = 0, time = 0, focus = 0, flash = 0;
    const project = (X, p) => { const k = p * K; return { x: W / 2 + (X - centre) * k, y: (rowOf(p) - top) * K, k }; };
    const lap = X => X + LAP * Math.round((centre - X) / LAP);                 // the nearest copy along an endless road

    // ---------------------------------------------------------------- plants
    const plantProgram = GlProgram.from({ vertex: glsl.plantVertex, fragment: glsl.plantFragment, name: 'valley-plant' });
    const plants = [];
    function plant(name, X, d, scale, { flip = 1, sway = 1, flutter = .5 } = {}) {
      const texture = art[name], w = texture.width, h = texture.height, cols = 8, rows = 6;
      const positions = [], uvs = [], indices = [];
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { positions.push((i / cols - .5) * w, (j / rows - 1) * h); uvs.push(i / cols, j / rows); }
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i; indices.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1); }
      const uSway = vec(4), uTint = vec(4), uMist = vec(4);
      uSway.value.set([reduced ? 0 : sway * (5 + h * .014), between(0, 9), flutter, 0]);
      const mesh = new Mesh({ geometry: new Geometry({ attributes: { aPosition: { buffer: new Float32Array(positions), format: 'float32x2' },
        aUV: { buffer: new Float32Array(uvs), format: 'float32x2' } }, indexBuffer: new Uint16Array(indices) }),
      shader: new Shader({ glProgram: plantProgram, resources: { uTexture: texture.source, plant: { uSway, uTint, uMist } } }) });
      const p = depth(d);
      mesh.zIndex = p * 1000;
      field.addChild(mesh);
      plants.push({ mesh, X, p, scale, flip, w, h, uSway, uTint, uMist, sink: name === 'horsetails' ? 14 : rootDepth(p) });
    }
    // One lap of scenery (4800 world units, seven halts and a half), repeated along the road.
    for (const [X, d, s, flip] of [[260, .46, .62, 1], [760, .62, .74, -1], [1180, .30, .50, 1], [1720, .40, .86, 1], [2180, .58, .70, -1],
      [2700, .34, .58, 1], [3080, .66, .78, -1], [3560, .24, .46, 1], [3980, .52, .72, 1], [4420, .38, .60, -1], [520, .14, .38, 1], [2420, .10, .36, -1], [4160, .12, .36, 1]])
      plant('cycad-full', X, d, s, { flip, sway: .8, flutter: .7 });
    for (const [X, d, s] of [[90, .80, 1], [940, .84, 1.05], [1420, .70, .9], [2010, .86, 1.1], [2560, .78, 1], [3320, .82, 1], [3800, .74, .95], [4620, .84, 1.05], [640, .34, .7], [2900, .22, .6]])
      plant('horsetails', X, d, s, { sway: .35, flutter: .1 });
    for (const [name, X, d, s, flip] of [['bush-right-full', 1010, .50, .38, 1], ['bush-left-full', 1960, .28, .30, 1], ['bush-right-full', 2860, .74, .42, -1],
      ['bush-left-full', 420, .72, .42, 1], ['bush-right-full', 3700, .36, .32, 1], ['bush-left-full', 4300, .68, .40, -1], ['bush-right-full', 1500, .80, .30, -1]])
      plant(name, X, d, s, { flip, sway: .3 });
    // mossy banks at the very front: low enough never to reach the trail
    for (const [name, X, s, flip] of [['bush-left-full', 380, .30, 1], ['bush-right-full', 1240, .34, 1], ['bush-left-full', 2140, .28, -1],
      ['bush-right-full', 3020, .34, -1], ['bush-left-full', 3860, .30, 1], ['bush-right-full', 4540, .32, 1]])
      plant(name, X, (1.72 - P0) / (1 - P0), s, { flip, sway: .45 });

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
    for (let i = 0; i < 56; i++) {
      const sprite = new Sprite(tuftTex[i % 3]);
      sprite.anchor.set(.5, .95);
      const p = i % 3 === 2 ? between(1.12, 1.8) : depth(between(.06, .92));
      sprite.zIndex = p * 1000 - 1;
      field.addChild(sprite);
      tufts.push({ sprite, X: between(0, LAP), p, phase: between(0, 9), scale: between(.7, 1.3) * (i % 2 ? 1 : -1) });
    }
    const canopy = [0, 1].map(() => { const s = new Sprite(art.canopy); frame.addChild(s); return s; });

    // ---------------------------------------------------------------- the herd
    const shadowTex = kit.texture(128, 40, c => {
      const g = c.createRadialGradient(64, 20, 2, 64, 20, 62);
      g.addColorStop(0, '#2a2146cc'); g.addColorStop(.6, '#2a214655'); g.addColorStop(1, '#2a214600');
      c.save(); c.translate(0, 20); c.scale(1, .31); c.translate(0, -20); c.fillStyle = g; c.fillRect(0, -44, 128, 128); c.restore();
    });
    const herd = [];
    function cast(kind, X, d, shadow, extra = {}) {
      const rig = createDinosaur(kit, kind), shade = new Sprite(shadowTex);
      shade.anchor.set(.5);
      field.addChild(shade, rig.view);
      const actor = { rig, kind, X, home: X, p: depth(d), facing: -1, shadow, shade, clock: between(0, 6), pace: 0, ...extra };
      herd.push(actor);
      return actor;
    }
    const trotte = cast('triceratops', START - 250, .90, 120);
    const brachio = cast('brachiosaurus', 1240, .50, 330);
    const para = cast('parasaurolophus', 2620, .66, 200);
    const rex = cast('tyrannosaurus', 3900, .80, 110);
    const stego = cast('stegosaurus', 1900, .20, 240, { turn: -1 });
    const elder = cast('brachiosaurus', 3300, .04, 330, { turn: 1 });
    const hero = { x: START, moving: false, rest: 0 };
    const screenOf = actor => { const at = project(actor.X, actor.p); at.k *= actor.rig.size; return at; };
    const toRig = (actor, x, y) => { const at = screenOf(actor); return [(x - at.x) / (at.k * actor.facing), (y - at.y) / at.k]; };
    function follow(actor, target, dt, speed, margin = 8) {
      const gap = target - actor.X, moving = Math.abs(gap) > margin;
      actor.pace = ease(actor.pace, moving ? speed : 0, dt, 3);
      const step = Math.sign(gap) * Math.min(Math.abs(gap), actor.pace * dt);
      actor.X += step; actor.rig.distance += Math.abs(step) / actor.rig.size;
      actor.rig.walking = clamp(actor.pace / (speed * .8), 0, 1);
      if (Math.abs(step) > .01) actor.facing = Math.sign(step);
      return moving;
    }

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
    }, 2);
    const heartTex = kit.texture(30, 28, c => {
      c.fillStyle = '#f58aa0'; c.beginPath(); c.moveTo(15, 26); c.bezierCurveTo(-6, 10, 4, -4, 15, 7); c.bezierCurveTo(26, -4, 36, 10, 15, 26); c.fill();
      c.fillStyle = '#ffd3dc'; c.beginPath(); c.ellipse(9.5, 8.5, 3, 2, -.6, 0, TAU); c.fill();
    }, 2);
    const add = (parent, texture, blend) => { const s = new Sprite(texture); s.anchor.set(.5); if (blend) s.blendMode = blend; s.visible = false; parent.addChild(s); return s; };
    const motes = Array.from({ length: reduced ? 0 : 26 }, (_, i) => ({ sprite: add(airborne, i % 5 === 4 ? leafTex : moteTex), leaf: i % 5 === 4, seed: i * 2.39996, p: .45 + (i % 9) * .16 }));
    const flies = Array.from({ length: reduced ? 6 : 26 }, (_, i) => ({ sprite: add(glow, moteTex, 'add'), seed: i * 2.39996, p: .5 + (i % 7) * .16 }));
    const sparks = Array.from({ length: 28 }, () => ({ sprite: add(glow, starTex, 'add'), life: 0 }));
    const hearts = Array.from({ length: 6 }, () => ({ sprite: add(airborne, heartTex), life: 0 }));
    const hornGlow = add(glow, moteTex, 'add');
    const gliderArt = createGlider(kit);
    const gliders = Array.from({ length: reduced ? 1 : 3 }, (_, i) => {
      const body = new Container(), a = new Sprite(gliderArt.wing), b = new Sprite(gliderArt.wing), trunk = new Sprite(gliderArt.body);
      a.anchor.set(.06, .70); b.anchor.set(.06, .70); trunk.anchor.set(.4, .5);
      body.addChild(a, trunk, b); skyLife.addChild(body);
      return { body, a, b, seed: i * 2.39996, lane: i };
    });
    let sparkAt = 0;
    function spark(x, y, vx, vy, life, size, tint) {
      const s = sparks[sparkAt = (sparkAt + 1) % sparks.length];
      Object.assign(s, { x, y, vx, vy, life, span: life, size, spin: between(-3, 3) });
      s.sprite.tint = tint; s.sprite.visible = true;
    }
    function heart(x, y) {
      const h = hearts.find(item => item.life <= 0); if (!h) return;
      Object.assign(h, { x, y, life: 1.3, sway: between(0, TAU) }); h.sprite.visible = true;
    }
    function delight(actor) {
      actor.rig.cheer();
      const at = screenOf(actor), x = at.x + actor.rig.headAt[0] * at.k * actor.facing, y = at.y + actor.rig.headAt[1] * at.k;
      heart(x, y - 16 * K);
      if (!reduced) for (let i = 0; i < 7; i++) { const a = between(0, TAU), v = between(40, 150) * K; spark(x, y, Math.cos(a) * v, Math.sin(a) * v - 50 * K, between(.5, 1), between(.3, .6), 0xffd6e2); }
    }

    // ---------------------------------------------------------------- behaviour
    let hour = hourAt(0), day = 0, origin = null, burstCue = 0, starCue = 0, lookUp = 0, horn = { x: 0, y: 0 }, velocity = 0;
    function lead(dt) {
      // Trotte, the small triceratops, tags along behind the far edge of the trail and naps at long halts.
      { const a = trotte, rig = a.rig; a.clock += dt;
        if (Math.abs(hero.x - a.X) > 1500) a.X = hero.x - 420;                 // a new world, or a long walk back
        const napping = hero.rest > 14 && !a.poked;
        if (napping && rig.sleep === 0 && !a.drowsy) { a.drowsy = true; rig.yawn(); a.clock = 0; }
        if (!napping && a.drowsy) { a.drowsy = false; rig.yawn(); }
        rig.sleep = ease(rig.sleep, a.drowsy && a.clock > 1.4 ? 1 : 0, dt, a.drowsy ? 1.2 : 2.4);
        if (rig.sleep < .2) {
          const moving = follow(a, hero.x - 240, dt, 210, 30);
          if (!moving) a.facing = hero.x > a.X ? 1 : -1;
        } else rig.walking = ease(rig.walking, 0, dt, 4);
        a.poked = a.poked && hero.rest > 1;
      }
      // The others keep their own corner of each lap and notice Paillette when she stops near them.
      for (const a of [brachio, para, rex]) {
        const rig = a.rig; a.clock += dt;
        const home = lap(a.home), near = Math.abs(hero.x - home) < 360 && !hero.moving;
        if (a === rex) {
          if (near) {
            const moving = follow(a, hero.x + 215, dt, 150, 14);
            if (!moving) { a.facing = -1; if (!a.met) { a.met = true; delight(a); } if (a.clock > 3.4) { a.clock = 0; rig.hop(); } }
          } else {
            a.met = false;
            if (Math.abs(a.X - home) > 700) a.X = home;
            if (a.clock > 2.6) { a.clock = 0; a.dash = home + between(-110, 130); rig.hop(); }
            follow(a, a.dash ?? home, dt, 130, 10);
          }
          rig.target = hour.flies > .4 ? [rig.restHead[0] + 4, rig.restHead[1] - 12 + Math.sin(time * 2.2) * 8] : null;
          continue;
        }
        a.X = home; rig.walking = 0;
        if (near !== a.near) { a.near = near; a.clock = 0; a.met = false; }
        if (a === brachio) {
          if (near) {
            // she bows her long neck down to the little unicorn
            const [tx, ty] = toRig(a, horn.x + 96 * K, horn.y - 44 * K);
            rig.target = [tx, ty + Math.sin(time * 1.4) * 5]; rig.mouth = 0;
            if (a.clock > 1.6 && !a.met) { a.met = true; delight(a); }
          } else {
            const cycle = a.clock % 7;
            rig.target = cycle < 4.2 ? [rig.restHead[0] + 46, rig.restHead[1] + 70 + Math.sin(time * 6) * (cycle > 1 ? 3 : 0)] : null;
            rig.mouth = cycle > 1.2 && cycle < 4 && Math.sin(time * 7) > 0 ? 1 : 0;
          }
        } else if (near) {
          // the parasaurolophus lifts her crest and calls
          rig.target = a.clock < 3.4 ? [rig.restHead[0] - 10, rig.restHead[1] - 22] : null;
          rig.mouth = a.clock > .9 && a.clock < 2.6 ? 1 : 0;
          if (a.clock > .9 && !a.met) { a.met = true; delight(a); }
        } else {
          const cycle = a.clock % 9;
          rig.target = cycle < 5 ? [rig.shoulder[0] + 96, -10 + Math.sin(time * 5) * 2] : null;   // grazing
          rig.mouth = 0;
        }
      }
      // Two walkers cross the far lawn all day long.
      for (const a of [stego, elder]) {
        const reach = a === stego ? 1500 : 2600;
        if (a.X < centre - reach) a.turn = 1;
        if (a.X > centre + reach) a.turn = -1;
        if (Math.abs(a.X - centre) > reach + 900) a.X = centre + a.turn * -reach;
        follow(a, a.X + a.turn * 100, dt, a === stego ? 30 : 24);
      }
      for (const a of herd) a.rig.update(dt, { time, wind: Math.sin(time * .6 + a.home) * .4 });
    }

    function setLight(progress, dt) {
      // One day for each world of ten halts: dawn where she enters it, night at its last halt.
      if (origin === null || Math.abs(hero.x - origin.last) > HALT * 1.5) {             // she has just entered, or was placed elsewhere
        const done = Math.round((hero.x - START) / HALT);
        const whole = progress > .02 ? Math.round(done / progress) : 20;
        const last = Math.min(whole, (Math.floor(done / 10) + 1) * 10);
        origin = { x: hero.x, span: Math.max(3, last - done) * HALT };
      }
      origin.last = hero.x;
      const target = clamp((hero.x - origin.x) / origin.span, 0, 1);
      day = reduced || dt === 0 ? target : ease(day, target, dt, 1.4);
      hour = hourAt(day);
      const night = hour.air[2];
      U.ambient.value.set(hour.ambient); U.skyMul.value.set(hour.skyMul); U.skyAdd.value.set(hour.skyAdd);
      U.fog.value.set(hour.fog); U.air.value.set(hour.air); U.sun.value.set(hour.sun); U.sunCol.value.set(hour.sunCol);
      Lt.ambient.value.set(hour.ambient);
      G.haze.value.set([lerp(.80, hour.fog[0], .25), lerp(.69, hour.fog[1], .25), lerp(.38, hour.fog[2], .25)]);
      V.sun.value.set([hour.sun[0], hour.sun[1], hour.sun[3] * (1 - focus * .6), time]);
      V.fog.value.set([hour.fog[0], hour.fog[1], hour.fog[2], hour.low * (1 - focus * .5)]);
      V.frame.value.set([hour.vignette * .8, flash, (HORIZON - top) * K / H, 0]);
      const cycle = (time + 2) % 19, fall = (time + 1) % 23;
      burstCue = reduced ? .26 : smooth(cycle / 2.7) * (1 - smooth((cycle - 3.1) / 4.6));
      starCue = reduced ? 0 : smooth(fall / .5) * (1 - smooth((fall - 2.6) / .5));
      U.clock.value.set([time, burstCue, Math.min(1, fall / 3), starCue * night]);
      Lt.glow.value.set([.13 * burstCue * hour.air[3], .05 * burstCue * hour.air[3], .012 * burstCue * hour.air[3], time]);
      lookUp = night * burstCue * (1 - focus) * (hero.moving ? 0 : 1);
    }
    function place() {
      const night = hour.air[2], wind = Math.sin(time * .6), show = 1 - focus;
      for (const item of plants) {
        const at = project(lap(item.X), item.p), mesh = item.mesh;
        const half = item.w * item.scale * at.k * .5;
        mesh.visible = at.x + half > -40 && at.x - half < W + 40;
        if (!mesh.visible) continue;
        mesh.position.set(at.x, at.y + item.sink * at.k);
        mesh.scale.set(item.scale * at.k * item.flip, item.scale * at.k);
        item.uSway.value[3] = time;
        const near = clamp((item.p - 1.12) / .5, 0, 1), far = clamp((.62 - item.p) / .32, 0, 1);
        item.uTint.value.set([lerp(1, .46, near), lerp(1, .44, near), lerp(1, .56, near), 1]);
        item.uMist.value.set([hour.fog[0], hour.fog[1], hour.fog[2], far * (.10 + .5 * hour.air[0])]);
      }
      for (const t of tufts) {
        const at = project(lap(t.X), t.p), sprite = t.sprite;
        sprite.visible = at.x > -60 && at.x < W + 60;
        if (!sprite.visible) continue;
        sprite.position.set(at.x, at.y);
        sprite.scale.set(t.scale * at.k * 1.25, Math.abs(t.scale) * at.k * 1.25);
        sprite.rotation = reduced ? 0 : (.10 * Math.sin(time * 1.25 - t.X * .021 + t.phase * .2) + .05 * wind);
        sprite.tint = t.p > 1.17 ? 0x6d8468 : 0xffffff;
      }
      for (const actor of herd) {
        const at = screenOf(actor), body = actor.rig.view, shade = actor.shade;
        body.position.set(at.x, at.y);
        body.scale.set(at.k * actor.facing, at.k);
        body.zIndex = actor.p * 1000 + 2;
        shade.position.set(at.x + 14 * at.k * (hour.sun[0] < .5 ? 1 : -1), at.y + 3 * at.k);
        shade.scale.set(actor.shadow / 128 * at.k, at.k * 1.1);
        shade.alpha = (.62 - .30 * night) * show;
        shade.zIndex = actor.p * 1000 - 3;
        const half = 330 * at.k;
        body.visible = shade.visible = show > .02 && at.x > -half && at.x < W + half;
        body.alpha = show;                                  // a question has its own guests at the doors
      }
      const scale = Math.min(W / 810, H / 630), slide = scroll / (scroll + 1500);
      for (const [i, fronds] of canopy.entries()) {
        const k = scale * (i ? .62 : .87);
        fronds.position.set(i ? W + 10 + W * .07 * slide : -12 - W * .13 * slide, -8 * k - focus * 17 * k);
        fronds.scale.set(i ? -k : k, k);
        fronds.rotation = (i ? -1 : 1) * .012 * Math.sin(time * .66 + i);
        fronds.tint = (Math.round(255 * Math.min(1, hour.ambient[0])) << 16) + (Math.round(255 * Math.min(1, hour.ambient[1])) << 8) + Math.round(255 * Math.min(1, hour.ambient[2]));
      }
    }
    function life(dt) {
      const night = hour.air[2], show = 1 - focus * .7, hz = (HORIZON - top) * K;
      for (const [i, m] of motes.entries()) {
        const k = m.p * K, span = W + 240;
        let x = ((m.seed * 311 + time * (m.leaf ? 26 : 9) * m.p - scroll * m.p * K) % span + span) % span - 120;
        const y = m.leaf ? H * .02 + (time * 22 * m.p + m.seed * 97) % (H * .9) : hz + (Math.sin(m.seed * 7) * .5 - .1) * H * .5 + Math.cos(time * .5 + m.seed) * 16 * K;
        x += Math.sin(time * (.4 + m.p * .3) + m.seed) * 22 * K;
        m.sprite.visible = true;
        m.sprite.position.set(x, y);
        m.sprite.scale.set((m.leaf ? .5 : .22 + .16 * (i % 4)) * k);
        m.sprite.rotation = m.leaf ? time * (1 + m.p) + m.seed : 0;
        m.sprite.alpha = (m.leaf ? .9 : .30 + .35 * Math.sin(time * 1.3 + m.seed) ** 2) * hour.motes * show;
        m.sprite.tint = m.leaf ? 0xffffff : 0xfff0c0;
      }
      const gather = clamp(1 - velocity, .25, 1) * (1 - focus);
      for (const [i, f] of flies.entries()) {
        const span = W + 200, k = f.p * K;
        let x = ((f.seed * 257 + time * 6 * f.p - scroll * f.p * K) % span + span) % span - 100 + Math.sin(time * (.5 + f.p * .4) + f.seed) * 34 * K;
        let y = hz + (.04 + .30 * ((f.seed * .37) % 1)) * H + Math.cos(time * .7 + f.seed * 3) * 22 * K;
        if (i < 8) {                                         // a few are drawn to the horn
          const pull = gather * (.55 + .25 * Math.sin(time * .5 + f.seed)) * hour.flies;
          x += (horn.x + Math.sin(time * 1.1 + f.seed) * 70 * K - x) * pull;
          y += (horn.y + Math.cos(time * .9 + f.seed * 2) * 44 * K - y) * pull;
        }
        f.sprite.visible = hour.flies > .02;
        f.sprite.position.set(x, y);
        const pulse = reduced ? .7 : .35 + .65 * Math.sin(time * (1.6 + f.p) + f.seed * 5) ** 2;
        f.sprite.scale.set((.20 + .16 * pulse) * k);
        f.sprite.alpha = pulse * hour.flies * show;
        f.sprite.tint = i % 3 ? 0xf6f08a : 0xc8f29a;
      }
      for (const s of sparks) {
        if (s.life <= 0) { s.sprite.visible = false; continue; }
        s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 90 * K * dt; s.vx *= 1 - dt * 1.2;
        const k = s.life / s.span;
        s.sprite.position.set(s.x, s.y); s.sprite.scale.set(s.size * K * (.4 + .6 * k) * 1.3); s.sprite.rotation += s.spin * dt; s.sprite.alpha = Math.min(1, k * 2.2);
      }
      for (const h of hearts) {
        if (h.life <= 0) { h.sprite.visible = false; continue; }
        h.life -= dt; h.y -= 46 * K * dt;
        const k = h.life / 1.3;
        h.sprite.position.set(h.x + Math.sin(time * 4 + h.sway) * 8 * K, h.y); h.sprite.scale.set(K * (.5 + .5 * smooth((1 - k) * 4))); h.sprite.alpha = Math.min(1, k * 2.5);
      }
      for (const g of gliders) {
        const span = W + 300, lane = g.lane, k = (.34 + lane * .11) * K;
        const x = ((g.seed * 211 + time * (17 + lane * 5) - scroll * .10 * K) % span + span) % span - 150;
        const y = hz - (250 - lane * 46) * K * .8 + Math.sin(time * .5 + g.seed) * 16 * K;
        const glide = Math.sin(time * .43 + g.seed) > 0, beat = glide ? .80 : .5 + .5 * Math.cos(time * (3.2 + lane * .2) + g.seed);
        g.body.position.set(x, y); g.body.scale.set(k);
        g.body.rotation = Math.sin(time * .47 + g.seed) * .12 + lookUp * .1;
        g.a.scale.set(1, beat); g.b.scale.set(1, -beat * .9); g.a.rotation = -.1; g.b.rotation = .1;
        g.body.alpha = (.9 - .25 * night) * show;
      }
      const tint = (r, g, b) => (Math.round(Math.min(1, r) * 255) << 16) + (Math.round(Math.min(1, g) * 255) << 8) + Math.round(Math.min(1, b) * 255);
      skyLife.tint = tint(lerp(hour.ambient[0], hour.fog[0], .35), lerp(hour.ambient[1], hour.fog[1], .35), lerp(hour.ambient[2], hour.fog[2], .35));
      // Paillette's horn is a small lamp: faint by day, the heart of the night
      const lampK = hour.lamp * (reduced ? .93 : .86 + .14 * Math.sin(time * 2.3)) * (1 - focus);
      hornGlow.visible = lampK > .02; hornGlow.position.set(horn.x, horn.y);
      hornGlow.scale.set(K * (1.5 + 2.6 * lampK)); hornGlow.alpha = .22 + .30 * lampK; hornGlow.tint = 0xffe6a0;
      Lt.lampA.value.set([horn.x, horn.y + 70 * K, (150 + 230 * hour.lamp) * K, lampK * .92]);
      Lt.lampAColor.value.set([1.0, .80, .50]);
      Lt.lampB.value.set([0, 0, 1, 0]); Lt.lampBColor.value.set([1, .86, .62]);
      // behind the doors of a question the night lifts a little, so the signs stay easy to read
      Lt.lampC.value.set([W / 2, H * .62, Math.max(W, H) * .8, focus * night * .45]);
      Lt.lampCColor.value.set([.9, .85, 1]);
      flash = Math.max(0, flash - dt * .7);
    }

    let load = 16, settled = 0, still = '', lastFrame = 0, grade = null;
    /* Called by the scene on every frame of its own clock. */
    function draw({ dt = 0, scroll: at = 0, unit = 1, top: y0 = 0, progress = 0, question = false, velocity: v = 0, horn: lamp, hero: who }) {
      if (destroyed) return;
      const w = Math.max(1, view.clientWidth), h = Math.max(1, view.clientHeight);
      if (reduced) {
        const pose = [w, h, at, unit, y0, progress, question, who?.x].join('/');
        if (still === pose) return;
        still = pose; dt = 0;
      }
      if (w !== W || h !== H) {
        W = w; H = h; app.renderer.resize(W, H);
        for (const mesh of [backdrop, ground, veil]) mesh.scale.set(W, H);
      }
      K = 1 / unit; top = y0; scroll = at; centre = scroll + W * unit / 2; velocity = v;
      time += dt;
      focus = dt ? ease(focus, Number(question), dt, 3.2) : Number(question);
      if (lamp) horn = lamp;
      const x = who?.x ?? scroll + horn.x * unit - 60;
      hero.moving = who?.moving ?? Math.abs(x - hero.x) > dt * 25;
      hero.rest = hero.moving ? 0 : hero.rest + dt;
      hero.x = x;
      if (who) setLight(progress, dt);
      grade?.(clamp(hour.air[2] * .7 + hour.air[3] * .3, 0, 1));          // the game's own cast takes the evening too
      // sky reaches the top of tall screens; the planes drift with the road and wrap
      const sP = clamp(Math.max(.92, (HORIZON - top + 10) / 440), .92, 1.7);
      U.view.value.set([W, H, (HORIZON - top) * K, K]);
      U.cam.value.set([centre - 2600, 0, 1, sP]);
      G.view.value.set([W, H, unit, time]);
      G.cam.value.set([scroll, top, focus, TILE]);
      lead(dt);
      place();
      life(dt);
      app.render();
      // a tablet that cannot hold the pace gets a slightly softer canvas, never a slower valley
      if (dt > 0) {
        const now = performance.now();
        if (lastFrame) load = lerp(load, Math.min(100, now - lastFrame), .04);
        lastFrame = now; settled += dt;
        if (settled > 4 && load > 27 && app.renderer.resolution > 1) {
          app.renderer.resolution = Math.max(1, app.renderer.resolution * .8);
          light.resolution = app.renderer.resolution; app.renderer.resize(W, H); settled = 0; load = 16;
        }
      }
    }
    const visible = actor => { const at = screenOf(actor); return actor.rig.view.visible && at.x > 20 && at.x < W - 20; };
    const boxOf = actor => {
      const at = screenOf(actor), wide = (actor.shadow * .5 + 20) * at.k, tall = Math.min(actor.rig.height, 300) * at.k;
      return { species: actor.kind, x: at.x - wide, y: at.y - tall, width: wide * 2, height: tall };
    };
    draw({});
    return {
      draw, destroy, road: 'gpu', faunaCoats: coats,
      get skyward() { return lookUp; },
      cheer() { if (reduced) return; flash = 1; for (const a of herd) if (visible(a)) a.rig.cheer(); },
      lightCast(...args) { grade = lightCast?.(...args) ?? null; },
      dressFork(parts) { dress?.(parts); },
      /* The herd takes the place of the scene's own animals on the walking view. */
      herd: {
        species: ['brachiosaurus', 'stegosaurus', 'triceratops', 'parasaurolophus', 'tyrannosaurus'],
        poke(x, y, pad = 12) {
          let best = null;
          for (const a of herd) {
            if (!visible(a)) continue;
            const b = boxOf(a), at = screenOf(a), hx = at.x + a.rig.headAt[0] * at.k * a.facing, hy = at.y + a.rig.headAt[1] * at.k;
            const inside = x >= b.x - pad && x <= b.x + b.width + pad && y >= b.y - pad && y <= b.y + b.height + pad;
            if ((inside || Math.hypot(x - hx, y - hy) < 54 * at.k + pad) && (!best || a.p > best.p)) best = a;
          }
          if (!best) return null;
          best.poked = true; delight(best);
          return best.kind;
        },
        targets() { return herd.filter(a => visible(a)).map(boxOf).filter(b => b.x > 0 && b.y > 0 && b.x + b.width < W && b.y + b.height < H); },
        wave(x) {
          const a = herd.filter(visible).sort((p, q) => Math.abs(p.X - x) - Math.abs(q.X - x))[0];
          if (!a || Math.abs(a.X - x) > 900) return null;
          a.rig.cheer();
          return a.kind;
        },
        cheer() { for (const a of herd) if (visible(a)) a.rig.cheer(); }
      }
    };
  } catch (error) { destroy(); throw error; }
}
