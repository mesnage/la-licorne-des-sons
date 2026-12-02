/* La Licorne des Sons — service worker de l'application installable.
   Code et pages : réseau d'abord (toujours la dernière version en ligne), copie locale hors ligne.
   Voix : gardées sur l'appareil à la première écoute. Aucune synthèse vocale, aucun contenu modifié.
   Paillette 100 jours (parcours.html) : sa propre liste (js/parcours/offline-files.js, générée par
   tools/parcours/offline_files.mjs) est gardée dans son propre cache, versionné ; un fichier inchangé (même empreinte)
   est recopié de l'ancien cache au lieu d'être retéléchargé.
   Une seule application (1er déc.) : index.html et parcours.html enregistrent la MÊME adresse, sw.js, sur la même
   portée ; passer de l'un à l'autre ne remplace donc jamais le travailleur. Il garde les deux listes ; un fichier du
   parcours manquant est sauté (signalé aux parents), il n'empêche pas l'installation. Aucun cache d'un jeu n'est
   vidé pour l'autre. (L'ancienne adresse sw.js?app=parcours est remplacée par celle-ci à la première visite.) */
importScripts('js/pwa-files.js');
try { importScripts('js/parcours/offline-files.js'); } catch (error) { /* liste absente : le parcours reste en ligne */ }

const SHELL = 'licorne-shell-v2-' + (self.LICORNE_PWA?.version || 'none');
const MEDIA = 'licorne-media-v1';
const NETWORK_WAIT = 4000;
const scope = self.registration.scope;
const { version = 'dev', files = [] } = self.LICORNE_PWA || {};
const STAMP = scope + '__licorne-refreshed';
const PARCOURS_LIST = self.PARCOURS_OFFLINE || { version: 'none', files: [] };
const PARCOURS = 'licorne-parcours-v1-' + PARCOURS_LIST.version;
const HASH = 'x-licorne-sha256';

/* Une seule entrée par fichier : les suffixes ?v=… et les adresses sans .html pointent vers la même copie. */
function keyFor(url) {
  const u = new URL(url);
  let path = u.pathname;
  if (path.endsWith('/')) path += 'index.html';
  else if (!/\.[a-z0-9]+$/i.test(path)) path += '.html';
  return u.origin + path;
}
const isMedia = path => /\.(mp3|webp|jpe?g|png|svg|woff2?)$/i.test(path);
const isFrozen = path => /[-/][0-9a-f]{10,}\.mp3$/i.test(path);

/* Une réponse issue d'une redirection ne peut pas servir une navigation : on la recopie. */
async function storable(response) {
  if (!response.redirected) return response;
  return new Response(await response.blob(), { status: response.status, statusText: response.statusText, headers: response.headers });
}
async function keep(cacheName, key, response) {
  if (!response || response.status !== 200 || response.type === 'opaque') return;
  try {
    const cache = await caches.open(cacheName);
    await cache.put(key, await storable(response));
  } catch (error) { /* stockage plein ou refusé : le jeu continue en ligne */ }
}

/* B1 (tests alpha, 2 déc.) : un fichier qui ne répond pas 200 est sauté (repris en ligne, puis à la revalidation du
   jour) au lieu de faire échouer toute l'installation ; le parcours est gardé AVANT le jeu principal.
   Cause, à corriger à la source par le propriétaire : tools/pwa-files.mjs (l. 33, walk('audio', … .mp3)) met les
   4 495 MP3 du jeu principal (85 Mo) dans js/pwa-files.js, donc l'installation les télécharge tous, alors que
   CLAUDE.md dit « MP3s are stored on first listen, never at install ». */
