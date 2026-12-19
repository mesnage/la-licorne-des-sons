/* One renderer per exercise format. Renderers only display content and report answers; scoring, storage
 * and progression live in app.js / session.js. */
import { speak as voice, stop, sfx } from './voice.js';
import { adultGate } from './gate.js';
import { helpTiles, helpParts } from './blend-help.js';
import { clapArt } from './art.js';
import { keepPlaced } from './gl-page.js';
import { moralView } from './fables.js';
import { nbsp } from './album.js';
import { grandText, GRAND_TITLE, grandItems, grandList } from './grand.js';

/* What a step says when it opens and when 👂 is touched, kept for the automated crawl (voice matches screen). */
let heardKeys = null;
const speak = (parts, opts) => {
  const keys = [parts].flat(4).filter(k => typeof k === 'string');
  if (heardKeys) heardKeys.push(...keys);
  globalThis.__heard?.push(...keys);   // automated checks only: a test sets window.__heard = [] to log every line
  return voice(parts, opts);
};

const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8q3 4 0 8m3-11q5 7 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
/** A small door: the « choose » half of a spoken option, the same gesture as the crossroads doors. */
const DOOR = '<svg class="p-door-icon" viewBox="0 0 40 52" aria-hidden="true"><path d="M4 51V20a16 16 0 0 1 32 0v31z" fill="var(--tone)" stroke="var(--tone-d)" stroke-width="3"/><path d="M13 51V24a7 7 0 0 1 14 0v27" fill="none" stroke="var(--tone-d)" stroke-width="2" opacity=".5"/><circle cx="29" cy="34" r="2.8" fill="#f6d36b"/></svg>';
/** First child of every answer: holds the right / wrong icon, and keeps the door-sign fit decision on the count. */
const MARK = '<i class="p-mark" aria-hidden="true"></i>';
/** The child's « go on »: the round gold ▶ of the path and of the ending (UX r3 plan, item 10). */
const ARROW = '<svg class="p-arrow-ico" viewBox="0 0 64 64" aria-hidden="true"><path d="M22 12.5c0-3 3.2-4.9 5.8-3.4l26 16.6c2.4 1.5 2.4 5 0 6.6l-26 16.6C25.2 50.4 22 48.5 22 45.5Z" fill="currentColor"/></svg>';
/** After the last tile, time for her to say the word before she can hear it (ms). */
export const BLEND_PAUSE = 2000;
/** One « go on » per tap: a second tap within this time (a double tap) is ignored (B1, alpha testing). */
const GO_GAP = 600;
let lastGo = 0;

/** Word shown for decoding: plain dark letters, multi-letter graphemes kept together (no colour clue to the answer). */
function wordHTML(item, { tiles = false } = {}) {
  if (!tiles) return `<span class="p-word p-fit">${esc(item.t)}</span>`;
  return `<span class="p-word p-tiles p-fit">${item.tiles.map((t, i) => `<span class="p-tile${t.s ? '' : ' p-silent'}" data-i="${i}">${esc(t.g)}</span>`).join('')}</span>`;
}

/** Long words (crocodile, casserole) shrink to the width of their box instead of running off the screen. */
function fit(node) {
  node.style.fontSize = '';
  const box = node.parentElement;
  if (!box || !node.isConnected) return;
  const cs = getComputedStyle(box), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  let avail = box.clientWidth - pad;
  // B6 (parent test B, M73 « Eau eau »): a box that grows with its text (the model card) is bounded by its panel
  const panel = box.closest('.p-panel');
  if (panel) {
    const ps = getComputedStyle(panel);
    const room = panel.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight) - (box.offsetWidth - box.clientWidth) - pad - 8;
    if (room > 0) avail = Math.min(avail, room);
  }
  const need = Math.max(node.scrollWidth, node.getBoundingClientRect().width);   // an inline span has no scrollWidth
  if (avail > 0 && need > avail) node.style.fontSize = Math.floor(parseFloat(getComputedStyle(node).fontSize) * avail / need * 0.97) + 'px';
}

