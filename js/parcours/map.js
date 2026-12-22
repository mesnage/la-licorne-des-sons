/* The path of the 100 missions as the child sees it (UX r1 plan, items 3–4): « Les 7 mondes » (one card per world,
 * painted thumbnail, filled stones) and one world's winding path (one stone per mission, Paillette standing on
 * today's stone, the world's book at the end). Fables mode (owner, 3 Dec: the parents' switch « Histoires : Fables »,
 * the default): the same views show ten chapters of ten stones, one per fable (chapterModel: the cover's thumbnail,
 * the fable's title, its album stone after the tenth stone); the seven worlds stay the pedagogical milestones of the
 * parents' view (Son parcours) and the map of the « Paillette » mode. Ported from the first curriculum's map (js/prototype/curriculum-map.js:
 * chapterCard, chapterView, placeTraveler, the [22, 32, 24, 15] % stops and the « M … C … » road), on the
 * parcours' own content. DOM and one small SVG per row only: no scene, no canvas.
 * worldModel() is pure (tools/parcours/map.test.mjs); the two views only draw a model and report taps. */
import { icon, KIND_PICTURES } from './icons.js';
import { plushArt, raysArt } from './art.js';
import { revCount, isGreen, chestOf, chestDay, chestState, REVISIONS } from './revision.js';

const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Thumbnails cut once from the painted panoramas (assets/parcours/mondes, 360×260, about 15 KB each), with a pale
 * grey copy for the worlds still asleep (prepared in the file: no CSS filter). */
const THUMBS = { meadow: ['meadow.webp', 'meadow-gris.webp'], forest: ['forest.webp', 'forest-gris.webp'], jungle: ['jungle.webp', 'jungle-gris.webp'],
  beach: ['beach.webp', 'beach-gris.webp'], ice: ['ice.webp', 'ice-gris.webp'], peluches: ['peluches.webp', 'peluches-gris.webp'], fairy: ['fairy.webp', 'fairy-gris.webp'] };
/* (file names written out: tools/parcours/offline_files.mjs finds the pictures the page needs offline by name) */
export const thumb = (habitat, asleep = false) => `assets/parcours/mondes/${(THUMBS[habitat] || THUMBS.meadow)[asleep ? 1 : 0]}`;
/** The full painting of a world, behind the home, the map and the ending (the same file the mission shows first). */
export const PANORAMA = { meadow: 'meadow.webp', forest: 'forest.webp', jungle: 'jungle.webp', beach: 'beach.webp', ice: 'ice.webp', peluches: 'peluches.webp', fairy: 'fairy.webp' };
export const panorama = habitat => `assets/storybook/${PANORAMA[habitat] || 'meadow.webp'}`;

/** A chapter's thumbnail: its album cover once drawn (tools/parcours/fable_art --thumbs), else its habitat's; a chapter
 * still asleep shows its habitat's grey copy (prepared file, no CSS filter; the cover stays a surprise). */
export const chapterThumb = (ch, asleep = false) => (ch.thumb && !asleep ? ch.thumb[0] : thumb(ch.habitat, asleep));

/** The letter a NEW mission wakes up (« ch », « ou »), or null when the correspondence has no single spelling. */
export function letterOf(content, m) {
  if (!m || m.kind !== 'NEW' || !m.new) return null;
  const card = Object.values(content.graphemes || {}).find(c => c.skill === m.new);
  return card?.g || null;
}

/**
 * The seven worlds and their stones for one child. `next` is the mission she plays next (store.nextDay());
 * `open`: every stone and world playable (adults' test mode). Pure.
 * Stone status: 'done', 'current' (today's stone, where Paillette stands) or 'future'. A done stone is yellow until
 * its two revisions are done (`revs` 0-2), then `green`. The fifth stone of each five carries their chest (`chest`:
 * {g, greens, done, open}). World state: 'done' (every mission finished), 'current' (holds today's stone) or 'asleep'.
 */
