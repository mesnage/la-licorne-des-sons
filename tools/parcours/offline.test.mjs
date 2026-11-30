// node --test tools/parcours/offline.test.mjs — the parcours offline list (js/parcours/offline-files.js) is up to
// date, complete for the page and its painted world, and holds no voices; sw.js keeps it in its own cache.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { ROOT, OUTPUT, collectFiles, render } from './offline_files.mjs';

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
  for (const f of ['parcours.html', 'parcours.webmanifest', 'meadow-preview.html', 'content/parcours/parcours-v3.json', 'audio/manifest.json',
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

test('sw.js reads the list, keeps it in its own versioned cache and never prunes it while current', () => {
  const sw = readFileSync(join(ROOT, 'sw.js'), 'utf8');
  assert.match(sw, /importScripts\('js\/parcours\/offline-files\.js'\)/);
  assert.match(sw, /const PARCOURS = 'licorne-parcours-v1-' \+ PARCOURS_LIST\.version/);
  assert.match(sw, /name !== PARCOURS\)\)? await caches\.delete/);
  assert.match(sw, /precache\(true\)\)\.then\(precacheParcours\)/);
  // the main game's list is never touched by the parcours tooling
  assert.ok(!readFileSync(join(ROOT, 'js/pwa-files.js'), 'utf8').includes('parcours-files'));
});

/* Round 2 (L2): the parcours registers sw.js?app=parcours. Run the real worker in a sandbox (fake caches, fetch,
 * clients): it never imports the old games' list, keeps only its own files, and one missing file does not stop it. */
import vm from 'node:vm';
const { Headers, Response } = globalThis;
function runWorker({ query = '?app=parcours', missing = new Set(), offline = false } = {}) {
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
  return { install, stores, imported, fetched, listeners };
}

test('the parcours worker keeps only its own list, never the old games (≈ 92 MB)', async () => {
  const w = runWorker();
  await w.install();
  assert.ok(!w.imported.includes('js/pwa-files.js'), 'js/pwa-files.js is not read');
  assert.ok(!w.fetched.some(f => f.endsWith('.mp3')), 'no voice at install');
  const { files } = listed();
  assert.deepEqual([...w.stores.keys()].filter(n => n.startsWith('licorne-shell')), []);
  const own = [...w.stores.entries()].find(([n]) => n.startsWith('licorne-parcours-v1-'))[1];
  assert.equal(own.map.size, files.length);
  assert.ok(w.fetched.every(f => files.some(([x]) => x === f)), 'only listed files are fetched');
  // the list's real size on disk stays lean (≤ 6 MB without voices)
  const bytes = files.reduce((a, [f]) => a + readFileSync(join(ROOT, f)).length, 0);
  assert.ok(bytes <= 6e6, `${(bytes / 1e6).toFixed(1)} MB`);
});

test('one missing file is skipped and the worker still installs; nothing reachable fails the install', async () => {
  const { files } = listed();
  const w = runWorker({ missing: new Set([files[3][0]]) });
  await w.install();
  const own = [...w.stores.entries()].find(([n]) => n.startsWith('licorne-parcours-v1-'))[1];
  assert.equal(own.map.size, files.length - 1);
  await assert.rejects(runWorker({ offline: true }).install());
});

test('the old games keep their own worker list when registered as sw.js (index.html)', async () => {
  const w = runWorker({ query: '' });
  assert.ok(w.imported.includes('js/pwa-files.js'));
});

test('the parcours page registers the parcours-only worker', () => {
  const off = readFileSync(join(ROOT, 'js/parcours/offline.js'), 'utf8');
  assert.match(off, /WORKER_URL = 'sw\.js\?app=parcours'/);
  assert.match(off, /register\(WORKER_URL/);
});
