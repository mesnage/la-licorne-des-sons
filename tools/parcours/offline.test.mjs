// node --test tools/parcours/offline.test.mjs — the game's offline list (js/parcours/offline-files.js) is up to
// date, complete for the page and its painted world, and holds no voices; sw.js keeps it in its own cache.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { ROOT, OUTPUT, collectFiles, render, lazyAlbumFiles } from './offline_files.mjs';

const listed = () => {
  const text = readFileSync(join(ROOT, OUTPUT), 'utf8');
  return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
};

test('the offline list is up to date (rerun node tools/parcours/offline_files.mjs)', () => {
  assert.equal(readFileSync(join(ROOT, OUTPUT), 'utf8'), render(collectFiles()));
});

test('it holds the page, every parcours module, the content and the voice manifests, and no voice', () => {
  const { files, version } = listed();
  const names = files.map(([f]) => f);
  assert.match(version, /^[0-9a-f]{12}$/);
  for (const f of ['index.html', 'parcours.html', 'manifest.webmanifest', 'scene.html', 'content/parcours/parcours-v3.json', 'audio/manifest.json',
    'audio/parcours/manifest.json', 'audio/parcours/texts.json', 'css/parcours.css', 'css/parcours-parent.css', 'js/parcours/support.js',
    'js/meadow/world.js', 'js/meadow/preview.js', 'js/audio.js', 'assets/storybook/paillette-et-caneton.svg'])
    assert.ok(names.includes(f), f);
  // every module of the parcours folder that the page's code imports is in it (estimate.js serves the tests only)
  const code = readdirSync(join(ROOT, 'js/parcours')).filter(x => x.endsWith('.js')).map(x => readFileSync(join(ROOT, 'js/parcours', x), 'utf8')).join('\n');
  for (const f of readdirSync(join(ROOT, 'js/parcours')).filter(x => x.endsWith('.js') && x !== 'offline-files.js')) {
    if (new RegExp(`from '\\./${f.replace('.', '\\.')}`).test(code) || f === 'app.js' || f === 'support.js') assert.ok(names.includes('js/parcours/' + f), f);
  }
  // the paintings of the seven worlds shown while the scene loads
  const content = JSON.parse(readFileSync(join(ROOT, 'content/parcours/parcours-v3.json')));
  const app = readFileSync(join(ROOT, 'js/parcours/app.js'), 'utf8');
  for (const w of content.worlds) {
    const pic = new RegExp(`${w.habitat}: '([^']+)'`).exec(app)?.[1];
    if (pic) assert.ok(names.includes('assets/storybook/' + pic), w.habitat);
  }
  assert.ok(!names.some(f => f.endsWith('.mp3')), 'voices are kept when needed, never at install');
  assert.ok(!names.includes('sw.js') && !names.includes(OUTPUT));
  for (const [f, hash] of files) {
    assert.ok(existsSync(join(ROOT, f)), f);
    assert.equal(hash, createHash('sha256').update(readFileSync(join(ROOT, f))).digest('hex').slice(0, 12), f);
  }
});

test('team step I: the albums are not installed; the game keeps an album when it opens, and says so kindly offline', () => {
  const names = new Set(listed().files.map(([f]) => f));
  const content = JSON.parse(readFileSync(join(ROOT, 'content/parcours/parcours-v3.json')));
  const lazy = lazyAlbumFiles(content);
  let drawings = 0;
  for (const c of content.chapters) {
    const art = c.art || {};
    for (const a of [art.cover, ...Object.values(art.pages || {})].filter(Boolean)) {
      assert.ok(existsSync(join(ROOT, a.fg)) && existsSync(join(ROOT, a.bg)), a.fg);
      assert.ok(lazy.has(a.fg) && !names.has(a.fg), `${a.fg}: kept when the album opens, not at install`);
      drawings++;
    }
    for (const t of c.thumb || []) assert.ok(!names.has(t) && existsSync(join(ROOT, t)), t);
    // a habitat painting an album draws over is still installed when the page itself uses it
    if (art.cover && /^assets\/storybook\//.test(art.cover.bg)) assert.ok(names.has(art.cover.bg), art.cover.bg);
  }
  assert.ok(drawings >= 80, `${drawings} album pictures`);
  assert.ok(![...names].some(f => f.startsWith('assets/fables/')), 'no fable picture at install');
  // the habitat thumbnails a chapter falls back to are installed
  for (const c of content.chapters) assert.ok([...names].some(f => f.startsWith('assets/parcours/mondes/' + c.habitat)), c.habitat);
  // the page keeps them: at the album's first opening (or the friendly page without a connection), and ahead (keepAhead)
  const app = readFileSync(join(ROOT, 'js/parcours/app.js'), 'utf8');
  assert.match(app, /countKept\(files\)[\s\S]{0,400}openAlbumUnavailable/);
  // (UI F1: with the album page the next mission shows during its story)
  assert.match(app, /keepVoices\(\[\.\.\.albumFilesToKeep\(content, p, \{ next \}\), \.\.\.pages\]\)/);
  assert.match(readFileSync(join(ROOT, 'js/parcours/album.js'), 'utf8'), /export function openAlbumUnavailable/);
});

test('sw.js reads the list, keeps it in its own versioned cache and never prunes it while current', () => {
  const sw = readFileSync(join(ROOT, 'sw.js'), 'utf8');
  assert.match(sw, /importScripts\('js\/parcours\/offline-files\.js'\)/);
  assert.match(sw, /const PARCOURS = 'licorne-parcours-v1-' \+ PARCOURS_LIST\.version/);
  assert.match(sw, /name !== PARCOURS\)\)? await caches\.delete/);
  // one game, one list (6 Dec 2026): the removed games' list and its 85 MB of voices are gone
  assert.doesNotMatch(sw, /pwa-files|LICORNE_PWA/);
  assert.match(sw, /event\.waitUntil\(precacheParcours\(\)\.then/);
});