export function worldModel(content, profile, { next = 1, open = false } = {}) {
  const finishedAll = content.missions.every(m => profile?.done?.[m.day]);
  return content.worlds.map(w => ({ ...group(content, profile, w.missions, { next, open, finishedAll }), n: w.n, title: w.title, name: w.name, habitat: w.habitat, landmark: w.landmark,
    kind: 'world', label: `Monde ${w.n}`, thumbs: [thumb(w.habitat), thumb(w.habitat, true)] }));
}

/** The stones of a list of missions, and what they add up to (shared by the worlds and the chapters). */
function group(content, profile, days, { next, open, finishedAll }) {
  const done = profile?.done || {};
  const stones = days.map(day => {
    const m = content.missions[day - 1];
    const status = done[day] ? 'done' : day === next && !finishedAll ? 'current' : 'future';
    const chest = day === chestDay(chestOf(day)) ? chestState(profile, chestOf(day)) : null;
    return { day, kind: m.kind, title: m.title, titleAudio: m.titleAudio, letter: letterOf(content, m), status, picture: KIND_PICTURES[m.kind] || 'star',
      revs: revCount(profile, day), green: isGreen(profile, day), chest };
  });
  const count = stones.filter(s => s.status === 'done').length;
  const lumis = stones.filter(s => s.kind === 'NEW');
  const state = count === stones.length ? 'done' : stones.some(s => s.status === 'current') ? 'current' : 'asleep';
  return { stones, done: count, total: stones.length, green: stones.filter(s => s.green).length,
    lumis: { on: lumis.filter(s => s.status === 'done').length, total: lumis.length }, state, open: open || state !== 'asleep' };
}

/**
 * Fables mode (owner, 3 Dec): ten chapters of ten stones, one per fable (content.chapters), in the same shape as the
 * worlds, so the same views draw them. Each chapter carries its fable (`id`, its title as `name`), its habitat (the
 * painting behind the map), its thumbnails (the album cover once drawn, else the habitat's) and its album stone after
 * the tenth stone: `album` {ready: the fable is written, open: its last mission is done (test mode: every written one)}.
 * The missions' book days (14, 28 … 100) keep their day and their BOOK stone inside the chapters. Pure.
 */
export function chapterModel(content, profile, { next = 1, open = false, chapters = content.chapters || [] } = {}) {
  const finishedAll = content.missions.every(m => profile?.done?.[m.day]);
  const written = new Set((content.fables || []).map(f => f.id));
  return chapters.map(c => {
    const days = Array.from({ length: c.days[1] - c.days[0] + 1 }, (_, i) => c.days[0] + i);
    const g = group(content, profile, days, { next, open, finishedAll });
    const ready = written.has(c.id) && c.album !== false;
    return { ...g, n: c.n, id: c.id, title: c.title, name: c.title, habitat: c.habitat, kind: 'fable', label: `Fable ${c.n}`,
      thumbs: [chapterThumb(c), chapterThumb(c, true)], written: written.has(c.id),
      album: { ready, open: ready && (open || !!profile?.done?.[c.unlock]), unlock: c.unlock } };
  });
}

/** The world shown first: the one that holds today's stone (or the last one once everything is finished). */
export const currentWorld = model => model.find(w => w.state === 'current') || [...model].reverse().find(w => w.state === 'done') || model[0];

/* ---------- the little things drawn in several places ---------- */
/** A row of small stones (filled = done), for the home tile and the world cards. */
export function miniStones(world) {
  return `<span class="pm-mini" aria-hidden="true">${world.stones.map(s => `<i class="${s.status}${s.green ? ' green' : ''}${s.kind === 'BOOK' ? ' book' : ''}"></i>`).join('')}</span>`;
}
/** The Lumis of a world: one small star per new sound, lit once woken up. */
export function lumiStars(world) {
  return `<span class="pm-lumis" aria-hidden="true">${Array.from({ length: world.lumis.total }, (_, i) => `<i class="${i < world.lumis.on ? 'on' : ''}">${icon('star')}</i>`).join('')}</span>`;
}
/** What a stone shows: its letter once a new sound is woken up, a picture for the other missions. */
export function stoneFace(stone, { big = false, open = false } = {}) {
  if (stone.kind === 'NEW' && (stone.status === 'done' || (open && stone.status === 'future')) && stone.letter) return `<b class="pm-letter${stone.letter.length > 2 ? ' long' : ''}">${esc(stone.letter)}</b>`;
  // today's new sound: a drawn spark on the gold-pink stone (the grey « ? » stays for the sounds to come)
  if (stone.kind === 'NEW') return stone.status === 'done' || stone.status === 'current' ? icon('sparkle', 'pm-pic' + (stone.status === 'current' ? ' pm-spark' : '')) : `<b class="pm-mystery">?</b>`;
  return icon(stone.picture, 'pm-pic' + (big ? ' big' : ''));
}

