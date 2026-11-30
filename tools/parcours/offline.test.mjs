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
  assert.match(sw, /name !== PARCOURS\) await caches\.delete/);
  assert.match(sw, /precache\(true\)\.then\(precacheParcours\)/);
  // the main game's list is never touched by the parcours tooling
  assert.ok(!readFileSync(join(ROOT, 'js/pwa-files.js'), 'utf8').includes('parcours-files'));
});
