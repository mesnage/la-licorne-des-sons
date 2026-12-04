/* Les Fables: the album reader (« Ma bibliothèque »), its A5 print view and the bedtime story (« Espace des parents »).
 *
 * A page shows a picture, the line SHE reads (big, Andika, the same words she read in the fable's missions; a small
 * speaker lets her check afterwards) and what Paillette tells (smaller, with « Écouter » : the episode's own clip, the
 * same recording as in the mission). Nothing plays by itself. The last page asks one open question for the family.
 * The bedtime story plays the album's told pages one after the other on a dark screen; the original fable is never
 * played here. Recorded voice only (voice.js), never the device's speech synthesis.
 */
import { albumPages, toldOf } from './fables.js';
import { icon } from './icons.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const art = (a, cls = 'alb-art') => (a ? `<figure class="${cls}"><img class="alb-bg" src="${esc(a.bg)}" alt="" style="object-position:${a.x}% 55%" decoding="async"><img class="alb-fg" src="${esc(a.fg)}" alt="" decoding="async"></figure>` : '');
const LISTEN = icon('chapter-sounds');

function pageHtml(p, fable, { print = false } = {}) {
  const told = p.told.map(t => esc(t.t)).join(' ');
  if (p.kind === 'cover') {
    return `<article class="alb-page alb-cover" data-kind="cover">${art(p.art)}<div class="alb-text"><h1 class="alb-title">${esc(fable.title)}</h1>`
      + `<p class="alb-by">d’après Jean de La Fontaine</p>${print ? '' : `<button type="button" class="alb-listen" data-told aria-label="Écouter le début">${LISTEN}<span>Écouter</span></button>`}</div></article>`;
  }
  if (p.kind === 'question') {
    return `<article class="alb-page alb-question" data-kind="question">${art(albumPages(fable)[0].art, 'alb-art alb-art-small')}<div class="alb-text">`
      + `<p class="alb-ask">${esc(told)}</p>${print ? '<p class="alb-print-note">Une question pour en parler ensemble, sans bonne ni mauvaise réponse.</p>' : `<button type="button" class="alb-listen" data-told aria-label="Écouter la question">${LISTEN}<span>Écouter</span></button>`}</div></article>`;
  }
  return `<article class="alb-page" data-kind="page" data-n="${p.n}">${art(p.art)}<div class="alb-text">`
    + `<p class="alb-read${p.caption.pseudo ? ' alb-pseudo' : ''}"><span>${esc(p.caption.t)}</span>${print ? '' : `<button type="button" class="alb-check" data-caption aria-label="Écouter pour vérifier">${LISTEN}</button>`}</p>`
    + `<div class="alb-told">${print ? '' : `<button type="button" class="alb-listen" data-told aria-label="Écouter l’histoire de cette page">${LISTEN}<span>Écouter</span></button>`}<p>${esc(told)}</p></div>`
    + `${print ? `<span class="alb-folio">${p.n}</span>` : ''}</div></article>`;
}

/**
 * Opens the album in `host` (an element shown over the books screen). speak / stop: voice.js; onEvent(kind) is told
 * 'opened' once and 'read' when she reaches the last page after the others; onClose when it closes.
 */
export function openAlbum(host, fable, { speak, stop, onEvent = () => {}, onClose = () => {}, start = 0 } = {}) {
  const pages = albumPages(fable);
  let i = Math.max(0, Math.min(start, pages.length - 1));
  const seen = new Set();
  host.hidden = false;
  host.innerHTML = `<div class="alb" role="dialog" aria-modal="true" aria-label="Album : ${esc(fable.title)}">`
    + `<header class="alb-top"><button type="button" class="p-icon-btn alb-close" aria-label="Fermer l’album">${icon('back')}</button>`
    + `<span class="alb-dots" aria-hidden="true">${pages.map((_, k) => `<i data-dot="${k}"></i>`).join('')}</span>`
    + `<button type="button" class="p-pill alb-print-btn">Imprimer</button></header>`
    + `<div class="alb-stage" aria-live="polite"></div>`
    + `<nav class="alb-nav"><button type="button" class="alb-arrow alb-prev" aria-label="Page d’avant">${icon('back')}</button>`
    + `<span class="alb-count"></span><button type="button" class="alb-arrow alb-next" aria-label="Page suivante">${icon('next')}</button></nav>`
    + `<div class="alb-print-all" aria-hidden="true">${pages.map(p => pageHtml(p, fable, { print: true })).join('')}</div></div>`;
  const stage = host.querySelector('.alb-stage');
  const show = () => {
    stop();
    const p = pages[i];
    stage.innerHTML = pageHtml(p, fable);
    seen.add(i);
    host.querySelectorAll('[data-dot]').forEach(d => d.classList.toggle('on', Number(d.dataset.dot) === i));
    host.querySelector('.alb-count').textContent = `${i + 1} / ${pages.length}`;
    host.querySelector('.alb-prev').disabled = i === 0;
    host.querySelector('.alb-next').disabled = i === pages.length - 1;
    stage.querySelector('[data-told]')?.addEventListener('click', e => {
      const b = e.currentTarget; b.classList.add('playing');
      speak(p.told.map(t => [t.a, 500]).flat()).then(() => b.classList.remove('playing'));
    });
    stage.querySelector('[data-caption]')?.addEventListener('click', () => speak([p.caption.a]));
    if (p.kind === 'question' && seen.size === pages.length) onEvent('read');
  };
  const go = d => { i = Math.max(0, Math.min(pages.length - 1, i + d)); show(); };
  host.querySelector('.alb-prev').addEventListener('click', () => go(-1));
  host.querySelector('.alb-next').addEventListener('click', () => go(1));
  const close = () => { stop(); host.hidden = true; host.innerHTML = ''; window.removeEventListener('keydown', keys); onClose(); };
  const keys = e => { if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'Escape') close(); };
  window.addEventListener('keydown', keys);
  host.querySelector('.alb-close').addEventListener('click', close);
  host.querySelector('.alb-print-btn').addEventListener('click', () => {
    stop();
    document.body.classList.add('printing-album');
    window.print();
    setTimeout(() => document.body.classList.remove('printing-album'), 500);
  });
  onEvent('opened');
  show();
  return { go, close, get page() { return i; }, pages: pages.length };
}

