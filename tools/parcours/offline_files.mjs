#!/usr/bin/env node
/* Files the game (index.html) needs offline: js/parcours/offline-files.js, read by sw.js.
 *
 *   node tools/parcours/offline_files.mjs           rewrites the list
 *   node tools/parcours/offline_files.mjs --check   exit 1 when the list is out of date (a file changed, was added or removed)
 *
 * The list follows what the page really loads: its stylesheets and scripts, the module graph of js/parcours/app.js
 * (static and dynamic imports, new URL(…, import.meta.url)), the painted world's page and its own graph, fetch()ed
 * JSON, images named in the code, in the built content (the fables' pictures) and url() in the stylesheets.
 * The albums' pictures are NOT in it (team step I, 4 Dec 2026: ten albums would take the list past 6 MB): an album's
 * drawings and its own backgrounds, and the chapters' thumbnails, are kept by the game once the album
 * opens or the chapter is reached (js/parcours/app.js keepAhead / readAlbum; lazyAlbumFiles() below lists them). Voices (MP3) are never in it: the game keeps the clips
 * of the missions to come once they are needed (js/parcours/offline.js). Each file carries the hash of its bytes, so
 * a new version of the list downloads only the files that changed. */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const OUTPUT = 'js/parcours/offline-files.js';
const ENTRY = 'index.html';
const ALWAYS = ['index.html', 'parcours.html', 'manifest.webmanifest', 'favicon.svg', 'content/parcours/parcours-v3.json', 'audio/manifest.json',
  'audio/parcours/manifest.json', 'audio/parcours/texts.json', 'assets/icons/apple-touch-icon.png', 'assets/icons/icon-192.png'];
/* UI F1 (offline ≤ 6 MB): the 512 px install icons of the manifest (≈ 400 KB) are not in the list. The browser fetches
 * them itself when the app is installed, which needs a connection anyway; the page never shows them offline (its own
 * icons are favicon.svg and apple-touch-icon.png, both listed). */
const INSTALL_ONLY = /(^|\/)icon(-maskable)?-512\.png$/;
const IMAGE = /\.(webp|jpe?g|png|svg|woff2?)$/i;

