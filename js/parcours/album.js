/* Les Fables: the album reader (« Ma bibliothèque »), its A5 print view and the bedtime story (« Espace des parents »).
 *
 * A page shows a picture, the line SHE reads (big, Andika, the same words she read in the fable's missions; a small
 * speaker lets her check afterwards) and what Paillette tells (smaller, with « Écouter » : the episode's own clip, the
 * same recording as in the mission). Nothing plays by itself. The last page asks one open question for the family.
 * The bedtime story plays the album's told pages one after the other on a dark screen; the original fable is never
 * played here. Recorded voice only (voice.js), never the device's speech synthesis.
 *
 * Fables F1 (integration I2): with the child's profile a page opens as soon as its episodes are played (fables.js
 * albumPages `locked`: « bientôt », no picture, no words, so nothing is told before its day); the question page waits
 * for the fable's last mission. Each story page has the three-step « Je relis » (listen, read together, read alone: the
 * check speaker stays locked until she has tried), its extra lines (`more`) after the caption and, before her first
 * try, its reading note (`hint`, the œu of album 10). La Fontaine's own moral (`moral`, owner's request) has its own
 * page, before the open question.
 */
import { albumPages, toldOf, moralView } from './fables.js';
import { icon } from './icons.js';

/** The reader's pages: albumPages, with La Fontaine's moral on its own page before the question (owner, 4 Dec). */
export function readerPages(fable, opts = {}) {
  const out = [];
  for (const p of albumPages(fable, fable.art, opts)) {
    if (p.kind === 'question' && p.moral) {
      out.push({ kind: 'moral', told: [p.moral], moral: p.moral, locked: p.locked });
      out.push({ ...p, told: p.told.filter(t => t !== p.moral) });
    } else out.push(p);
  }
  return out;
}

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** Round 2 (design r2 P3-10): French spacing that never breaks: a no-break space before ! ? : ; » and after « (no
 * orphan « ! » at the start of a line, album 6 p3). Display only: the words she reads are unchanged. */
export const nbsp = s => String(s ?? '').replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const txt = s => esc(nbsp(s));
const art = (a, cls = 'alb-art') => (a ? `<figure class="${cls}"><img class="alb-bg" src="${esc(a.bg)}" alt="" style="object-position:${a.x}% 55%" decoding="async"><img class="alb-fg" src="${esc(a.fg)}" alt="" decoding="async"></figure>` : '');
const LISTEN = icon('chapter-sounds');
const END = `<span class="alb-end"><button type="button" class="alb-again" data-again>${icon('back')}<span>Relire</span></button>`
  + `<button type="button" class="alb-shelve" data-shelve>${icon('books')}<span>Ranger l’album</span></button></span>`;
/** « Fin », drawn (flat path letters are not needed: a ribbon with the word in the display font, never read aloud). */
const FIN = '<svg viewBox="0 0 220 70" aria-hidden="true"><path d="M14 18h192l-14 17 14 17H14l14-17z" fill="#f3d78a" stroke="#c9932f" stroke-width="3" stroke-linejoin="round"/>'
  + '<text x="110" y="45" text-anchor="middle" font-family="Paillette Display, Fredoka, sans-serif" font-weight="700" font-size="28" fill="#7a4b0c">Fin</text>'
  + '<path d="M28 10l4 8 8 1-6 5 2 8-8-4-8 4 2-8-6-5 8-1zM192 10l4 8 8 1-6 5 2 8-8-4-8 4 2-8-6-5 8-1z" fill="#ffd76a"/></svg>';