/** A done stone's revisions: two small dots (filled as each one is done) under a yellow stone; a green leaf with a
 * tick on a green one. Nothing on the other stones. */
export function revMarks(stone) {
  if (stone.status !== 'done') return '';
  if (stone.green) return `<i class="pm-leaf" aria-hidden="true">${icon('leaf')}</i>`;
  return `<span class="pm-revdots" aria-hidden="true">${Array.from({ length: REVISIONS }, (_, i) => `<i class="${i < stone.revs ? 'on' : ''}"></i>`).join('')}</span>`;
}
/** The chest marker of a fifth stone: open once received; closed with its five leaves (green = a green mission) until. */
export function chestMark(chest, { big = false } = {}) {
  if (!chest) return '';
  if (chest.open) return `<i class="pm-chest open" aria-hidden="true">${icon('chest-open')}</i>`;
  const leaves = chest.done ? `<span class="pm-chest-leaves">${Array.from({ length: 5 }, (_, i) => `<b class="${i < chest.greens ? 'on' : ''}"></b>`).join('')}</span>` : '';
  return `<i class="pm-chest${chest.done ? ' waiting' : ''}${big ? ' big' : ''}" aria-hidden="true">${icon('chest')}${leaves}</i>`;
}

/* ---------- « Les 7 mondes » ---------- */
export function renderWorlds(host, model, { onWorld }) {
  host.replaceChildren(...model.map(w => {
    const asleep = !w.open;
    const card = el('button', `pm-world ${w.state}${asleep ? ' locked' : ''}`);
    card.type = 'button'; card.disabled = asleep; card.dataset.world = w.n;
    card.setAttribute('aria-label', `${w.label || 'Monde ' + w.n} : ${w.name || w.title}${asleep ? ' (pas encore)' : ''}`);
    const badge = w.state === 'done' ? `<span class="pm-badge done">${icon('book')}</span>`
      : asleep ? `<span class="pm-badge lock">${icon('lock')}</span>` : '';
    const here = w.state === 'current' ? '<span class="pm-here" aria-hidden="true"></span>' : '';
    const pic = w.thumbs ? w.thumbs[asleep ? 1 : 0] : thumb(w.habitat, asleep);
    card.innerHTML = `<span class="pm-thumb"><img src="${pic}" alt="" loading="lazy" decoding="async">${badge}${here}</span>
      <span class="pm-world-copy"><span class="pm-label">${esc(w.label || 'Monde ' + w.n)}</span><strong>${esc(w.name || w.title)}</strong>${miniStones(w)}<small>${w.done} / ${w.total} missions</small></span>`;
    if (w.kind === 'fable') card.classList.add('pm-fable');
    card.addEventListener('click', () => onWorld(w.n));
    return card;
  }));
}

/* ---------- one world's path ---------- */
const STOPS = [22, 32, 24, 15];          // as the first curriculum: the stones swing left and right
const STOPS_PHONE = [26, 44, 34, 18];
const STATUS = { done: 'Terminée', current: 'Paillette est ici', future: 'À venir' };
/** The card's state line for the adult: a yellow stone says how many revisions are left. */
const stateOf = s => (s.status !== 'done' ? STATUS[s.status] : s.green ? 'Terminée · révisions faites' : `Terminée · révisions\u00a0${s.revs}\u00a0/\u00a0${REVISIONS}`);