const exists = p => existsSync(join(ROOT, p)) && statSync(join(ROOT, p)).isFile();
const clean = spec => spec.split(/[?#]/)[0];
/** A path relative to `from` (a file), as a root-relative path, or null when it leaves the site. */
function resolveFrom(from, spec) {
  if (!spec || /^(?:[a-z]+:|\/\/|data:|#)/i.test(spec)) return null;
  const base = spec.startsWith('/') ? '' : dirname(from);
  const path = normalize(join(base, clean(spec.replace(/^\//, '')))).replace(/\\/g, '/');
  return path.startsWith('..') ? null : path;
}

/** The fables' pictures the game keeps when they are needed instead of at install: every album's cover and pages
 * (drawing and painted background) and the chapters' thumbnails (the worker keeps one the first time the map shows it;
 * without it the map shows the habitat's thumbnail, which is installed). A file also named elsewhere (a habitat's
 * painting the page itself uses) is still installed through that other reference. */
export function lazyAlbumFiles(content = JSON.parse(readFileSync(join(ROOT, 'content/parcours/parcours-v3.json'), 'utf8'))) {
  const out = new Set();
  for (const c of content.chapters || []) {
    const art = c.art || {};
    for (const a of [art.cover, ...Object.values(art.pages || {})]) if (a) { if (a.bg) out.add(a.bg); if (a.fg) out.add(a.fg); }
    (c.thumb || []).forEach(f => out.add(f));
  }
  return out;
}

let assetIndex = null;
function assetsByName() {
  if (assetIndex) return assetIndex;
  assetIndex = new Map();
  const walk = dir => {
    for (const name of readdirSync(join(ROOT, dir)).sort()) {
      if (name.startsWith('.')) continue;
      const path = `${dir}/${name}`;
      if (statSync(join(ROOT, path)).isDirectory()) walk(path);
      else if (IMAGE.test(name)) { if (!assetIndex.has(name)) assetIndex.set(name, []); assetIndex.get(name).push(path); }
    }
  };
  walk('assets');
  return assetIndex;
}

export function collectFiles() {
  const files = new Set(), queue = [];
  // The optional WebGL experiment loads on demand. A first offline visit uses the painted renderer.
  // The worker and the lists it reads are never kept by themselves.
  // The atlas includes royaume-mini.jpg offline and caches the full painting when opened.
  const skip = new Set(['assets/storybook/noel.jpg', 'assets/parcours/royaume.jpg', 'sw.js', OUTPUT, 'js/pixi-jungle/jungle.js', 'js/pixi-beach/beach.js', 'js/pixi-worlds/world.js', 'js/pixi-kingdom/garden.js', 'js/pixi-candy/candy.js']);
  const add = path => { if (path && !skip.has(path) && exists(path) && !path.endsWith('.mp3') && !files.has(path)) { files.add(path); queue.push(path); } };
  ALWAYS.forEach(add);
  while (queue.length) {
    const file = queue.shift();
    // the built content names the fables' pictures (content.chapters: album pages, covers, the map's thumbnails)
    if (file.startsWith('content/parcours/') && file.endsWith('.json')) {
      const text = readFileSync(join(ROOT, file), 'utf8');
      const lazy = lazyAlbumFiles(JSON.parse(text));
      for (const [, spec] of text.matchAll(/"(assets\/[A-Za-z0-9_.\/-]+\.(?:webp|jpe?g|png|svg))"/g)) if (!lazy.has(spec)) add(spec);
      continue;
    }
    if (!/\.(html|js|mjs|css|webmanifest)$/.test(file)) continue;
    const text = readFileSync(join(ROOT, file), 'utf8');
    const page = file.endsWith('.html');
    if (page) {
      for (const [, spec] of text.matchAll(/<(?:link|script|img|source)\b[^>]*?\b(?:href|src)=["']([^"']+)["']/gi)) add(resolveFrom(file, spec));
    }
    if (file.endsWith('.js') || file.endsWith('.mjs') || page) {
      // module graph: relative to the module itself
      for (const [, spec] of text.matchAll(/\b(?:import|export)\s[^'";]*?\bfrom\s*['"]([^'"]+)['"]/g)) add(resolveFrom(file, spec));
      for (const [, spec] of text.matchAll(/\bimport\s*['"]([^'"]+)['"]/g)) add(resolveFrom(file, spec));
      for (const [, spec] of text.matchAll(/\bimport\(\s*['"]([^'"]+)['"]\s*\)/g)) add(resolveFrom(file, spec));
      for (const mt of text.matchAll(/new\s+(?:window\.)?URL\(\s*['"]([^'"?#]+)/g)) {
        if (text.slice(mt.index, mt.index + 400).includes('import.meta.url')) add(resolveFrom(file, mt[1]));
      }
      // fetch(), importScripts() and page links: relative to the page (every page of the game sits at the root)
      for (const [, spec] of text.matchAll(/\b(?:fetch|importScripts|register)\(\s*['"]([^'"]+)['"]/g)) add(resolveFrom(ENTRY, spec));
      for (const [, spec] of text.matchAll(/['"`]((?:assets|content|audio|css|js)\/[A-Za-z0-9_.\/-]+\.(?:json|webp|jpe?g|png|svg|woff2?|css|js))['"`?]/g)) add(spec);
      // images named by file name only (« STORYBOOK = { meadow: 'meadow.webp' } »): the asset with that name
      for (const [, name] of text.matchAll(/['"]([A-Za-z0-9_-]+\.(?:webp|jpe?g|png|svg))['"]/g)) (assetsByName().get(name) || []).forEach(add);
    }
    if (file.endsWith('.css') || page) {
      for (const [, spec] of text.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) add(resolveFrom(file, spec));
      for (const [, spec] of text.matchAll(/@import\s+(?:url\()?['"]([^'"]+)['"]/g)) add(resolveFrom(file, spec));
    }
    if (file.endsWith('.webmanifest')) {
      try { for (const icon of JSON.parse(text).icons || []) { const src = resolveFrom(file, icon.src); if (src && !INSTALL_ONLY.test(src)) add(src); } } catch (e) { /* not JSON */ }
    }
  }
  return [...files].sort();
}

const hashOf = file => createHash('sha256').update(readFileSync(join(ROOT, file))).digest('hex').slice(0, 12);
export function render(files) {
  const list = files.map(file => [file, hashOf(file)]);
  const version = createHash('sha256').update(list.map(x => x.join(':')).join('\n')).digest('hex').slice(0, 12);
  return '/* Generated by tools/parcours/offline_files.mjs — do not edit by hand. Files the parcours keeps offline (sw.js). */\n'
    + `self.PARCOURS_OFFLINE = ${JSON.stringify({ version, files: list }, null, 0).replace(/\],\[/g, '],\n [')};\n`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const wanted = render(collectFiles());
  const target = join(ROOT, OUTPUT);
  if (process.argv.includes('--check')) {
    if (!existsSync(target) || readFileSync(target, 'utf8') !== wanted) {
      console.error(`${relative(process.cwd(), target)} is out of date: run « node tools/parcours/offline_files.mjs ».`);
      process.exit(1);
    }
    console.log('Parcours offline list up to date.');
  } else {
    writeFileSync(target, wanted);
    const files = collectFiles();
    const bytes = files.reduce((t, f) => t + statSync(join(ROOT, f)).size, 0);
    console.log(`${OUTPUT}: ${files.length} files, ${(bytes / 1e6).toFixed(1)} MB.`);
  }
}