function pageHtml(p, fable, { print = false, last = true } = {}) {
  const told = p.told.map(t => txt(t.t)).join(' ');
  if (p.kind === 'cover') {
    return `<article class="alb-page alb-cover" data-kind="cover">${art(p.art)}<div class="alb-text"><h1 class="alb-title">${esc(fable.title)}</h1>`
      + `<p class="alb-by">d’après Jean de La Fontaine</p>${print ? '' : `<button type="button" class="alb-listen" data-told aria-label="Écouter le début">${LISTEN}<span>Écouter</span></button>`}</div></article>`;
  }
  if (p.kind === 'question') {
    // UI F1: the last page: a drawn « Fin », the question in Paillette's bubble (she is the one who asks), then two big
    // ways out: read again, or put the album back on the shelf (never a dead end)
    // round 2: when an epilogue page follows (album 10), « Fin » and the two ways out move to that page
    return `<article class="alb-page alb-question${last ? '' : ' alb-not-last'}" data-kind="question">${print || !last ? '' : `<p class="alb-fin" aria-label="Fin">${FIN}</p>`}${art(albumPages(fable)[0].art, 'alb-art alb-art-small')}<div class="alb-text">`
      + `<div class="alb-bubble">${print ? '' : `<img class="alb-bubble-who" src="assets/storybook/paillette-peinte.svg" alt="">`}<p class="alb-ask">${told}</p></div>`
      + (print ? '<p class="alb-print-note">Une question pour en parler ensemble, sans bonne ni mauvaise réponse.</p>'
        : `<button type="button" class="alb-listen" data-told aria-label="Écouter la question">${LISTEN}<span>Écouter</span></button>`
          + (last ? END : ''))
      + `</div></article>`;
  }
  if (p.kind === 'moral') {
    // La Fontaine's own words (owner, 4 Dec): told by the narrator, shown as a quote; never a line she must read
    // round 2 (design r2 P2-4, editor r2 P2-1): the title says « morale » only where it is one; the attribution sits
    // apart from the quote; one verse a line; the picture is the fable's last story page, not the cover again
    const m = moralView(p.moral), last = albumPages(fable).filter(x => x.kind === 'page' && !x.epilogue).pop();
    return `<article class="alb-page alb-moral" data-kind="moral">${art(last?.art || albumPages(fable)[0].art, 'alb-art alb-art-small')}<div class="alb-text">`
      + `<p class="alb-moral-title">${esc(m.title)}</p><p class="alb-moral-by">${txt(m.by)}</p>`
      // B5 (parent test B, album 10 at 1024×768): « Écouter » comes before the verses, so four long verses never push it
      // under the arrows; the text scrolls if it must
      + `${print ? '' : `<button type="button" class="alb-listen" data-told aria-label="Écouter ${m.isMoral ? 'la morale' : 'les mots de La Fontaine'}">${LISTEN}<span>Écouter</span></button>`}`
      + `<blockquote class="alb-moral-q" data-verses="${m.verses.length}">${m.verses.map(v => `<span class="alb-verse">${txt(v)}</span>`).join('')}</blockquote>`
      + (p.moral?.meaning ? `<p class="alb-moral-meaning"><b>Ce que cela veut dire :</b> ${txt(p.moral.meaning.t || p.moral.meaning)}</p>` : '')
      + `</div></article>`;
  }
  const lines = [p.caption, ...(p.more || [])];
  const read = lines.map((l, k) => `<p class="alb-read${k ? ' alb-read-more' : ''}${l.pseudo ? ' alb-pseudo' : ''}" data-line="${k}"><span>${txt(l.t)}</span>`
    + (k === 0 && !print ? `<button type="button" class="alb-check" data-caption aria-label="Écouter pour vérifier (après avoir essayé)" aria-disabled="true">${LISTEN}<span class="alb-check-lock">${icon('lock')}</span></button>` : '') + '</p>').join('');
  // a long page (two lines to read, or one long sentence) reads a little smaller so the told text keeps its room
  const long = lines.reduce((t, l) => t + l.t.length, 0) > 30;
  const epi = p.epilogue && last && !print;
  return `<article class="alb-page${print ? '' : ' alb-has-rr'}${epi ? ' alb-epilogue' : ''}" data-kind="page" data-n="${p.n}">${epi ? `<p class="alb-fin" aria-label="Fin">${FIN}</p>` : ''}${art(p.art)}<div class="alb-text">`
    + `<div class="alb-lines${long ? ' alb-long' : ''}">${read}</div>`
    + (print ? '' : `<div class="alb-rr" role="group" aria-label="Je relis">`
      + `<button type="button" class="alb-rr-step" data-rr="listen" aria-label="Je relis, étape 1 : écouter"><b>1</b>${LISTEN}</button>`
      + `<button type="button" class="alb-rr-step" data-rr="together" aria-label="Je relis, étape 2 : lire ensemble"><b>2</b>${icon('pair')}</button>`
      + `<button type="button" class="alb-rr-step" data-rr="alone" aria-label="Je relis, étape 3 : lire toute seule"><b>3</b>${icon('book')}</button>`
      + `<button type="button" class="alb-rr-tried" data-tried hidden disabled>${icon('check')}<span>J’ai essayé</span></button></div>`)
    + `<div class="alb-told">${print ? '' : `<button type="button" class="alb-listen" data-told aria-label="Écouter l’histoire de cette page">${LISTEN}<span>Écouter</span></button>`}<p>${esc(told)}</p>`
    + `${print ? '' : `<button type="button" class="alb-more" aria-label="Lire la suite" tabindex="-1">${icon('next')}</button>`}</div>`
    + `${print ? `<span class="alb-folio">${p.n}</span>` : ''}${epi ? END : ''}</div></article>`;
}

