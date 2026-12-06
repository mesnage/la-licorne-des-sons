import { Application, Assets, Geometry, Mesh, Shader, Sprite, Texture } from '../../assets/vendor/pixi-8.14.3/pixi.min.mjs';
import { vertex, fragment } from './valley.js';
import { paintJungleBridge } from './bridge.js';
import { lightCast, dressFork } from './cast.js';

// Paint one morpho wing and one luminous pollen mote, then reuse their textures.
function brushTexture(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'));
  return Texture.from(canvas);
}

function paintWing(c) {
  c.beginPath();
  c.moveTo(4, 41);
  c.bezierCurveTo(10, 25, 30, 2, 60, 2);
  c.bezierCurveTo(63, 18, 54, 35, 38, 40);
  c.bezierCurveTo(56, 48, 36, 68, 23, 60);
  c.quadraticCurveTo(11, 59, 4, 41);
  const blue = c.createLinearGradient(9, 49, 61, 8);
  blue.addColorStop(0, '#214e67');
  blue.addColorStop(.38, '#39a99c');
  blue.addColorStop(.66, '#78ddd0');
  blue.addColorStop(.84, '#306b82');
  blue.addColorStop(1, '#202e43');
  c.fillStyle = blue;
  c.fill();
  c.strokeStyle = '#283d48';
  c.lineWidth = 2.5;
  c.stroke();
  c.strokeStyle = '#387780';
  c.lineWidth = 1;
  for (const [x, y] of [[56, 8], [53, 20], [44, 30], [31, 56]]) {
    c.beginPath(); c.moveTo(5, 41); c.quadraticCurveTo(26, 39, x, y); c.stroke();
  }
  c.fillStyle = '#f6edbf';
  for (const [x, y] of [[55, 10], [53, 16], [49, 22]]) {
    c.beginPath(); c.ellipse(x, y, 2, 1.5, -.8, 0, Math.PI * 2); c.fill();
  }
}

function paintMote(c) {
  const halo = c.createRadialGradient(16, 16, 0, 16, 16, 16);
  halo.addColorStop(0, '#fffae7'); halo.addColorStop(.13, '#ffe995');
  halo.addColorStop(.3, '#ffe18b9a'); halo.addColorStop(1, '#f4c96800');
  c.fillStyle = halo; c.fillRect(0, 0, 32, 32);
}

const wrap = (n, extent) => ((n % extent) + extent) % extent;
const approach = (a, b, dt, rate) => a + (b - a) * (1 - Math.exp(-dt * rate));

