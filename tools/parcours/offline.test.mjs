// node --test tools/parcours/offline.test.mjs — the parcours offline list (js/parcours/offline-files.js) is up to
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
  for (const f of ['parcours.html', 'manifest.webmanifest', 'meadow-preview.html', 'content/parcours/parcours-v3.json', 'audio/manifest.json',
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
  assert.ok(!names.includes('sw.js') && !names.includes('js/pwa-files.js') && !names.includes(OUTPUT));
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
  // B1 (alpha): the parcours' own list first, then the main game's (it no longer waits behind its 85 MB of voices)
  assert.match(sw, /precacheParcours\(\)\.then\(\(\) => precache\(true\)\)/);
  // the main game's list is never touched by the parcours tooling
  assert.ok(!readFileSync(join(ROOT, 'js/pwa-files.js'), 'utf8').includes('parcours-files'));
});

/* UX r5 plan, item 3 (one app, one worker): index.html and parcours.html register the same sw.js on scope ./. Run the
 * real worker in a sandbox (fake caches, fetch, clients): it reads both lists, keeps the parcours' files (a missing one is
 * skipped), and on activation removes only out-of-date versions, never the other page's cache. */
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

test('the one worker keeps the parcours list next to the game shell, never a voice at install', async () => {
  const w = runWorker();
  await w.install();
  assert.ok(w.imported.includes('js/pwa-files.js') && w.imported.includes('js/parcours/offline-files.js'), 'both lists are read');
  const shell = new Set(JSON.parse(readFileSync(join(ROOT, 'js/pwa-files.js'), 'utf8').split('self.LICORNE_PWA = ')[1].trim().replace(/;$/, '')).files);
  assert.ok(!w.fetched.some(f => f.endsWith('.mp3') && !shell.has(f)), 'no parcours voice at install');
  const { files } = listed();
  const own = [...w.stores.entries()].find(([n]) => n.startsWith('licorne-parcours-v1-'))[1];
  assert.equal(own.map.size, files.length);
  assert.ok(![...w.stores.keys()].some(n => n.endsWith('-none')), 'no stray « -none » cache');
  // the list's real size on disk stays lean (≤ 6 MB without voices)
  const bytes = files.reduce((a, [f]) => a + readFileSync(join(ROOT, f)).length, 0);
  assert.ok(bytes <= 6e6, `${(bytes / 1e6).toFixed(1)} MB`);
});

test('one missing parcours file is skipped and the worker still installs; nothing reachable fails the install', async () => {
  const { files } = listed();
  const shell = JSON.parse(readFileSync(join(ROOT, 'js/pwa-files.js'), 'utf8').split('self.LICORNE_PWA = ')[1].trim().replace(/;$/, '')).files;
  const gone = files.map(([f]) => f).find(f => !shell.includes(f));   // a parcours-only file (the game shell must be complete)
  const w = runWorker({ missing: new Set([gone]) });
  await w.install();
  const own = [...w.stores.entries()].find(([n]) => n.startsWith('licorne-parcours-v1-'))[1];
  assert.equal(own.map.size, files.length - 1);
  await assert.rejects(runWorker({ offline: true }).install());
});

test('B1 (alpha): one main-game file in 404 (a voice) does not abort the install; the parcours is kept before the game shell', async () => {
  const shell = JSON.parse(readFileSync(join(ROOT, 'js/pwa-files.js'), 'utf8').split('self.LICORNE_PWA = ')[1].trim().replace(/;$/, '')).files;
  const voice = shell.find(f => f.endsWith('.mp3')) || shell[shell.length - 1];
  const w = runWorker({ missing: new Set([voice]) });
  await w.install();
  const game = [...w.stores.entries()].find(([n]) => n.startsWith('licorne-shell-v2-'))[1];
  assert.equal(game.map.size, shell.length - 1, 'every other file of the game shell is kept');
  const { files } = listed();
  const lastParcours = Math.max(...files.map(([f]) => w.fetched.indexOf(f)));
  const firstMp3 = w.fetched.findIndex(f => f.endsWith('.mp3'));
  assert.ok(firstMp3 < 0 || lastParcours < firstMp3, 'the parcours list does not wait behind the main game\'s voices');
});

test('activation removes only out-of-date versions: the game shell, the voices and the parcours stay', async () => {
  const w = runWorker();
  await w.install();
  const keep = [...w.stores.keys()];
  for (const old of ['licorne-shell-v2-none', 'licorne-shell-v2-0ld', 'licorne-parcours-v1-0ld']) w.cacheFor(old);
  w.cacheFor('licorne-media-v1');
  await w.activate();
  const left = [...w.stores.keys()];
  for (const k of [...keep, 'licorne-media-v1']) assert.ok(left.includes(k), k + ' kept');
  for (const k of ['licorne-shell-v2-none', 'licorne-shell-v2-0ld', 'licorne-parcours-v1-0ld']) assert.ok(!left.includes(k), k + ' removed');
});

test('index.html and parcours.html register the same worker address (no ping-pong between two scripts)', () => {
  const off = readFileSync(join(ROOT, 'js/parcours/offline.js'), 'utf8');
  assert.match(off, /WORKER_URL = 'sw\.js'/);
  assert.match(off, /register\(WORKER_URL/);
  assert.match(readFileSync(join(ROOT, 'js/pwa.js'), 'utf8'), /register\('sw\.js'/);
  assert.doesNotMatch(readFileSync(join(ROOT, 'sw.js'), 'utf8'), /app=parcours'|PARCOURS_ONLY/);
});