/** A page she cannot open yet (its episode is still to play): no picture, no words, a padlock and « bientôt ». */
/** m8 (parent test A): a page never runs under the stage's edge. When the page is taller than the stage (a two-line
 * caption at 1024×768), its picture shrinks first (never below 40 % of its width); then the told text box, which
 * scrolls, is cut between two lines, never through one (the ▾ says there is more). */
function fitPage(stage) {
  const page = stage.querySelector('.alb-page'), art = page?.querySelector(':scope > .alb-art'), box = page?.querySelector('.alb-told');
  if (!page) return;
  if (art) art.style.maxWidth = '';
  if (box) box.style.maxHeight = '';
  const over = () => page.scrollHeight - stage.clientHeight > 1;
  // the picture shrinks only where it sits above the text (portrait and tablets), not beside it (sideways phones)
  if (art && over() && getComputedStyle(page).display !== 'grid') {
    const w0 = art.getBoundingClientRect().width;
    for (let w = w0 * 0.92, k = 0; over() && w > w0 * 0.4 && k < 12; w *= 0.92, k++) art.style.maxWidth = Math.floor(w) + 'px';
  }
  if (!box) return;
  const p = box.querySelector('p'), cs = getComputedStyle(box), lh = p ? parseFloat(getComputedStyle(p).lineHeight) : 0;
  if (!lh || box.scrollHeight <= box.clientHeight + 1) return;
  const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
  const lines = Math.floor((box.clientHeight - pad) / lh);
  if (lines >= 2) box.style.maxHeight = Math.ceil(pad + lines * lh + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth)) + 'px';
}

function lockedHtml(p) {
  const what = p.kind === 'page' ? `La page ${p.n}` : p.kind === 'moral' ? (moralView(p.moral)?.isMoral ? 'La morale' : 'La page des mots de La Fontaine') : 'La dernière page';
  return `<article class="alb-page alb-locked" data-kind="locked" data-of="${p.kind}"><figure class="alb-art alb-art-small alb-art-locked">`
    + `<span class="alb-locked-badge">${icon('lock')}</span></figure><div class="alb-text"><p class="alb-soon">Bientôt</p>`
    + `<p class="alb-soon-note">${what} s’ouvrira quand l’histoire sera arrivée jusque-là.</p></div></article>`;
}

/**
 * Opens the album in `host` (an element shown over the books screen). speak / stop: voice.js; onEvent(kind) is told
 * 'opened' once and 'read' when she reaches the last page after the others; onClose when it closes.
 */