async function precache(reuse = false) {
  const cache = await caches.open(SHELL);
  const pending = files.map(file => new URL(file, scope).href);
  let failed = 0;
  for (let i = 0; i < pending.length; i += 8) {
    await Promise.all(pending.slice(i, i + 8).map(async url => {
      if (reuse && await cache.match(keyFor(url))) return;
      let response = null;
      try { response = await fetch(url, { cache: 'no-cache' }); } catch (error) { /* hors ligne pendant l'installation */ }
      if (!response || response.status !== 200) { failed++; return; }
      await cache.put(keyFor(url), await storable(response));
    }));
    for (const client of await self.clients.matchAll({includeUncontrolled:true})) client.postMessage({type:'licorne:offline',done:Math.min(i+8,pending.length),total:pending.length,missing:parcoursMissing.length});
  }
  // rien n'a pu être téléchargé (hors ligne, serveur en panne) : l'installation échoue et sera retentée
  if (pending.length && failed === pending.length) throw new Error('Téléchargement impossible');
}
/* Le parcours : chaque fichier porte l'empreinte de son contenu ; une copie de même empreinte est reprise telle quelle. */
async function digest(buffer) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer));
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('').slice(0, 12);
}
async function precacheParcours() {
  const missing = [];
  const cache = await caches.open(PARCOURS);
  const older = [];
  for (const name of await caches.keys()) if (name.startsWith('licorne-parcours-') && name !== PARCOURS) older.push(await caches.open(name));
  const list = PARCOURS_LIST.files;
  for (let i = 0; i < list.length; i += 6) {
    await Promise.all(list.slice(i, i + 6).map(async ([file, hash]) => {
      const url = new URL(file, scope).href, key = keyFor(url);
      if (await cache.match(key)) return;
      for (const old of older) {
        const copy = await old.match(key);
        if (copy && copy.headers.get(HASH) === hash) { await cache.put(key, copy); return; }
      }
      let response = null;
      try { response = await fetch(url, { cache: 'no-cache' }); } catch (error) { /* hors ligne pendant l'installation */ }
      // un fichier absent ou refusé est sauté : le reste du parcours est gardé, le fichier sera repris en ligne
      if (!response || response.status !== 200) { missing.push(file); return; }
      const body = await response.arrayBuffer();
      const headers = new Headers(response.headers);
      headers.set(HASH, await digest(body));
      await cache.put(key, new Response(body, { status: 200, statusText: response.statusText, headers }));
    }));
    for (const client of await self.clients.matchAll({includeUncontrolled:true})) client.postMessage({type:'licorne:offline',done:Math.min(i+6,list.length),total:list.length,part:'parcours',missing:missing.length});
  }
  // tout manque (hors ligne, serveur en panne) : l'installation échoue et sera retentée, l'ancien travailleur reste
  if (list.length && missing.length === list.length) throw new Error('Téléchargement impossible');
  parcoursMissing = missing;
}
let parcoursMissing = [];
async function prune() {
  const wanted = new Set(files.map(file => keyFor(new URL(file, scope).href)));
  const cache = await caches.open(SHELL);
  for (const request of await cache.keys()) if (!wanted.has(request.url)) await cache.delete(request);
  // seules les versions périmées des trois caches partent (jamais un cache « -none » : la liste est toujours chargée)
  for (const name of await caches.keys()) if (name.startsWith('licorne-') && name !== SHELL && name !== MEDIA && name !== PARCOURS) await caches.delete(name);
}

self.addEventListener('install', event => {
  // le parcours d'abord (sa liste hors ligne n'attend plus les fichiers du jeu principal), puis le jeu principal
  event.waitUntil(precacheParcours().then(() => precache(true)).then(async () => {
    await (await caches.open(MEDIA)).put(STAMP, new Response(String(Date.now())));
    return self.skipWaiting();
  }));
});
self.addEventListener('activate', event => { event.waitUntil(prune().then(() => self.clients.claim())); });

async function networkFirst(request, key, event) {
  const cached = caches.match(key);
  let timer;
  const online = fetch(request).then(response => {
    if (response.status === 200) event.waitUntil(keep(SHELL, key, response.clone()));
    return response;
  });
  online.catch(() => {});
  const slow = new Promise(resolve => { timer = setTimeout(async () => resolve(await cached), NETWORK_WAIT); });
  try {
    const first = await Promise.race([online, slow]);
    if (first) return first;
    return await online;
  } catch (error) {
    const copy = await cached;
    if (copy) return copy;
    throw error;
  } finally { clearTimeout(timer); }
}
async function cacheFirst(request, key, refresh, event) {
  const copy = await caches.match(key);
  if (copy) {
    if (refresh) event.waitUntil(fetch(request).then(response => keep(MEDIA, key, response)).catch(() => {}));
    return copy;
  }
  const response = await fetch(request);
  if (response.status === 200) event.waitUntil(keep(MEDIA, key, response.clone()));
  return response;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(scope)) return;
  const key = keyFor(url.href);
  const path = new URL(key).pathname;
  if (isMedia(path)) event.respondWith(cacheFirst(request, key, !isFrozen(path), event));
  else event.respondWith(networkFirst(request, key, event));
});

/* Une fois par jour au plus, la page demande de revalider les fichiers gardés (réponses 304 si rien n'a changé),
   pour que les activités pas encore rouvertes ne restent pas sur une ancienne version hors ligne. */
async function refresh() {
  const media = await caches.open(MEDIA);
  const last = Number(await (await media.match(STAMP))?.text() || 0);
  if (Date.now() - last < 20 * 3600 * 1000) return false;
  await precache();
  await precacheParcours().catch(() => {});  // a file skipped at install is fetched again
  await media.put(STAMP, new Response(String(Date.now())));
  return true;
}

self.addEventListener('message', event => {
  if (event.data === 'licorne:refresh') event.waitUntil(refresh().catch(() => {}));
  if (event.data === 'licorne:version') event.source?.postMessage({ type: 'licorne:version', version, files: files.length, parcours: PARCOURS_LIST.version, missing: parcoursMissing.length });
});