export async function createJungle(view, reduced) {
  const app = new Application();
  let owned = [];
  let shader, geometry;
  function dispose() {
    if (app.renderer) app.destroy({ removeView: true }, { children: true });
    geometry?.destroy();
    shader?.destroy();
    for (const texture of owned) texture.destroy(true);
    owned = [];
  }

  try {
    await app.init({
      preference: 'webgl', autoStart: false, sharedTicker: false, antialias: false,
      resolution: Math.min(1.5, window.devicePixelRatio || 1, 1800 / Math.max(view.clientWidth, view.clientHeight, 1)),
      autoDensity: true, background: '#8fae84', hello: false
    });
    const [panorama, bloom, leaves] = await Promise.all(['assets/storybook/jungle.webp',
      'assets/pixi-jungle/bromeliad.webp', 'assets/pixi-jungle/split-leaf.webp'].map(url => Assets.load(url)));
    const camera = new Float32Array([0, 1, 0, 1]);
    const weather = new Float32Array(4);
    const size = new Float32Array([1, 1]);
    const hornPosition = new Float32Array([-2, -2]);
    geometry = new Geometry({
      attributes: { aPosition: { buffer: new Float32Array([0,0, 1,0, 1,1, 0,1]), format: 'float32x2' } },
      indexBuffer: new Uint16Array([0,1,2, 0,2,3])
    });
    shader = Shader.from({ gl: { vertex, fragment }, resources: {
      uPainting: panorama.source, environment: {
        uHorn: { value: hornPosition, type: 'vec2<f32>' },
        uSize: { value: size, type: 'vec2<f32>' }, uCamera: { value: camera, type: 'vec4<f32>' },
        uWeather: { value: weather, type: 'vec4<f32>' }
      }
    } });
    app.stage.addChild(new Mesh({ geometry, shader }));
    const wing = brushTexture(64, 64, paintWing), glow = brushTexture(32, 32, paintMote);
    owned = [wing, glow];
    const sprite = (texture, ax, ay) => {
      const s = new Sprite(texture);
      s.anchor.set(ax, ay);
      app.stage.addChild(s);
      return s;
    };
    const butterflies = Array.from({ length: 5 }, () => [sprite(wing, .06, .65), sprite(wing, .06, .65)]);
    const pollen = Array.from({ length: reduced ? 0 : 38 }, () => sprite(glow, .5, .5));
    const plants = Array.from({ length: 5 }, () => sprite(bloom, .48, .98));
    const canopy = [sprite(leaves, .05, .01), sprite(leaves, .05, .01)];
    let time = 0, focus = 0, exposure = .08, flash = 0;
    let visit = 0, updateCastLight;
    let lastSize = '', stillFrame = '', disposed = false;
    function draw({ dt, scroll, unit, top, progress, question, velocity = 0, horn }) {
      if (disposed) return;
      const w = Math.max(1, view.clientWidth), h = Math.max(1, view.clientHeight);
      const key = w + '/' + h;
      if (reduced) {
        const pose = [key, scroll, unit, top, progress, question, horn?.x, horn?.y].join('/');
        if (pose === stillFrame) return;
        stillFrame = pose;
      }
      if (key !== lastSize) { app.renderer.resize(w, h); lastSize = key; }
      visit = approach(visit, horn && !question && !velocity && !reduced ? 1 : 0, dt, .8);
      time += reduced ? 0 : dt;
      const blend = reduced || dt === 0;
      focus = blend ? Number(question) : approach(focus, Number(question), dt, 3.4);
      const target = .06 + .84 * progress;
      exposure = blend ? target : approach(exposure, target, dt, 1.4);
      updateCastLight?.(exposure);
      flash = Math.max(0, flash - dt * .7);
      hornPosition.set(horn ? [horn.x/w, horn.y/h] : [-2, -2]);
      size.set([w, h]);
      camera.set([scroll, unit, top, reduced ? 1 : 1 + .043 * focus + .024 * velocity + .027 * Math.exp(-time * .45)]);
      weather.set([time, exposure, flash, focus]);
      const scale = Math.min(w / 860, h / 660, 1.7);
      for (const [i, pair] of butterflies.entries()) {
        const seed = i * 2.39996, plane = .19 + i * .12;
        let x = wrap((.15 + i * .241) * w - scroll * plane / unit +
          Math.sin(time * .62 + seed) * 32 * scale, w + 110) - 48;
        let y = h * (.40 + .065 * Math.sin(seed)) +
          (Math.sin(time * .83 + seed) * 11 + Math.sin(time * 1.71 + i) * 5) * scale;
        if (i === 0 && horn) {
          x += (horn.x + scale * (9 + 12 * Math.cos(time * .71)) - x) * visit;
          y += (horn.y - scale * (11 + 9 * Math.sin(time * .98)) - y) * visit;
        }
        const beat = .22 + Math.abs(Math.sin(time * (5.9 + i * .3) + seed)) * .78;
        for (const [side, s] of pair.entries()) {
          s.position.set(x, y);
          s.scale.set((side ? 1 : -1) * (.11 + plane * .22) * beat * scale, (.12 + plane * .20) * scale);
          s.rotation = Math.sin(time * .9 + seed) * .28 + (side ? -.19 : .19);
          s.alpha = (.64 + plane * .33) * (1 - focus * .6);
        }
      }
      for (const [i, s] of pollen.entries()) {
        const depth = .22 + (i % 7) * .12, phi = i * 2.39996;
        s.x = wrap(w * (i * .618) + time * (3 + depth * 8) - scroll * depth * .53 / unit +
          17 * Math.sin(time * .6 + phi), w + 44) - 22;
        s.y = h * (.23 + .65 * ((i * .414) % 1)) + 15 * Math.cos(time * .7 + phi);
        s.scale.set(scale * depth * (.33 + exposure * .36));
        s.alpha = (.25 + .65 * Math.pow(.5 + .5 * Math.sin(time * .93 + phi), 2)) *
          (.48 + exposure * .52) * (1 - .73 * focus);
      }
      for (const [i, s] of plants.entries()) {
        const spacing = Math.max(w * .47, h * .62), speed = 1.15;
        const x = wrap(i * spacing - scroll * speed / unit, spacing * plants.length) - spacing * .33;
        s.position.set(x, h + 26 * scale);
        const zoom = scale * (.49 + .19 * Math.cos(i * 5));
        s.scale.set((i % 2 ? -1 : 1) * zoom, zoom);
        s.rotation = .012 * Math.sin(time * .91 + i);
        s.tint = 0xc2cfbb;
      }
      for (const [i, s] of canopy.entries()) {
        const zoom = Math.min(h / 660, w / 850) * (.74 + i * .11);
        const shift = Math.sin(scroll * .0014 + i * .6) * 42 * scale;
        s.position.set(i ? w + shift : shift, -15 * scale);
        s.scale.set(zoom * (i ? -1 : 1), zoom);
        s.rotation = .023 * Math.sin(time * .72 + i);
        s.tint = 0x91a69c;
      }
      app.render();
    }
    app.canvas.className = 'pixi-valley';
    app.canvas.setAttribute('aria-hidden', 'true');
    view.insertBefore(app.canvas, view.querySelector('#worldA'));
    draw({ dt: 0, scroll: 0, unit: 1, top: 0, progress: 0, question: false });
    return { draw, dressFork, paintBridge:paintJungleBridge, lightCast(...args) { updateCastLight=lightCast(...args); }, cheer() { if (!reduced) flash = 1; }, destroy() { if (!disposed) { disposed = true; dispose(); } } };
  } catch (error) {
    dispose();
    throw error;
  }
}