export function openAlbum(host, fable, { speak, stop, onEvent = () => {}, onClose = () => {}, start = 0, profile = null, all = false, prompts = {} } = {}) {
  const pages = readerPages(fable, { profile, all });
  const tried = new Set(), hinted = new Set();   // pages where she has read alone / heard the reading note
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
    + `<div class="alb-print-all" aria-hidden="true">${pages.filter(p => !p.locked).map(p => pageHtml(p, fable, { print: true })).join('')}</div></div>`;
  const stage = host.querySelector('.alb-stage');
  const show = () => {
    stop();
    const p = pages[i];
    stage.innerHTML = p.locked ? lockedHtml(p) : pageHtml(p, fable, { last: i === pages.length - 1 });
    seen.add(i);
    host.querySelectorAll('[data-dot]').forEach(d => { const k = Number(d.dataset.dot); d.classList.toggle('on', k === i); d.classList.toggle('shut', !!pages[k].locked); });
    host.querySelector('.alb-count').textContent = `${i + 1} / ${pages.length}`;
    host.querySelector('.alb-prev').disabled = i === 0;
    host.querySelector('.alb-next').disabled = i === pages.length - 1;
    // round 2 (design r2 P1-3): on the last page « Relire » / « Ranger l'album » take the arrows' row (sideways phones)
    host.querySelector('.alb').classList.toggle('alb-at-end', i === pages.length - 1 && !p.locked);
    // round 2: an epilogue as last page (album 10): its Relire / Ranger take the arrows' row at every size
    host.querySelector('.alb').classList.toggle('alb-end-row', i === pages.length - 1 && !p.locked && !!p.epilogue);
    stage.querySelector('[data-told]')?.addEventListener('click', e => {
      const b = e.currentTarget; b.classList.add('playing');
      speak(p.told.map(t => [t.a, 500]).flat()).then(() => b.classList.remove('playing'));
    });
    if (p.kind === 'page' && !p.locked) reread(p);
    stage.querySelector('[data-again]')?.addEventListener('click', () => { i = 0; show(); });
    stage.querySelector('[data-shelve]')?.addEventListener('click', () => close());
    // UI F1: the told text is never cut without a sign: when it scrolls, a soft fade and an arrow say « there is more »
    const box = stage.querySelector('.alb-told');
    fitPage(stage);
    if (box) {
      const more = () => box.classList.toggle('more', box.scrollHeight - box.clientHeight - box.scrollTop > 6);
      box.addEventListener('scroll', more, { passive: true });
      box.querySelector('.alb-more')?.addEventListener('click', () => box.scrollBy({ top: box.clientHeight * .7, behavior: 'smooth' }));
      requestAnimationFrame(more); setTimeout(more, 400);
      host.__more = more;
    }
    if (i === pages.length - 1 && !p.locked && seen.size === pages.length) onEvent('read');
  };
  /* « Je relis » (teacher r1, content F1): 1 the voice reads the page's lines (each one lit), 2 line by line with a pause
     to say it again together, 3 she reads alone: the voice is quiet and the check speaker stays locked until she has
     tried (« J'ai essayé » wakes up after about a second a word). The page's reading note is heard before her first try. */
  function reread(p) {
    const lines = [...stage.querySelectorAll('.alb-read')], parts = [p.caption, ...(p.more || [])];
    const check = stage.querySelector('[data-caption]'), triedBtn = stage.querySelector('[data-tried]');
    const steps = [...stage.querySelectorAll('[data-rr]')];
    const words = parts.reduce((t, l) => t + l.t.split(/\s+/).length, 0);
    const light = k => lines.forEach((n, j) => n.classList.toggle('lit', j === k));
    const unlock = () => { check.setAttribute('aria-disabled', 'false'); check.classList.add('open'); check.setAttribute('aria-label', 'Écouter pour vérifier'); };
    if (tried.has(i)) { unlock(); steps.forEach(b => b.classList.add('done')); }
    check.addEventListener('click', () => {
      if (!tried.has(i)) { check.classList.remove('nudge'); void check.offsetWidth; check.classList.add('nudge'); return; }
      speak(parts.map(l => [l.a, 400]).flat());
    });
    let turn = 0;
    const page = i;
    const live = my => my === turn && page === i && stage.isConnected;
    const run = async kind => {
      const my = ++turn;
      stop();
      steps.forEach(b => b.classList.toggle('on', b.dataset.rr === kind));
      triedBtn.hidden = true; triedBtn.disabled = true; light(-1);
      const intro = [];
      if (p.hint && !hinted.has(page)) { hinted.add(page); intro.push(p.hint.a, 500); }
      if (kind === 'alone') {
        lines.forEach(n => n.classList.add('lit-all'));
        triedBtn.hidden = false;
        await speak([...intro, prompts.reread_alone]);
        if (!live(my)) return;
        setTimeout(() => { if (live(my)) { triedBtn.disabled = false; triedBtn.classList.add('p-ready'); } }, Math.min(12000, 2500 + words * 700));
        return;
      }
      lines.forEach(n => n.classList.remove('lit-all'));
      if (!await speak([...intro, kind === 'listen' ? prompts.reread_listen : prompts.reread_together, 400]) || !live(my)) return;
      for (const [k, l] of parts.entries()) {
        light(k);
        if (!await speak([l.a]) || !live(my)) return;
        await speak([kind === 'together' ? 600 + l.t.split(/\s+/).length * 550 : 350]);
        if (!live(my)) return;
      }
      light(-1);
      steps.find(b => b.dataset.rr === kind)?.classList.add('done');
    };
    steps.forEach(b => b.addEventListener('click', () => run(b.dataset.rr)));
    triedBtn.addEventListener('click', () => {
      tried.add(page); turn++;
      lines.forEach(n => n.classList.remove('lit-all'));
      triedBtn.hidden = true;
      steps.find(b => b.dataset.rr === 'alone')?.classList.add('done');
      unlock(); check.classList.add('nudge');
    });
  }
  const go = d => { i = Math.max(0, Math.min(pages.length - 1, i + d)); show(); };
  host.querySelector('.alb-prev').addEventListener('click', () => go(-1));
  host.querySelector('.alb-next').addEventListener('click', () => go(1));
  const resized = () => { fitPage(stage); host.__more?.(); };
  window.addEventListener('resize', resized);
  const keys = e => { if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'Escape') close(); };
  function close() { stop(); host.hidden = true; host.innerHTML = ''; host.__more = null; document.body.classList.remove('album-open'); window.removeEventListener('keydown', keys); window.removeEventListener('resize', resized); onClose(); }
  window.addEventListener('keydown', keys);
  document.body.classList.add('album-open');
  host.querySelector('.alb-close').addEventListener('click', close);
  host.querySelector('.alb-print-btn').addEventListener('click', () => {
    stop();
    document.body.classList.add('printing-album');
    window.print();
    setTimeout(() => document.body.classList.remove('printing-album'), 500);
  });
  onEvent('opened');
  show();
  return { go, close, get page() { return i; }, pages: pages.length, get kinds() { return pages.map(p => (p.locked ? 'locked' : p.kind)); } };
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
  const a = fable.album, chars = [a.intro, ...a.pages.flatMap(p => (p.short ? [p.short] : toldOf(fable, p))), a.moral, a.question, a.end].filter(Boolean).reduce((t, x) => t + x.t.length, 0);
  return Math.max(1, Math.round((chars / 13 + 1.2 * (a.pages.length + 3)) / 60));
}