/**
 * Draws the winding path of `world` into `host`. `opts`: {phone, open (test mode), tired, selected (day), hopFrom (day
 * she finished just before: Paillette walks from that stone)}. Handlers: onPlay(day) (today's stone or a replay),
 * onSelect(day) (a finished stone: its card and ▶ appear, its title is said), onRevise(day) (the card's « Révision »:
 * a yellow stone's next revision; any stone in test mode), onFuture(day), onTraveler(), onNextWorld(n), onAlbum(id)
 * (a chapter's album stone, once open).
 * `opts.greening` (day): that stone has just turned green (it grows green on screen). Returns {traveler, centre()}.
 */
export function renderPath(host, world, model, opts, handlers) {
  const stops = opts.phone ? STOPS_PHONE : STOPS;
  const stopAt = i => stops[i % stops.length];
  const list = el('ol', 'pm-stones');
  list.setAttribute('aria-label', `Les missions du monde ${world.n}`);
  // never asleep during the end-of-world celebration: she falls asleep only after it (UX r5 plan, item 2)
  const traveler = el('button', 'pm-traveler' + (opts.tired && !opts.ceremony ? ' p-asleep' : ''), '<span class="pm-zz" aria-hidden="true">z<b>z</b></span>');
  traveler.type = 'button'; traveler.setAttribute('aria-label', 'Paillette');
  traveler.addEventListener('click', () => handlers.onTraveler());
  const current = world.stones.find(s => s.status === 'current');
  const selected = opts.selected && world.stones.find(s => s.day === opts.selected && s.status === 'done') || null;
  const finished = world.state === 'done';
  let travelerRow = null;
  // a chapter (Fables mode) ends on its album stone, one row after its tenth stone (the world's book was its last stone)
  const rows = world.stones.length + (world.album ? 1 : 0);
  const end = opts.phone ? 34 : 24;   // the book (the album) sits in the middle of the stones' column
  world.stones.forEach((s, i) => {
    const last = i === rows - 1;
    const stop = last ? end : stopAt(i), nextStop = i >= rows - 2 ? end : stopAt(i + 1);
    const li = el('li', `pm-row ${s.status}${s.green ? ' green' : ''}${s.kind === 'BOOK' ? ' book' : ''}${selected === s ? ' selected' : ''}`);
    li.style.setProperty('--stop', stop + '%');
    li.dataset.day = s.day;
    if (!last) {
      const shape = `M ${stop} 0 C ${stop} 52 ${nextStop} 48 ${nextStop} 100`;
      li.insertAdjacentHTML('beforeend', `<div class="pm-road${s.status === 'done' ? ' walked' : ''}" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${shape}"/><path d="${shape}"/></svg></div>`);
    }
    // the chest of these five missions opens when all five are green (owner, 2 Dec): closed with its leaves until then
    const chest = chestMark(s.chest);
    const greening = opts.greening === s.day && s.green;
    const stone = el('button', `pm-stone k-${s.kind.toLowerCase()} ${s.status}${s.kind === 'NEW' ? ' new' : ''}${s.green ? ' green' : ''}${greening ? ' greening' : ''}`, stoneFace(s, { open: opts.open }) + `<small class="pm-num">${s.day}</small>` + revMarks(s) + chest);
    // the plush won in this chest sits beside its stone: « I won the bear here » (UX r5 plan, item 7)
    if (opts.plushAt?.has(s.day)) li.insertAdjacentHTML('beforeend', `<i class="pm-plush${opts.plushNewest === s.day ? ' new' : ''}" aria-hidden="true">${plushArt(opts.plushAt.get(s.day))}</i>`);
    if (last && opts.ceremony) li.insertAdjacentHTML('beforeend', `<i class="pm-rays" aria-hidden="true">${raysArt()}</i>`);
    stone.type = 'button'; stone.dataset.day = s.day;
    stone.setAttribute('aria-label', `Mission ${s.day} : ${s.title} · ${opts.open && s.status === 'future' ? 'À tester' : stateOf(s)}`);
    stone.addEventListener('click', () => {
      if (s.status === 'current' || opts.open) return handlers.onPlay(s.day);   // test mode (?tout): one tap plays any mission
      if (s.status === 'done') return handlers.onSelect(s.day);
      stone.classList.remove('pm-nope'); void stone.offsetWidth; stone.classList.add('pm-nope');
      handlers.onFuture(s.day);
    });
    // the card: the title for the adult, the state, and on today's (or the chosen) stone the big gold ▶
    const card = el('div', `pm-card ${s.status}${s.green ? ' green' : ''}`);
    const state = s.status === 'current' ? (opts.tired ? 'Paillette dort · à demain' : 'Paillette est ici') : opts.open && s.status === 'future' ? 'À tester' : stateOf(s);
    card.innerHTML = `<span class="pm-card-copy"><strong>${esc(s.title)}</strong><small>${state}</small></span>`;
    const chosen = s === selected || opts.open;   // test mode: every card is open (▶ and revision on each line)
    if (s === current || chosen) {
      const play = el('button', 'pm-play' + (s === current && opts.tired ? ' night' : '') + (s !== current ? ' again' : ''), s === current && opts.tired ? icon('moon') : icon('play'));
      play.type = 'button';
      if (s === current) play.id = 'btnContinue';
      play.setAttribute('aria-label', s === current ? (opts.tired ? 'À demain' : 'Jouer') : 'Rejouer');
      play.addEventListener('click', () => handlers.onPlay(s.day));
      // a yellow stone: « Révision » first (green, its two dots), then « Rejouer »; a green stone replays (test mode: both)
      if (chosen && handlers.onRevise && ((s.status === 'done' && !s.green) || opts.open)) {
        const rev = el('button', 'pm-rev' + (opts.revTired ? ' night' : ''), `${icon('leaf')}<span class="pm-rev-dots">${Array.from({ length: REVISIONS }, (_, i) => `<i class="${i < s.revs ? 'on' : ''}"></i>`).join('')}</span>`);
        rev.type = 'button'; rev.id = 'btnRevise';
        rev.setAttribute('aria-label', `Révision ${s.revs >= REVISIONS ? 1 : s.revs + 1}`);
        rev.addEventListener('click', () => handlers.onRevise(s.day));
        card.append(rev);
        card.classList.add('has-rev');
      }
      card.append(play);
      card.classList.add('open');
    }
    // B1 (alpha): the card answers a tap like its stone (it looked like a button and did nothing on tablets)
    card.addEventListener('click', e => {
      if (e.target.closest('button:not(:disabled)')) return;
      if ((s.status === 'done' || (opts.open && s.status === 'future')) && !chosen) return handlers.onSelect(s.day);
      handlers.onCard?.(s.day, s.status);
    });
    li.append(stone, card);
    if (s === current || (!current && finished && last)) travelerRow = li;
    list.append(li);
  });
  if (world.album) {
    // the album stone: the fable's book, closed (padlock) until its last mission is done, « bientôt » while unwritten
    const a = world.album, li = el('li', `pm-row pm-album book${a.open ? ' open' : ''}${finished ? ' done' : ' future'}`);
    li.style.setProperty('--stop', end + '%');
    li.dataset.album = world.id;
    const label = !a.ready ? 'L’album arrive bientôt' : a.open ? 'Ouvrir l’album' : `L’album s’ouvre après la mission ${a.unlock}`;
    const stone = el('button', `pm-stone k-album${a.open ? ' open' : ' locked'}`, `<img class="pm-album-cover" src="${esc(world.thumbs[a.open ? 0 : 1])}" alt="" loading="lazy" decoding="async">${icon(a.open ? 'book' : 'lock', 'pm-album-badge')}`);
    stone.type = 'button'; stone.dataset.album = world.id;
    stone.setAttribute('aria-label', `Album : ${world.name} · ${label}`);
    const card = el('div', `pm-card pm-album-card${a.open ? ' open' : ''}`, `<span class="pm-card-copy"><strong>${esc(world.name)}</strong><small>${label}</small></span>`);
    const tap = () => {
      if (a.open) return handlers.onAlbum?.(world.id);
      stone.classList.remove('pm-nope'); void stone.offsetWidth; stone.classList.add('pm-nope');
      handlers.onFuture?.(null);
    };
    if (a.open) {
      const go = el('button', 'pm-play again pm-album-go', icon('book')); go.type = 'button'; go.setAttribute('aria-label', 'Ouvrir l’album');
      go.addEventListener('click', e => { e.stopPropagation(); tap(); });
      card.append(go);
    }
    stone.addEventListener('click', tap);
    card.addEventListener('click', e => { if (!e.target.closest('button')) tap(); });
    if (opts.ceremony) li.insertAdjacentHTML('beforeend', `<i class="pm-rays" aria-hidden="true">${raysArt()}</i>`);
    li.append(stone, card);
    if (!current && finished) travelerRow = li;
    list.append(li);
  }
  if (world.kind === 'fable' && world.stones.length === 10 && finished) {
    const row = el('li', 'pm-row pm-unit-review');
    row.style.setProperty('--stop', '50%');
    const play = el('button', 'pm-nextworld', `<img alt="" src="${esc(world.thumbs[0])}"><span><small>Les 10 missions</small><strong>Grande révision</strong></span>${icon('play', 'pm-go')}`);
    play.type = 'button';
    play.addEventListener('click', () => handlers.onUnitReview?.(world.n));
    row.append(play);
    list.append(row);
  }
  // once the world's book is read: the next world waits at the end of the path
  const nextWorld = model[world.n];
  if (finished && nextWorld) {
    const li = el('li', 'pm-row pm-arrival');
    li.style.setProperty('--stop', '50%');
    // the next world's picture wakes up from grey to colour when the world has just been finished (the ceremony)
    const [awake, asleep] = nextWorld.thumbs || [thumb(nextWorld.habitat), thumb(nextWorld.habitat, true)];
    const go = el('button', 'pm-nextworld' + (opts.ceremony ? ' ceremony' : ''), `<span class="pm-next-pic"><img src="${asleep}" alt="" class="asleep"><img src="${awake}" alt="" class="awake"></span><span><small>${nextWorld.kind === 'fable' ? 'Fable suivante' : 'Monde suivant'}</small><strong>${esc(nextWorld.name || nextWorld.title)}</strong></span>${icon('next', 'pm-go')}`);
    go.type = 'button'; go.addEventListener('click', () => handlers.onNextWorld(nextWorld.n));
    li.append(go); list.append(li);
  }
  // B1 (alpha): all 100 missions done: the last world ends on a « bravo » card that leads to her books (no ▶ left)
  if (finished && !nextWorld && opts.complete) {
    const li = el('li', 'pm-row pm-arrival pm-complete');
    li.style.setProperty('--stop', '50%');
    const box = el('div', 'pm-finished', `${icon('star')}<span>Les 100 missions sont finies : bravo !</span>`);
    const books = el('button', 'p-next', `${icon('books')} Ma bibliothèque`); books.type = 'button';
    books.addEventListener('click', () => handlers.onBooks?.());
    box.append(books); li.append(box); list.append(li);
  }
  host.replaceChildren(list);
  if (travelerRow) {
    travelerRow.append(traveler);
    // the zZ floats on the side away from the stone before hers, never over its letter (UX r5 plan, item 2)
    const prev = travelerRow.previousElementSibling, stopOf = r => parseFloat(r?.style.getPropertyValue('--stop')) || 0;
    traveler.classList.toggle('zz-left', !!prev && stopOf(prev) > stopOf(travelerRow));
  }
  return {
    traveler,
    /** Brings today's stone into the middle of the screen (no animation: the map opens on it). */
    centre(target = null, { smooth = false, ifHidden = false } = {}) {
      const row = target || travelerRow || list.querySelector('.pm-row.current');
      if (!row) return;
      // the middle of what the sticky header leaves free (its compact height), a little low for Paillette's head
      const head = opts.headHeight || 72;
      const r = row.getBoundingClientRect();
      // already in view under the open header (the first stones of a world): nothing to move
      if (ifHidden && r.top - 96 > (document.querySelector('.pm-head')?.getBoundingClientRect().bottom || head) && r.bottom + 12 < window.innerHeight) return;
      const y = window.scrollY + r.top + r.height / 2 - (head + (window.innerHeight - head) * 0.56);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: Math.max(0, y), behavior: smooth && !reduce ? 'smooth' : 'auto' });
    },
    /** End of a world (UX r3 plan, item 15): the path scrolls to the book, Paillette hops, the next world wakes up. */
    ceremony() {
      // the chapter's album stone (Fables), else the world's book (its last stone)
      const arrival = list.querySelector('.pm-arrival'), book = list.querySelector('.pm-row.pm-album') || [...list.querySelectorAll('.pm-row.book')].pop();
      if (!arrival) return;
      this.centre(arrival);
      // ≈ 4 s, CSS (UX r5 plan, item 10): the book grows in its gold rays (0 s), the world's Lumis fly to the header
      // (0.4 s), Paillette hops twice (1.2 s), « Monde suivant » grows and its picture wakes from grey (1.8 s)
      book?.classList.add('celebrate');
      traveler.classList.remove('hello', 'cheer'); void traveler.offsetWidth; traveler.classList.add('cheer');
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const from = book?.querySelector('.pm-stone')?.getBoundingClientRect();
      if (!reduce && from) {
        [...document.querySelectorAll('.pm-head .pm-lumis i.on')].forEach((to, i) => {
          const t = to.getBoundingClientRect(), fly = el('i', 'pm-fly', icon('star'));
          fly.style.left = (from.left + from.width / 2 - 14) + 'px'; fly.style.top = (from.top + from.height / 2 - 14) + 'px';
          document.body.append(fly);
          const a = fly.animate([{ transform: 'translate(0,0) scale(1.3)', opacity: 0 }, { opacity: 1, offset: .15 },
            { transform: `translate(${t.left + t.width / 2 - from.left - from.width / 2}px,${t.top + t.height / 2 - from.top - from.height / 2}px) scale(.5)`, opacity: 1 }],
          { duration: 900, delay: 400 + i * 120, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'backwards' });
          const end = () => { fly.remove(); to.classList.remove('landed'); void to.offsetWidth; to.classList.add('landed'); };
          a.finished.then(end, end);
        });
      }
      setTimeout(() => { traveler.classList.remove('cheer'); book?.classList.remove('celebrate'); book?.querySelector('.pm-rays')?.remove(); }, reduce ? 0 : 4200);
      // she falls asleep only once the celebration is over (6 s), when today's time is used up
      if (opts.tired) setTimeout(() => { if (traveler.isConnected) traveler.classList.add('p-asleep'); }, reduce ? 0 : 6000);
    },
    /** Paillette walks from yesterday's stone to today's (transform only, ≤ 1.4 s; nothing in reduced motion). */
    hop(fromDay) {
      if (!travelerRow || !fromDay || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const rows = [...list.querySelectorAll('.pm-row[data-day], .pm-row.pm-album')];
      const from = rows.findIndex(r => Number(r.dataset.day) === fromDay), to = rows.indexOf(travelerRow);
      if (from < 0 || to <= from) return;
      const here = travelerRow.querySelector('.pm-stone').getBoundingClientRect();
      const frames = rows.slice(from, to + 1).map(r => {
        const p = r.querySelector('.pm-stone').getBoundingClientRect();
        return { transform: `translate(${p.left + p.width / 2 - here.left - here.width / 2}px,${p.top + p.height / 2 - here.top - here.height / 2}px)` };
      });
      traveler.classList.add('walking');
      const anim = traveler.animate(frames, { duration: Math.min(1400, 700 * (to - from)), easing: 'ease-in-out', delay: 350, fill: 'backwards' });
      const done = () => { traveler.classList.remove('walking'); traveler.classList.add('landed'); setTimeout(() => traveler.classList.remove('landed'), 700); };
      anim.finished.then(done, done);
    }
  };
}