/* One app, one worker: index.html (and the old parcours.html bookmark, which goes to it) register sw.js on scope ./.
 * Run the real worker in a sandbox (fake caches, fetch, clients): it reads the game's list, keeps its files (a missing
 * one is skipped), and on activation removes only out-of-date versions and the removed games' caches. */
import vm from 'node:vm';
const { Headers, Response } = globalThis;
function runWorker({ query = '', missing = new Set(), offline = false } = {}) {
  const stores = new Map(), imported = [], fetched = [], listeners = {};
  const cacheFor = name => {
    if (!stores.has(name)) {
      const map = new Map();
      stores.set(name, { map, match: async k => map.get(typeof k === 'string' ? k : k.url), put: async (k, v) => { map.set(typeof k === 'string' ? k : k.url, v); },
        keys: async () => [...map.keys()].map(url => ({ url })), delete: async r => map.delete(r.url) });
    }
    return stores.get(name);
  };
  const scope = 'https://x.test/';
  const self = {
    location: { href: scope + 'sw.js' + query }, registration: { scope },
    clients: { matchAll: async () => [], claim: async () => {} }, skipWaiting: async () => {},
    addEventListener: (type, fn) => { listeners[type] = fn; }
  };
  const sandbox = {
    self, URL, Headers, Response, Uint8Array, Promise, Date, Math, Error, setTimeout, clearTimeout, String, Array,
    crypto: globalThis.crypto,
    caches: { open: async n => cacheFor(n), keys: async () => [...stores.keys()], delete: async n => stores.delete(n), match: async k => { for (const c of stores.values()) { const r = await c.match(k); if (r) return r; } } },
    fetch: async url => {
      const path = new URL(url).pathname.slice(1); fetched.push(path);
      if (offline) throw new Error('offline');
      return missing.has(path) ? new Response('', { status: 404 }) : new Response('x'.repeat(10), { status: 200 });
    },
    importScripts: file => {
      imported.push(file);
      vm.runInContext(readFileSync(join(ROOT, file), 'utf8'), ctx);
    }
  };
  sandbox.self.importScripts = sandbox.importScripts;
  const ctx = vm.createContext(sandbox);
  vm.runInContext(readFileSync(join(ROOT, 'sw.js'), 'utf8'), ctx);
  const install = () => new Promise((resolve, reject) => listeners.install({ waitUntil: p => p.then(resolve, reject) }));
  const activate = () => new Promise((resolve, reject) => listeners.activate({ waitUntil: p => p.then(resolve, reject) }));
  return { install, activate, stores, cacheFor, imported, fetched, listeners };
}

test('the one worker keeps the game list, never a voice at install', async () => {
  const w = runWorker();
  await w.install();
  assert.deepEqual(w.imported, ['js/parcours/offline-files.js'], 'one list');
  assert.ok(!w.fetched.some(f => f.endsWith('.mp3')), 'no voice at install');
  const { files } = listed();
  const own = [...w.stores.entries()].find(([n]) => n.startsWith('licorne-parcours-v1-'))[1];
  assert.equal(own.map.size, files.length);
  assert.ok(![...w.stores.keys()].some(n => n.endsWith('-none')), 'no stray « -none » cache');
  // the list's real size on disk stays lean (≤ 6 MB without voices)
  const bytes = files.reduce((a, [f]) => a + readFileSync(join(ROOT, f)).length, 0);
  assert.ok(bytes <= 6e6, `${(bytes / 1e6).toFixed(1)} MB`);
});

test('one missing file is skipped and the worker still installs; nothing reachable fails the install', async () => {
  const { files } = listed();
  const gone = files.map(([f]) => f).find(f => f.startsWith('js/meadow/'));
  const w = runWorker({ missing: new Set([gone]) });
  await w.install();
  const own = [...w.stores.entries()].find(([n]) => n.startsWith('licorne-parcours-v1-'))[1];
  assert.equal(own.map.size, files.length - 1);
  await assert.rejects(runWorker({ offline: true }).install());
});

test('activation removes only out-of-date versions and the removed games\' caches: the voices and the game list stay', async () => {
  const w = runWorker();
  await w.install();
  const keep = [...w.stores.keys()];
  for (const old of ['licorne-shell-v2-none', 'licorne-shell-v2-0ld', 'licorne-parcours-v1-0ld']) w.cacheFor(old);
  w.cacheFor('licorne-media-v1'); w.cacheFor('licorne-shell-v3');
  await w.activate();
  const left = [...w.stores.keys()];
  for (const k of [...keep, 'licorne-media-v1', 'licorne-shell-v3']) assert.ok(left.includes(k), k + ' kept');
  for (const k of ['licorne-shell-v2-none', 'licorne-shell-v2-0ld', 'licorne-parcours-v1-0ld']) assert.ok(!left.includes(k), k + ' removed');
});

test('the game registers one worker address; the old parcours.html bookmark opens index.html', () => {
  const off = readFileSync(join(ROOT, 'js/parcours/offline.js'), 'utf8');
  assert.match(off, /WORKER_URL = 'sw\.js'/);
  assert.match(off, /register\(WORKER_URL/);
  assert.match(readFileSync(join(ROOT, 'parcours.html'), 'utf8'), /location\.replace\('index\.html' \+ location\.search \+ location\.hash\)/);
  assert.match(readFileSync(join(ROOT, 'manifest.webmanifest'), 'utf8'), /"start_url": "\.\/index\.html"/);
  assert.doesNotMatch(readFileSync(join(ROOT, 'sw.js'), 'utf8'), /app=parcours'|PARCOURS_ONLY/);
});