/**
 * The bedtime story in `dialog` (a <dialog>): the told pages one after the other, the page's picture dimmed behind,
 * one big pause / play button and the moon to stop. onDone() when it was heard to the end.
 */
export function openBedtime(dialog, fable, { speak, stop, onDone = () => {} } = {}) {
  const pages = albumPages(fable).filter(p => p.kind !== 'question');
  const parts = [];   // [page index, clip list]
  const story = pages.filter(p => !p.epilogue), epilogue = pages.filter(p => p.epilogue);
  story.forEach(p => parts.push([pages.indexOf(p), p.told.map(t => [t.a, 1200]).flat()]));
  const a = fable.album;
  // owner (4 Dec, F1): La Fontaine's moral, then the question (fables.js bedtime keeps the same order); round 2: an
  // epilogue page (album 10) after the question, then the goodnight
  if (!epilogue.length) parts.push([pages.indexOf(story[story.length - 1]), [...(a.moral ? [a.moral.a, 1200] : []), a.question.a, 2400, a.end.a]]);
  else {
    parts.push([pages.indexOf(story[story.length - 1]), [...(a.moral ? [a.moral.a, 1200] : []), a.question.a, 2400]]);
    epilogue.forEach((p, k) => parts.push([pages.indexOf(p), [...p.told.map(t => [t.a, 1200]).flat(), ...(k === epilogue.length - 1 ? [a.end.a] : [])]]));
  }
  let at = 0, playing = false, alive = true;
  dialog.innerHTML = `<div class="bed"><div class="bed-art"></div><p class="bed-title">${esc(fable.title)}</p><p class="bed-where" aria-live="polite"></p>`
    + `<div class="bed-tools"><button type="button" class="bed-play" aria-label="Lecture">${icon('play')}</button>`
    + `<button type="button" class="bed-stop" aria-label="Arrêter l’histoire du soir">${icon('moon')}</button></div>`
    + `<p class="bed-note">L’écran peut rester posé : l’histoire se raconte toute seule (environ ${bedtimeMinutes(fable)} minutes).</p></div>`;
  const artBox = dialog.querySelector('.bed-art'), where = dialog.querySelector('.bed-where'), btn = dialog.querySelector('.bed-play');
  const paint = () => {
    const p = pages[parts[Math.min(at, parts.length - 1)][0]];
    artBox.innerHTML = art(p.art);
    where.textContent = p.kind === 'cover' ? 'Le début' : `Page ${p.n} sur ${pages.length - 1}`;   // n: the album's own page number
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
  // UI F1: the buttons fade after 5 s without a touch (the screen stays calm); a touch brings them back
  const bedBox = dialog.querySelector('.bed');
  let idle = 0;
  const wake = () => { bedBox.classList.remove('quiet'); clearTimeout(idle); idle = setTimeout(() => { if (alive) bedBox.classList.add('quiet'); }, 5000); };
  dialog.addEventListener('pointerdown', wake); dialog.addEventListener('keydown', wake);
  dialog.addEventListener('close', () => clearTimeout(idle), { once: true });
  wake();
  if (!dialog.open) { try { dialog.showModal(); } catch (e) { dialog.setAttribute('open', ''); } }
  paint();
  return { play: run, stop: end, get at() { return at; }, get playing() { return playing; }, parts: parts.length };
}