export function createRenderer(ctx) {
  const { stim, choices, actions, prompts } = ctx;
  let current = null, said = [];
  const refit = () => stim.querySelectorAll('.p-fit').forEach(fit);
  // rotation, panel width changes and the reading font arriving all re-measure the word
  let lastW = 0;
  if (window.ResizeObserver) new ResizeObserver(() => { const w = stim.clientWidth; if (w !== lastW) { lastW = w; requestAnimationFrame(refit); } }).observe(stim);
  document.fonts?.addEventListener?.('loadingdone', () => requestAnimationFrame(refit));

  function clear() { pageBox?.remove(); pageBox = null; band?.remove(); band = null; grandBox?.remove(); grandBox = null; stop(); stim.replaceChildren(); choices.replaceChildren(); actions.replaceChildren(); choices.className = 'p-choices'; ctx.doors([]); }

  /** The child's « go on » button: a big arrow (she cannot read « On continue »; the adult hears the label). */
  function continueButton(label = 'On continue', onClick = () => ctx.next()) {
    const b = el('button', 'p-next p-arrow', ARROW);
    // B1 (alpha): a double tap goes on once. The second tap of a double tap would land on the next step's ▶, which
    // stands at the same place and works at once (the sound's model was skipped): ignored within 600 ms of the last go.
    b.type = 'button'; b.setAttribute('aria-label', label);
    b.addEventListener('click', e => { const t = Date.now(); if (t - lastGo < GO_GAP) return; lastGo = t; onClick(e); });
    actions.append(b); return b;
  }
  /** A « listen to check » button (speaker only). */
  function checkButton(keys, label) {
    const b = el('button', 'p-listen p-check', SPEAKER); b.type = 'button'; b.setAttribute('aria-label', label);
    b.addEventListener('click', () => speak(keys)); return b;
  }
  /** Something to tap must never wait silently: the arrow lights up when it becomes available. */
  function enableLater(b, ms) { b.disabled = true; const t = setTimeout(() => { b.disabled = false; b.classList.add('p-ready'); }, ms); return t; }

  /** « La lettre cachée » (La roue des trésors, owner 6 Dec): the word's picture, the word written with an empty box
   * where a letter hides (« Je découvre »: the whole word above it as a model), three letters on the doors. The right
   * letter fills the box; the word is heard (its own recording) when the question opens and with 👂. */
  function cachee(step) {
    const box = el('div', 'p-read p-cachee' + (step.model ? ' with-model' : ''));
    if (step.pic) box.append(el('span', 'p-emoji p-cachee-pic', picOf(step.pic, step)));
    if (step.model) box.append(el('span', 'p-cachee-model', `<small>Le modèle</small>${esc(step.model)}`));
    const i = step.gap.indexOf('_');
    const word = el('span', 'p-word p-fit p-cachee-word', `${esc(step.gap.slice(0, i))}<span class="p-cachee-slot" aria-hidden="true"></span>${esc(step.gap.slice(i + 1))}`);
    word.setAttribute('aria-label', [...step.gap].map(c => (c === '_' ? 'lettre cachée' : c)).join(', '));
    box.append(word);
    stim.append(box);
    const fill = () => { const slot = word.querySelector('.p-cachee-slot'); if (slot) { slot.textContent = step.answer; slot.classList.add('found'); } };
    makeChoices(step, { big: true }).forEach(b => b.addEventListener('click', () => { if (b.dataset.id === step.answer) fill(); }));
    requestAnimationFrame(refit);
    speak([intro(step), step.intro ? 300 : 0, step.sound]);
    return { replay: () => speak([step.sound]), help: () => { speak([step.sound]); dim(step); }, reveal: fill };
  }

  /** Answer buttons that choose at once (letters, pictures, thumbs…). */
  /** UI F1: an answer's picture as the game draws it (Fables mode: the album's drawings in place of emoji, app.js). */
  const picOf = (p, step) => (p && ctx.pic ? ctx.pic(p, step) : p);
  function makeChoices(step, { listenFirst = false, big = false, lead = null, afterLead = null } = {}) {
    if (listenFirst) return voiceChoices(step, lead, afterLead);
    const buttons = step.options.map(o => {
      // syllable claps (F2): drawn pairs of hands on a cream stone, the number small for the adult (UX r5 plan, item 13)
      const claps = !o.pic && /^(\u{1F44F})+$/u.test(o.label || '') ? [...o.label].length : 0;
      const count = !claps && !o.pic && /^(.)\1*$/u.test(o.label || '') && [...(o.label || '')].length > 2;
      const b = el('button', 'p-choice' + (o.pic ? ' p-pic' : '') + (big ? ' p-big' : '') + (count ? ' p-count' : '') + (claps ? ' p-clapcard' : ''));
      b.type = 'button'; b.dataset.id = o.id;
      const face = o.pic ? `<span class="p-emoji">${picOf(o.pic, step)}</span>` : claps ? `<span class="p-claps" data-n="${claps}">${clapArt().repeat(claps)}</span>` : `<span class="p-label">${esc(o.label)}</span>`;
      b.innerHTML = MARK + face + (o.caption ? `<small class="p-cap">${esc(o.caption)}</small>` : '');
      if (o.caption) b.classList.add('p-captioned');
      b.setAttribute('aria-label', o.caption || o.label || 'image');
      b.addEventListener('click', () => { if (!b.disabled) ctx.answer(o.id, b); });
      choices.append(b);
      return b;
    });
    ctx.doors(buttons);
    return buttons;
  }

  /** Spoken options: on the doors the speaker only plays and the door only chooses. Listening again never answers;
   * a door she has not heard yet asks her to listen first. Each option keeps the colour of its door. In the panel
   * (no doors: sideways phones) each option is one card in a row of three: a tap plays it, a second tap on the card
   * just heard chooses it. */
  let explained = false;
  function voiceChoices(step, lead = null, afterLead = null) {
    const heard = new Set();
    let lit = null;
    const wraps = step.options.map((o, i) => {
      const w = el('div', `p-choice p-voice tone-${i % 4}` + (o.pic ? ' p-pic' : ''));
      w.dataset.id = o.id; w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Réponse ' + (i + 1));
      // each door keeps its own coloured dot (« le son rose »), on the sign and on the card
      const hear = el('button', 'p-hear', `<i class="p-dot" aria-hidden="true"></i>${SPEAKER}<i class="p-heard" aria-hidden="true"></i>`); hear.type = 'button';
      hear.setAttribute('aria-label', 'Écouter la réponse ' + (i + 1));
      const face = (o.pic ? `<span class="p-emoji">${picOf(o.pic, step)}</span>` : '') + (o.label ? `<span class="p-opt-label">${esc(o.label)}</span>` : '');
      const pick = el('button', 'p-pick', DOOR + `<span class="p-pick-ear" aria-hidden="true">${SPEAKER}</span>` + face); pick.type = 'button';
      pick.setAttribute('aria-label', 'Choisir la réponse ' + (i + 1) + (o.label ? ' : ' + o.label : ''));
      const play = () => {
        heard.add(o.id); w.classList.add('heard'); lit = o.id;
        wraps.forEach(x => { x.classList.toggle('playing', x === w); x.classList.toggle('lit', x === w); });
        speak([o.audio], { secret: true }).then(() => w.classList.remove('playing'));
      };
      hear.addEventListener('click', play);
      pick.addEventListener('click', () => {
        if (pick.disabled) return;
        if (!w.hasAttribute('data-road-door') && lit !== o.id) { play(); return; }   // a card: first tap hears it
        if (!heard.has(o.id)) {
          // nothing is recorded: the speaker of this door asks to be heard first
          hear.classList.remove('p-nudge'); void hear.offsetWidth; hear.classList.add('p-nudge');
          speak([prompts.listen_first]);
          return;
        }
        ctx.answer(o.id, w);
        if (w.classList.contains('no')) { pick.disabled = true; w.classList.add('out'); }
      });
      w.insertAdjacentHTML('afterbegin', MARK);
      w.append(hear, pick); choices.append(w);
      return w;
    });
    // B1 (alpha): « touche le haut-parleur, touche la porte » only when there are doors (cards: no speaker to touch);
    // the next spoken-options item on doors explains it then
    if (!ctx.doors(wraps) && lead) { lead = lead.filter(k => k !== prompts.ui_listen); if (!choices.querySelector('[data-road-door]')) explained = false; }
    // UX r3 plan, item 13: after the instruction the three answers are heard one after the other, each door lighting
    // up while its answer plays and keeping its « heard » mark; a tap (or any other speech) stops the sequence
    if (lead) {
      const mySeq = seq;
      (async () => {
        const told = await sayMarked(lead);
        afterLead?.();
        if (!told) return;
        for (const [i, w] of wraps.entries()) {
          // B1: the story passes a copy of its step (labels hidden): the same item is the same id
          // round 2: the fable's curtain (La Fontaine's words after the answer) ends the answers' sequence
          if (current?.id !== step.id || !w.isConnected || mySeq !== seq) return;
          const o = step.options[i];
          heard.add(o.id); lit = o.id; w.classList.add('heard');
          wraps.forEach(x => { x.classList.toggle('playing', x === w); x.classList.toggle('lit', x === w); });
          const done = await speak([i ? 350 : 250, o.audio], { secret: true });
          w.classList.remove('playing');
          if (!done) return;
        }
        if (current?.id === step.id) wraps.forEach(x => x.classList.remove('lit'));
        lit = null;
      })();
    }
    return wraps;
  }
  /** « Touche le haut-parleur… touche la porte »: only said while the answers are on the doors (B1). */
  const listenLine = () => (choices.querySelector('[data-road-door]') ? prompts.ui_listen : null);
  /** The first spoken-options question of a session says how it works (listen with the speaker, choose a door). */
  function voiceIntro(step) {
    const first = !explained; explained = true;
    return first ? [intro(step), 300, prompts.ui_listen] : [intro(step)];
  }

  /** Full instruction the first time a format appears in the session; afterwards the ear button repeats it. */
  const intro = step => (step.intro ? prompts[step.prompt] : null);

  /** UI F1: « une page du Grand Livre » over the world: the album's picture (painted background + drawing) in a cream
   * page with gold corners. It fades in (300 ms), leaves at a tap or when its words are said, and is removed with the
   * step (clear). Never blocks an answer: it sits above the scene but under the header and the doors' signs. */
  let pageBox = null, band = null, grandBox = null, seq = 0;   // seq: bumped to end a door-answers sequence (the curtain)
  function bookPage(art) {
    pageBox?.remove();
    const box = el('figure', 'p-gl-page', `<span class="p-gl-sheet"><img class="p-gl-bg" src="${esc(art.bg)}" alt="" style="object-position:${Number(art.x) || 50}% 55%" decoding="async">`
      + `<img class="p-gl-fg" src="${esc(art.fg)}" alt="" decoding="async"></span>`);
    box.setAttribute('aria-hidden', 'true');
    // a picture not on this device (offline, never kept): no empty frame
    box.querySelectorAll('img').forEach(img => img.addEventListener('error', () => box.remove(), { once: true }));
    (ctx.pageHost || document.body).append(box);
    pageBox = box;
    let unplace = null;
    const api = {
      show() {
        if (!box.isConnected) (ctx.pageHost || document.body).append(box);
        box.classList.remove('gone'); requestAnimationFrame(() => box.classList.add('on'));
        // round 2 (design r2 P1-1): never over a door (gl-page.js), re-checked while it is on
        unplace?.(); unplace = keepPlaced(box);
      },
      hide() { box.classList.remove('on'); box.classList.add('gone'); unplace?.(); unplace = null; }
    };
    // a tap hides the page; should a door be under that point anyway, the tap goes on to the door (alpha r2 bug 6)
    box.addEventListener('click', e => {
      api.hide();
      const under = document.elementFromPoint?.(e.clientX, e.clientY)?.closest?.('[data-road-door] .p-pick, [data-road-door]');
      (under?.matches?.('[data-road-door]') ? under.querySelector('.p-pick') : under)?.click();
    });
    api.show();
    return api;
  }
  /** Round 2 (design r2 P2-5): La Fontaine's words on screen while their clip plays: « La Fontaine dit : » and the
   * verses, in the album's serif, on a band that never takes a tap. */
  function moralBand(view) {
    band?.remove();
    const long = view.verses.join(' ').length > 110;
    // the band's head stays short (« La Fontaine dit : »); a long attribution (M100's) is for the album page
    const by = view.by.length > 44 ? 'La Fontaine dit :' : view.by;
    band = el('div', 'p-moral-band' + (long ? ' small' : ''), `<b>${esc(nbsp(by))}</b>${view.verses.map(v => `<span>${esc(nbsp(v))}</span>`).join('')}`);
    band.setAttribute('aria-hidden', 'true');
    (ctx.pageHost || document.body).append(band);
    const b = band;
    requestAnimationFrame(() => b.classList.add('on'));
    return () => { b.classList.remove('on'); setTimeout(() => b.remove(), 350); if (band === b) band = null; };
  }
  /** speak() with markers: a function in the list runs when the voice reaches it (the moral band inside a narration). */
  async function sayMarked(list) {
    let seg = [];
    for (const x of list) {
      if (typeof x === 'function') { if (seg.length && !await speak(seg)) return false; seg = []; x(); }
      else seg.push(x);
    }
    return speak(seg);
  }
  const R = {
    /** The story's hook opens the mission, then what today's games are for; the arrow is there at once. */
    HOOK(step) {
      const go = continueButton('On y va !');
      go.classList.add('p-ready');
      // UI F1: the first mission of a fable opens on its cover, a new page of the Grand Livre
      const page = ctx.bookPage?.('hook');
      if (page) { const book = bookPage(page); speak([step.hook.a, 400, step.frame]).then(() => book.hide()); return { replay: () => { book.show(); speak([step.hook.a, 400, step.frame]).then(() => book.hide()); } }; }
      speak([step.hook.a, 400, step.frame]);
      return { replay: () => speak([step.hook.a, 400, step.frame]) };
    },
    MODEL(step) {
      const card = step.card;
      // a stop (p, t…) is only heard inside its syllable (« pa »)
      const snd = card?.stop && card.syl ? card.syl : card?.s;
      let modelDone = false;
      let big = null;
      if (card) {
        // the capital is shown with the small letter (« A a »): names in the stories start with one (review p2)
        const cap = card.g.charAt(0).toUpperCase() + card.g.slice(1);
        big = el('button', 'p-grapheme', `<span class="p-fit">${esc(cap === card.g ? card.g : cap + ' ' + card.g)}</span>`); big.type = 'button';
        big.setAttribute('aria-label', 'Écouter le son');
        // tapping the letter repeats its sound, but never cuts the teacher's explanation
        big.addEventListener('click', () => { if (!modelDone) return; big.classList.add('pulse'); speak([snd]).then(() => big.classList.remove('pulse')); });
        stim.append(big);
      } else if (step.model?.show) {
        // review E1 (B13): the word whose accent or apostrophe is explained, in the reading font
        stim.append(el('div', 'p-read', `<span class="p-word p-fit">${esc(step.model.show)}</span>`));
      } else if (step.model?.pics?.length) {
        // review p5: a spoken example (the rhyme game's) shows the pictures of its words
        stim.append(el('div', 'p-oral', step.model.pics.map(p => `<span class="p-emoji huge" aria-hidden="true">${p}</span>`).join('')));
      }
      // a short line from the story leads to the letter (review p2): the letter appears when the line is said
      const bridge = step.model?.bridge?.a;
      if (big && bridge) big.classList.add('p-later');
      // an explanation without a letter card is heard again with the 👂 of the header (one listen control)
      // the model is heard, not read: no adult caption and no sound notation in the child's view (UX W6)
      // the arrow is there at once: she may go on whenever she wants (the 👂 repeats the explanation)
      const go = continueButton('J’ai compris');
      // m1 (parent test A): while the bridge line is said the card waits, and so does ▶ (tapped at once it skipped the
      // letter before it was ever seen); both appear together
      if (big && bridge) go.classList.add('p-later');
      const show = () => { big?.classList.remove('p-later'); go.classList.remove('p-later'); refit(); };
      (bridge ? speak([bridge]).then(show) : Promise.resolve(show()))
        .then(() => (stim.isConnected && current === step ? speak([step.model?.a, 400]) : null))
        // UX r3 plan, item 10: the letter lights up while its sound is said (twice), then rests
        .then(said => { if (!said || current !== step) return null; big?.classList.add('p-saying'); return speak([snd, 600, snd]); })
        .then(() => { big?.classList.remove('p-saying'); modelDone = true; go.classList.add('p-ready'); });
      return { replay: () => speak([...(bridge ? [bridge, 300] : []), step.model?.a]) };
    },
    F1(step) {
      if (step.q === 'cachee') return cachee(step);
      // et / est (review p4): the phrase is shown with its gap, in the reading font, above the little words
      if (step.gap) stim.append(el('div', 'p-read p-sentence p-gap', `<span class="p-word">${esc(step.gap)}</span>`));
      makeChoices(step, { big: true });
      speak([intro(step), step.intro ? 300 : 0, step.sound]);
      return { replay: () => speak([prompts[step.prompt], 300, step.sound]), help: () => { speak([step.sound]); dim(step); } };
    },
    F2(step) {
      const it = step.item || {};
      // the picture is a button too: touching it says the word again
      // a rhyme shows both words: the word heard first, then the one to compare (not a memory game)
      const ref = step.prompt === 'f2_rime' && step.ref?.pic ? `<span class="p-emoji huge" aria-hidden="true">${step.ref.pic}</span>` : '';
      const pic = it.pic ? `${ref}<button type="button" class="p-emoji huge p-picbtn" aria-label="Écouter le mot">${it.pic}</button>` : '';
      // the sound asked about is shown on a card (« a », « ch »): the question is about THIS sound
      const card = step.target ? `<span class="p-soundcard" aria-label="le son ${esc(step.target)}">${esc(step.target)}</span>` : '';
      if (pic || card) stim.append(el('div', 'p-oral', `${pic}${card}`));
      // the word first, then one natural question; thumbs are explained the first time in missions 1–2 only
      const yn = step.options?.[0]?.id === 'oui';
      const help = step.intro && yn && step.ynHelp ? [400, prompts.yn_help] : [];
      const seq = () => {
        if (step.ask) return [it.a, 500, step.ask, ...help];   // « commence par pa, comme papa ? » in one sentence
        if (step.prompt === 'f2_debut' || step.prompt === 'f2_fin' || step.prompt === 'f2_comme') return [it.a, 500, prompts[step.prompt], 150, step.sound, ...help];
        if (step.prompt === 'f2_rime') return [step.ref.a, 400, it.a, 500, prompts.f2_rime, ...help];
        if (step.prompt === 'f2_paire') return [prompts.f2_paire, 400, step.pair[0], 600, step.pair[1]];
        if (step.prompt?.startsWith('f2_fusion')) return [prompts[step.prompt], 400, ...step.parts.flatMap(p => [p, 350])];
        return [prompts[step.prompt], 300, it.a];
      };
      stim.querySelector('.p-picbtn')?.addEventListener('click', () => speak([it.a]));
      makeChoices(step, { big: true });
      speak(seq());
      return { replay: () => speak(seq()) };
    },
    F3(step) {
      stim.append(el('div', 'p-read', wordHTML(step.word, { tiles: true })));
      const tiles = [...stim.querySelectorAll('.p-tile')];
      let next = 0, playing = false;
      const go = continueButton(); go.disabled = true;
      // the tile to touch next is circled; the class is ours (« hint » is a global 12 px class in style.css)
      const cue = () => tiles.forEach((t, i) => t.classList.toggle('p-cue', i === next));
      tiles.forEach((t, i) => {
        t.tabIndex = 0; t.setAttribute('role', 'button');
        t.addEventListener('click', async () => {
          if (playing || !t.isConnected) return;
          if (i !== next) { tiles[next]?.classList.remove('p-nudge'); void t.offsetWidth; tiles[next]?.classList.add('p-nudge'); return; }
          playing = true;
          t.classList.add('lit');
          const sound = step.word.tiles[i].s;
          const played = sound ? await speak([sound]) : true;
          playing = false;
          if (!t.isConnected) return;
          if (!played) { t.classList.remove('lit'); return; }
          next++; cue();
          if (next === tiles.length) {
            // real blending: she says the word herself first; the voice says it only when she taps to check
            stim.querySelector('.p-word').classList.add('joined');
            setTimeout(() => { if (check.isConnected) { check.disabled = false; check.classList.add('p-ready'); } }, BLEND_PAUSE);
          }
        });
      });
      const check = checkButton([step.word.a], 'Écouter le mot pour vérifier');
      check.disabled = true;
      check.addEventListener('click', () => { if (check.disabled) return; sfx.sparkle(); go.disabled = false; go.classList.add('p-ready'); });
      actions.prepend(check);
      cue();
      speak([intro(step)]);
      return { replay: () => speak([prompts[step.prompt] || prompts.f3]) };   // review p9: the step's own wording (« morceau »)
    },
    F4(step) {
      stim.append(el('div', 'p-read', wordHTML(step.word)));
      makeChoices(step);
      speak([intro(step)]);
      return { replay: () => speak([prompts.f4]), help: () => blendHelp(step.word) };
    },
    F5(step) {
      stim.append(el('div', 'p-read', wordHTML(step.word)));
      makeChoices(step, { listenFirst: true, lead: voiceIntro(step) });
      return { replay: () => speak([prompts[step.prompt], 300, listenLine()]), help: () => blendHelp(step.word) };
    },
    F7(step) { const r = R.F5(step); stim.querySelector('.p-read')?.classList.add('p-invented'); return r; },
    F8(step) {
      stim.append(el('div', 'p-read p-sentence', `<span class="p-word">${esc(nbsp(step.sentence.t))}</span>`));
      makeChoices(step, { listenFirst: true, lead: voiceIntro(step) });
      return { replay: () => speak([prompts.f8, 300, listenLine()]) };
    },
    F8P(step) {
      stim.append(el('div', 'p-read p-sentence', `<span class="p-word">${esc(nbsp(step.sentence.t))}</span>`));
      makeChoices(step);
      speak([intro(step)]);
      return { replay: () => speak([prompts.f8p]) };
    },
    F9(step) {
      stim.append(el('div', 'p-read', wordHTML(step.word)));
      makeChoices(step, { big: true });
      speak([intro(step)]);
      return { replay: () => speak([prompts.f9]) };
    },
    F6(step) {
      const n = step.answer.length;
      const slots = el('div', 'p-slots'); slots.style.setProperty('--n', n);
      step.answer.forEach(() => slots.append(el('span', 'p-slot')));
      // review E1 (B12): a sentence put in order — word stones: the boxes and stones take the width of their word
      // (inline sizes, so the dictation's stylesheet is unchanged); the lines may wrap on a phone
      const wordy = !!step.order;
      if (wordy) {
        slots.classList.add('p-order'); slots.style.flexWrap = 'wrap'; slots.style.rowGap = '6px';
        [...slots.children].forEach(x => Object.assign(x.style, { width: 'auto', minWidth: '2.4em', padding: '0 .3em', fontSize: 'clamp(18px, 5.2vw, 30px)' }));
      }
      // A2 (parent test A): a sentence's word stones always wrap (css: .p-pool-words), never one row wider than the panel
      const pool = el('div', wordy ? 'p-pool p-pool-words' : 'p-pool');
      const placed = [];
      let wipe = 0;
      // the « take back » arrow sits next to the word being built (like a backspace), not below the stones
      const undo = el('button', 'p-undo', '<b aria-hidden="true">↶</b>'); undo.type = 'button'; undo.setAttribute('aria-label', 'Enlever');
      // UX r3 plan, item 12: what to write comes first (the word to hear, its picture if it has one); the take-back
      // arrow sits right of the boxes, like a backspace
      const top = el('div', 'p-build-top');
      const hearWord = el('button', 'p-listen p-build-hear', SPEAKER + (step.word?.pic ? `<span class="p-emoji">${step.word.pic}</span>` : '')); hearWord.type = 'button';
      hearWord.setAttribute('aria-label', 'Écouter le mot');
      hearWord.addEventListener('click', () => speak([step.word.a]));
      top.append(hearWord);
      const row = el('div', 'p-build-row'); row.append(slots, undo);
      stim.append(top, row);
      choices.append(pool);
      const show = list => [...slots.children].forEach((s, i) => { s.textContent = list[i] || ''; s.classList.toggle('filled', !!list[i]); s.classList.toggle('p-multi', !wordy && (list[i] || '').length > 1); });
      const refresh = () => {
        show(placed.map(p => p.g));
        pool.querySelectorAll('button').forEach(b => { b.disabled = placed.some(p => p.id === Number(b.dataset.id)); });
        undo.disabled = !placed.length;
      };
      step.tiles.forEach(t => {
        const b = el('button', 'p-stone', esc(t.g)); b.type = 'button'; b.dataset.id = t.id;
        if (wordy) b.classList.add('p-word-stone');
        b.addEventListener('click', () => {
          if (placed.length >= step.answer.length || slots.classList.contains('shown')) return;
          placed.push(t); refresh(); if (t.s) speak([t.s]);
          if (placed.length === step.answer.length) {
            const ok = ctx.answer(placed.map(p => p.g), null);
            if (slots.classList.contains('shown')) return;  // second miss: the right spelling is already shown
            // each stone says whether it is in the right place (green ✓ / grey ✕), then the wrong build is taken back
            [...slots.children].forEach((s, i) => { s.classList.toggle('ok', placed[i]?.g === step.answer[i]); s.classList.toggle('no', placed[i]?.g !== step.answer[i]); });
            if (ok) slots.classList.add('done');
            else wipe = setTimeout(() => { if (slots.classList.contains('shown')) return; [...slots.children].forEach(s => s.classList.remove('ok', 'no')); placed.length = 0; refresh(); }, 900);
          }
        });
        pool.append(b);
      });
      undo.addEventListener('click', () => { placed.pop(); refresh(); });
      refresh();
      speak([intro(step), step.intro ? 300 : 0, step.word.a]);
      return {
        replay: () => speak([step.word.a]),   // the 👂 says the word again (the only listen control)
        help: () => { if (!placed.length) { const t = step.tiles.find(x => x.g === step.answer[0]); pool.querySelector(`[data-id="${t.id}"]`)?.click(); } },
        // second miss: the right spelling appears in the slots while the voice says the word
        reveal: () => { clearTimeout(wipe); slots.classList.add('shown'); [...slots.children].forEach(s => s.classList.remove('ok', 'no')); show(step.answer); undo.disabled = true; pool.querySelectorAll('button').forEach(b => { b.disabled = true; }); }
      };
    },
    STORY(step) {
      // UI F1: a fable's episode shows its album page (« page du Grand Livre ») while the story is told; it goes away
      // when the question starts (or at a tap) and comes back with the 👂 that tells the story again
      const page = ctx.bookPage?.('story');
      stim.append(el('div', 'p-story', `<img src="assets/storybook/paillette-et-caneton.svg" alt="">`));
      const book = page ? bookPage(page) : null;
      // round 2: La Fontaine's words on the fable's last day (C-NOTES: `moral` {a, by, verses, at}). `at: 'narr'`
      // (M100): inside the narration, the band shown while its clip plays; otherwise after the question is answered
      // (handlers.curtain, app.js), never in the narration (an older content that still has it there: taken out)
      const raw = step.moral || ctx.moral?.(step) || null, mv = raw?.a ? moralView(raw) : null;
      const inNarr = !!mv && raw.at === 'narr';
      const narrKeys = [step.narr.a].flat().filter(k => !(mv && !inNarr && k === mv.a));
      let hideBand = null;
      const narr = inNarr ? narrKeys.flatMap(k => (k === mv.a ? [() => { hideBand = moralBand(mv); }, k, () => { hideBand?.(); hideBand = null; }] : [k])) : narrKeys;
      // spoken options, as in every « listen to three » item: heard on the door's sign, chosen with the door (she
      // cannot read them, so the written answer stays off the child's screen)
      const first = !explained; explained = true;
      // the page leaves once the story and its question are said, when the doors' answers are heard one by one
      makeChoices({ ...step, options: step.options.map(o => ({ ...o, label: '' })) }, { listenFirst: true, lead: [prompts.story, 300, ...narr, 600, step.q.a, ...(first ? [300, prompts.ui_listen] : [])], afterLead: () => { book?.hide(); hideBand?.(); hideBand = null; } });
      return {
        replay: () => { book?.show(); const said = sayMarked([...narr, 500, step.q.a]); said.then(() => { book?.hide(); hideBand?.(); hideBand = null; }); return said; },   // the 👂 tells the story again
        // after the answer: the fable's curtain, La Fontaine's words with the page and the band (fables 1-9)
        curtain: mv && !inNarr ? async () => {
          seq++; choices.querySelectorAll('.lit, .playing').forEach(x => x.classList.remove('lit', 'playing'));
          book?.show();
          const off = moralBand(mv);
          const said = await speak([300, mv.a]);
          off(); book?.hide();
          return said;
        } : null
      };
    },
    VOCAB(step) {
      stim.append(el('div', 'p-vocab', `<span class="p-emoji huge">${step.vocab.pic || '⭐'}</span><span class="p-vocab-text"><b class="p-vocab-word">${esc(step.vocab.w)}</b><small>${esc(step.vocab.def || '')}</small></span>`));
      const go = continueButton();
      speak([step.vocab.a]).then(() => go.classList.add('p-ready'));
      return { replay: () => speak([step.vocab.a]) };
    },
    /** A riddle on yesterday's word (review p2): the definition is said, the pictures are silent; the word is said
     * once she has answered (app.js). */
    VOCABR(step) {
      const seq = () => [step.vocab.ra];
      makeChoices(step, { big: true });
      speak(seq());
      return { replay: () => speak(seq()) };
    },
    /** A sentence to read alone (no options): read, listen to check, then the arrow. */
    READ(step) {
      stim.append(el('div', 'p-read p-sentence', `<span class="p-word">${esc(nbsp(step.sentence.t))}</span>`));
      const check = checkButton([step.sentence.a], 'Écouter la phrase pour vérifier');
      actions.append(check);
      const go = continueButton('J’ai lu');
      enableLater(check, 3000); enableLater(go, 3000);
      speak([prompts.ui_read]);
      return { replay: () => speak([prompts.ui_read]) };
    },
    /** Review E1 (B10): « Je relis ». The whole short text is on the screen; three readings, never timed: the voice
     * reads it (each line lit while it is said), then line by line with a pause to say it again together, then she
     * reads it alone (no voice: « J'ai essayé »). A book's previous book is only reread alone. */
    REREAD(step) {
      const box = el('div', 'p-book p-reread');
      box.innerHTML = step.pages.map((p, i) => `<p class="p-book-page p-reread-line" data-i="${i}">${esc(nbsp(p.t))}</p>`).join('');
      stim.append(box);
      const lines = [...box.querySelectorAll('.p-reread-line')];
      const size = step.pages.length > 5 ? 'clamp(17px, 4.4vw, 26px)' : step.pages.length > 2 ? 'clamp(19px, 5vw, 30px)' : 'clamp(22px, 6vw, 34px)';
      lines.forEach(n => Object.assign(n.style, { fontSize: size, margin: '.12em 0', padding: '.05em .35em', borderRadius: '.4em', transition: 'background .2s' }));
      const light = i => lines.forEach((n, k) => { n.style.background = k === i ? 'rgba(255, 214, 102, .6)' : ''; });
      const say = { listen: prompts.reread_listen, together: prompts.reread_together, alone: step.book ? prompts.reread_book : prompts.reread_alone };
      const words = p => p.t.split(/\s+/).length;
      let phase = 0, turn = 0;
      const play = async () => {
        const my = ++turn, kind = step.phases[phase], last = phase === step.phases.length - 1;
        actions.replaceChildren(); light(-1);
        const go = continueButton(kind === 'alone' ? 'J’ai essayé' : last ? 'On continue' : 'On relit', () => { phase++; if (phase < step.phases.length) play(); else ctx.next(); });
        go.disabled = true;
        const live = () => my === turn && current === step && stim.isConnected;
        if (kind === 'alone') {
          // her own reading: the voice is quiet; the arrow wakes up after about a second a word
          enableLater(go, Math.min(12000, 2500 + step.pages.reduce((t, p) => t + words(p), 0) * 700));
          speak([say.alone]);
          return;
        }
        if (!await speak([say[kind], 400]) || !live()) return;
        for (const [i, p] of step.pages.entries()) {
          light(i);
          if (!await speak([p.a]) || !live()) return;
          // together: a pause to say the line again with the voice still in her ears
          if (kind === 'together') { await speak([600 + words(p) * 550]); if (!live()) return; }
          else await speak([350]);
        }
        light(-1); go.disabled = false; go.classList.add('p-ready');
      };
      play();
      return { replay: () => play() };
    },
    BOOK(step) {
      let page = 0;
      const box = el('div', 'p-book');
      stim.append(box);
      const show = () => {
        const p = step.pages[page];
        const dots = step.pages.map((_, i) => `<i class="${i === page ? 'on' : ''}"></i>`).join('');
        box.innerHTML = `<p class="p-book-page">${esc(nbsp(p.t))}</p><p class="p-book-count" aria-label="Page ${page + 1} sur ${step.pages.length}">${dots}</p>`;
        actions.replaceChildren();
        const check = checkButton([p.a], 'Écouter la page pour vérifier');
        actions.append(check);
        const go = continueButton(page + 1 < step.pages.length ? 'Page suivante' : 'Fin du livre', () => { page++; if (page < step.pages.length) show(); else ctx.next(); });
        enableLater(check, 3000); enableLater(go, 3000);
      };
      show();
      speak([prompts.ui_read]);
      return { replay: () => speak([prompts.ui_read]) };
    },
    /** « Avec un grand » (owner, 6 Dec): the last step of every mission. The child hears « va chercher un grand »; a calm
     * card for the grown-up holds the five words to copy (large), a ✓ / « à revoir » per word, « C'est fait ! », a print
     * card and a discreet « Plus tard » (the card waits in the parents' area: the path never waits for an adult). The
     * words are never said to her: she reads them. */
    GRAND(step) {
      const g = ctx.grand, card = step.grand, items = grandItems(card, g?.saved?.(step.day));
      const box = el('section', 'p-grand' + (card.items.length > 3 ? '' : ' few'));
      box.setAttribute('role', 'region'); box.setAttribute('aria-label', GRAND_TITLE);
      box.innerHTML = `<div class="p-grand-head"><span class="p-grand-art" aria-hidden="true">🦄<b>📝</b></span><div><h2>${GRAND_TITLE}</h2><p>${esc(grandText(card))}</p></div></div>`;
      const sheet = el('div', 'p-grand-sheet');
      sheet.append(grandList(items, { listen: t => g?.listen?.(step.day, t) || null, size: card.kind === 'phrases' ? 'long' : '' }));
      box.append(sheet);
      const acts = el('div', 'p-grand-actions');
      const done = el('button', 'p-next p-grand-done', '✓ C’est fait !'); done.type = 'button';
      const print = el('button', 'p-next secondary p-grand-print-btn', 'Imprimer la carte'); print.type = 'button';
      const later = el('button', 'p-grand-later', 'Plus tard'); later.type = 'button';
      later.setAttribute('aria-label', 'Plus tard : la carte attend dans l’espace des parents');
      let gone = false;
      const leave = async how => {
        if (gone) return; gone = true;
        [done, later, print].forEach(b => { b.disabled = true; });
        g?.save?.(step.day, card, items, how === 'done');
        if (how === 'done') await speak([prompts.grand_done]);
        if (current === step) ctx.next();
      };
      done.addEventListener('click', () => leave('done'));
      later.addEventListener('click', () => leave('later'));
      print.addEventListener('click', () => g?.print?.(step.day, card));
      acts.append(done, print, later);
      box.append(acts);
      (ctx.pageHost || document.body).append(box);
      grandBox = box;
      const call = () => speak([prompts.grand_call]);
      call();
      return { replay: call };
    },
    /** Mission 99's adult check: the child is asked to fetch a grown-up; the list only opens behind an adult gate. */
    HELDOUT(step) {
      let open = false;
      const call = () => speak([prompts.ui_grown_call]);
      handOver(() => {
        open = true;
        stim.replaceChildren(); actions.replaceChildren();
        stim.append(el('div', 'p-adult', `<h3>Pour l’adulte : le grand défi</h3><p>Votre enfant lit ces mots à voix haute. Touchez ✓ quand un mot est bien lu, sans l’aider. Ces mots n’apparaissent jamais dans le jeu.</p>`));
        const list = el('div', 'p-heldout');
        const items = [...ctx.heldout.real, ...ctx.heldout.invented].map(t => ({ t, ok: false }));
        items.forEach(it => {
          const b = el('button', 'p-held', `<span>${esc(it.t)}</span><b>✓</b>`); b.type = 'button';
          b.addEventListener('click', () => { it.ok = !it.ok; b.classList.toggle('on', it.ok); });
          list.append(b);
        });
        stim.append(list, el('p', 'p-held-text', esc(ctx.heldout.text.join(' '))));
        const save = el('button', 'p-next p-adult-save', 'Enregistrer'); save.type = 'button';
        save.addEventListener('click', () => { ctx.adult(items); ctx.next(); });
        actions.append(save);
        stim.closest('.p-panel')?.scrollTo?.(0, 0);
        speak([prompts.grown]);
      });
      call();
      return { replay: () => (open ? speak([prompts.grown]) : call()) };
    }
  };

  /** Voiced hand-over to an adult, then the adults' gate (js/parcours/gate.js, the same as the parents' area). */
  function handOver(onAdult) {
    stim.append(el('div', 'p-handover', `<span class="p-handover-art" aria-hidden="true">🦄<b>🧑‍🧒</b></span>`));
    const door = () => {
      const b = el('button', 'p-grownup', '<span aria-hidden="true">🔒</span> Je suis l’adulte'); b.type = 'button';
      b.addEventListener('click', () => { actions.replaceChildren(); adultGate(stim, onAdult, { cancel: door, inline: true }); });
      actions.replaceChildren(b);
    };
    door();
  }

  function dim(step) {
    const wrong = [...choices.querySelectorAll('.p-choice')].filter(b => b.dataset.id !== step.answer && !b.disabled);
    if (wrong[0]) { wrong[0].disabled = true; wrong[0].classList.add('dimmed'); }
  }
  function blendHelp(word) {
    const read = stim.querySelector('.p-read');
    const tiles = helpTiles(word);
    read.innerHTML = wordHTML({ ...word, tiles }, { tiles: true });
    fit(read.firstElementChild);
    speak(helpParts(tiles));
  }

  return {
    render(step) { clear(); current = step; heardKeys = []; let r; try { r = (R[step.fmt] || R.READ)(step) || {}; } finally { said = heardKeys; heardKeys = null; } refit(); requestAnimationFrame(refit); return r; },
    clear,
    /** Clip keys said when the current step opened; capture(fn) returns the keys fn says (👂). */
    get said() { return said; },
    capture(fn) { heardKeys = []; try { fn(); return heardKeys; } finally { heardKeys = null; } },
    /** A new session explains the speakers and doors again the first time. */
    reset() { explained = false; },
    get current() { return current; }
  };
}