/**
 * The album cannot open: its pictures are not on this device yet and there is no connection (they are kept once the
 * album opens with a connection). A friendly page for the grown-up next to her, with the cover's painting and a way
 * back; never a broken page. No voice (nothing to record): the close button is the usual one.
 */
export function openAlbumUnavailable(host, fable, { onClose = () => {}, picture = '' } = {}) {
  host.hidden = false;
  host.innerHTML = `<div class="alb alb-away" role="dialog" aria-modal="true" aria-label="Album : ${esc(fable.title)}">`
    + `<header class="alb-top"><button type="button" class="p-icon-btn alb-close" aria-label="Fermer l’album">${icon('back')}</button></header>`
    + `<div class="alb-stage"><article class="alb-page alb-offline" data-kind="offline">`
    + `<figure class="alb-art alb-art-small">${picture ? `<img class="alb-bg" src="${esc(picture)}" alt="" decoding="async">` : ''}<span class="alb-offline-badge">${icon('book')}</span></figure>`
    + `<div class="alb-text"><h1 class="alb-title">${esc(fable.title)}</h1>`
    + `<p class="alb-offline-note">Les images de cet album ne sont pas encore sur cet appareil. Reconnectez-vous à Internet une fois et rouvrez-le : il restera ensuite disponible, même sans connexion.</p>`
    + `<button type="button" class="alb-listen alb-offline-ok">D’accord</button></div></article></div></div>`;
  const close = () => { host.hidden = true; host.innerHTML = ''; window.removeEventListener('keydown', keys); onClose(); };
  const keys = e => { if (e.key === 'Escape') close(); };
  window.addEventListener('keydown', keys);
  host.querySelector('.alb-close').addEventListener('click', close);
  host.querySelector('.alb-offline-ok').addEventListener('click', close);
  return { close, offline: true };
}

/** About how long the bedtime story lasts: the voice says about 13 characters a second, plus the pauses. */
export function bedtimeMinutes(fable) {
  const a = fable.album, chars = [a.intro, ...a.pages.flatMap(p => toldOf(fable, p)), a.question, a.end].reduce((t, x) => t + x.t.length, 0);
  return Math.max(1, Math.round((chars / 13 + 1.2 * (a.pages.length + 3)) / 60));
}

/**
 * The bedtime story in `dialog` (a <dialog>): the told pages one after the other, the page's picture dimmed behind,
 * one big pause / play button and the moon to stop. onDone() when it was heard to the end.
 */
export function openBedtime(dialog, fable, { speak, stop, onDone = () => {} } = {}) {
  const pages = albumPages(fable).filter(p => p.kind !== 'question');
  const parts = [];   // [page index, clip list]
  pages.forEach((p, k) => parts.push([k, p.told.map(t => [t.a, 1200]).flat()]));
  const a = fable.album;
  parts.push([pages.length - 1, [a.question.a, 2400, a.end.a]]);
  let at = 0, playing = false, alive = true;
  dialog.innerHTML = `<div class="bed"><div class="bed-art"></div><p class="bed-title">${esc(fable.title)}</p><p class="bed-where" aria-live="polite"></p>`
    + `<div class="bed-tools"><button type="button" class="bed-play" aria-label="Lecture">${icon('play')}</button>`
    + `<button type="button" class="bed-stop" aria-label="Arrêter l’histoire du soir">${icon('moon')}</button></div>`
    + `<p class="bed-note">L’écran peut rester posé : l’histoire se raconte toute seule (environ ${bedtimeMinutes(fable)} minutes).</p></div>`;
  const artBox = dialog.querySelector('.bed-art'), where = dialog.querySelector('.bed-where'), btn = dialog.querySelector('.bed-play');
  const paint = () => {
    const p = pages[parts[Math.min(at, parts.length - 1)][0]];
    artBox.innerHTML = art(p.art);
    where.textContent = p.kind === 'cover' ? 'Le début' : `Page ${p.n} sur ${pages.length - 1}`;
    btn.innerHTML = icon(playing ? 'pause' : 'play'); btn.setAttribute('aria-label', playing ? 'Pause' : 'Lecture');
  };
  const run = async () => {
    if (playing) return;
    playing = true; paint();
    while (alive && playing && at < parts.length) {
      paint();
      const done = await speak(parts[at][1]);
      if (!alive || !playing) return;
      if (done) at++;
    }
    if (alive && at >= parts.length) { playing = false; paint(); where.textContent = 'Fin. Bonne nuit !'; onDone(); }
  };
  btn.addEventListener('click', () => { if (playing) { playing = false; stop(); paint(); } else run(); });
  const end = () => { alive = false; playing = false; stop(); if (dialog.open) dialog.close(); };
  dialog.querySelector('.bed-stop').addEventListener('click', end);
  dialog.addEventListener('close', () => { alive = false; playing = false; stop(); }, { once: true });
  if (!dialog.open) { try { dialog.showModal(); } catch (e) { dialog.setAttribute('open', ''); } }
  paint();
  return { play: run, stop: end, get at() { return at; }, get playing() { return playing; }, parts: parts.length };
}
