/* One renderer per exercise format. Renderers only display content and report answers; scoring, storage
 * and progression live in app.js / session.js. */
import { speak as voice, stop, sfx } from './voice.js';
import { adultGate } from './gate.js';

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
const ARROW = '<b aria-hidden="true">➜</b>';
/** After the last tile, time for her to say the word before she can hear it (ms). */
export const BLEND_PAUSE = 2000;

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
  const cs = getComputedStyle(box);
  const avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const need = node.scrollWidth;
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

  function clear() { stop(); stim.replaceChildren(); choices.replaceChildren(); actions.replaceChildren(); choices.className = 'p-choices'; ctx.doors([]); }

  /** The child's « go on » button: a big arrow (she cannot read « On continue »; the adult hears the label). */
  function continueButton(label = 'On continue', onClick = () => ctx.next()) {
    const b = el('button', 'p-next p-arrow', ARROW);
    b.type = 'button'; b.setAttribute('aria-label', label); b.addEventListener('click', onClick); actions.append(b); return b;
  }
  /** A « listen to check » button (speaker only). */
  function checkButton(keys, label) {
    const b = el('button', 'p-listen p-check', SPEAKER); b.type = 'button'; b.setAttribute('aria-label', label);
    b.addEventListener('click', () => speak(keys)); return b;
  }
  /** Something to tap must never wait silently: the arrow lights up when it becomes available. */
  function enableLater(b, ms) { b.disabled = true; const t = setTimeout(() => { b.disabled = false; b.classList.add('p-ready'); }, ms); return t; }

  /** Answer buttons that choose at once (letters, pictures, thumbs…). */
  function makeChoices(step, { listenFirst = false, big = false } = {}) {
    if (listenFirst) return voiceChoices(step);
    const buttons = step.options.map(o => {
      const count = !o.pic && /^(.)\1*$/u.test(o.label || '') && [...(o.label || '')].length > 2;
      const b = el('button', 'p-choice' + (o.pic ? ' p-pic' : '') + (big ? ' p-big' : '') + (count ? ' p-count' : ''));
      b.type = 'button'; b.dataset.id = o.id;
      b.innerHTML = MARK + (o.pic ? `<span class="p-emoji">${o.pic}</span>` : `<span class="p-label">${esc(o.label)}</span>`) + (o.caption ? `<small class="p-cap">${esc(o.caption)}</small>` : '');
      if (o.caption) b.classList.add('p-captioned');
      b.setAttribute('aria-label', o.caption || o.label || 'image');
      b.addEventListener('click', () => { if (!b.disabled) ctx.answer(o.id, b); });
      choices.append(b);
      return b;
    });
    ctx.doors(buttons);
    return buttons;
  }

  /** Spoken options: the speaker only plays, the door only chooses. Listening again never answers;
   * a door she has not heard yet asks her to listen first. Each option keeps the colour of its door. */
  let explained = false;
  function voiceChoices(step) {
    const heard = new Set();
    const wraps = step.options.map((o, i) => {
      const w = el('div', `p-choice p-voice tone-${i % 4}` + (o.pic ? ' p-pic' : ''));
      w.dataset.id = o.id; w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Réponse ' + (i + 1));
      const hear = el('button', 'p-hear', `${SPEAKER}<i class="p-heard" aria-hidden="true"></i>`); hear.type = 'button';
      hear.setAttribute('aria-label', 'Écouter la réponse ' + (i + 1));
      const face = (o.pic ? `<span class="p-emoji">${o.pic}</span>` : '') + (o.label ? `<span class="p-opt-label">${esc(o.label)}</span>` : '');
      const pick = el('button', 'p-pick', DOOR + face); pick.type = 'button';
      pick.setAttribute('aria-label', 'Choisir la réponse ' + (i + 1) + (o.label ? ' : ' + o.label : ''));
      hear.addEventListener('click', () => {
        heard.add(o.id); w.classList.add('heard');
        wraps.forEach(x => x.classList.toggle('playing', x === w));
        speak([o.audio], { secret: true }).then(() => w.classList.remove('playing'));
      });
      pick.addEventListener('click', () => {
        if (pick.disabled) return;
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
    ctx.doors(wraps);
    return wraps;
  }
  /** The first spoken-options question of a session says how it works (listen with the speaker, choose a door). */
  function voiceIntro(step) {
    const first = !explained; explained = true;
    return first ? [intro(step), 300, prompts.ui_listen] : [intro(step)];
  }

  /** Full instruction the first time a format appears in the session; afterwards the ear button repeats it. */
  const intro = step => (step.intro ? prompts[step.prompt] : null);

  const R = {
    MODEL(step) {
      const card = step.card;
      let modelDone = false;
      if (card) {
        const big = el('button', 'p-grapheme', `<span class="p-fit">${esc(card.g)}</span>`); big.type = 'button';
        big.setAttribute('aria-label', 'Écouter le son');
        // tapping the letter repeats its sound, but never cuts the teacher's explanation
        big.addEventListener('click', () => { if (!modelDone) return; big.classList.add('pulse'); speak([card.s]).then(() => big.classList.remove('pulse')); });
        stim.append(big);
      } else {
        // an explanation without a letter card (contrast, sentences…): a big « listen again » button, never an empty panel
        const again = el('button', 'p-listen big', `${SPEAKER}<span>Écoute</span>`); again.type = 'button';
        again.addEventListener('click', () => { if (modelDone) speak([step.model?.a]); });
        stim.append(again);
      }
      // the model is heard, not read: no adult caption and no sound notation in the child's view (UX W6)
      const go = continueButton('J’ai compris');
      go.disabled = true;
      speak([step.model?.a, 400, card?.s, 600, card?.s]).then(() => { modelDone = true; go.disabled = false; go.classList.add('p-ready'); });
      return { replay: () => speak([step.model?.a]) };
    },
    F1(step) {
      stim.append(el('div', 'p-ear', `<button type="button" class="p-listen big">${SPEAKER}<span>Écoute</span></button>`));
      stim.querySelector('button').addEventListener('click', () => speak([step.sound]));
      makeChoices(step, { big: true });
      speak([intro(step), step.intro ? 300 : 0, step.sound]);
      return { replay: () => speak([prompts[step.prompt], 300, step.sound]), help: () => { speak([step.sound]); dim(step); } };
    },
    F2(step) {
      const it = step.item || {};
      // the picture is a button too: touching it says the word again
      const pic = it.pic ? `<button type="button" class="p-emoji huge p-picbtn" aria-label="Écouter le mot">${it.pic}</button>` : '';
      // the sound asked about is shown on a card (« a », « ch »): the question is about THIS sound
      const card = step.target ? `<span class="p-soundcard" aria-label="le son ${esc(step.target)}">${esc(step.target)}</span>` : '';
      stim.append(el('div', 'p-oral', `${pic}${card}<button type="button" class="p-listen big">${SPEAKER}<span>Écoute</span></button>`));
      // the word first, then one natural question; thumbs are explained the first time in missions 1–2 only
      const yn = step.options?.[0]?.id === 'oui';
      const help = step.intro && yn && step.ynHelp ? [400, prompts.yn_help] : [];
      const seq = () => {
        if (step.prompt === 'f2_debut' || step.prompt === 'f2_fin') return [it.a, 500, prompts[step.prompt], 150, step.sound, ...help];
        if (step.prompt === 'f2_rime') return [step.ref.a, 400, it.a, 500, prompts.f2_rime, ...help];
        if (step.prompt === 'f2_paire') return [prompts.f2_paire, 400, step.pair[0], 600, step.pair[1]];
        if (step.prompt === 'f2_fusion') return [prompts.f2_fusion, 400, ...step.parts.flatMap(p => [p, 350])];
        return [prompts[step.prompt], 300, it.a];
      };
      stim.querySelector('.p-listen').addEventListener('click', () => speak(seq()));
      stim.querySelector('.p-picbtn')?.addEventListener('click', () => speak([it.a]));
      makeChoices(step, { big: true });
      speak(seq());
      return { replay: () => speak(seq()) };
    },
    F3(step) {
      stim.append(el('div', 'p-read', wordHTML(step.word, { tiles: true })));
      const tiles = [...stim.querySelectorAll('.p-tile')];
      let next = 0;
      const go = continueButton(); go.disabled = true;
      // the tile to touch next is circled; the class is ours (« hint » is a global 12 px class in style.css)
      const cue = () => tiles.forEach((t, i) => t.classList.toggle('p-cue', i === next));
      tiles.forEach((t, i) => {
        t.tabIndex = 0; t.setAttribute('role', 'button');
        t.addEventListener('click', async () => {
          if (i !== next) { tiles[next]?.classList.remove('p-nudge'); void t.offsetWidth; tiles[next]?.classList.add('p-nudge'); return; }
          t.classList.add('lit'); next++; cue();
          const s = step.word.tiles[i].s;
          await speak(s ? [s] : []);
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
      return { replay: () => speak([prompts.f3]) };
    },
    F4(step) {
      stim.append(el('div', 'p-read', wordHTML(step.word)));
      makeChoices(step);
      speak([intro(step)]);
      return { replay: () => speak([prompts.f4]), help: () => blendHelp(step.word) };
    },
    F5(step) {
      stim.append(el('div', 'p-read', wordHTML(step.word)));
      makeChoices(step, { listenFirst: true });
      speak(voiceIntro(step));
      return { replay: () => speak([prompts[step.prompt], 300, prompts.ui_listen]), help: () => blendHelp(step.word) };
    },
    F7(step) { const r = R.F5(step); stim.querySelector('.p-read')?.classList.add('p-invented'); return r; },
    F8(step) {
      stim.append(el('div', 'p-read p-sentence', `<span class="p-word">${esc(step.sentence.t)}</span>`));
      makeChoices(step, { listenFirst: true });
      speak(voiceIntro(step));
      return { replay: () => speak([prompts.f8, 300, prompts.ui_listen]) };
    },
    F8P(step) {
      stim.append(el('div', 'p-read p-sentence', `<span class="p-word">${esc(step.sentence.t)}</span>`));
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
      const pool = el('div', 'p-pool');
      const placed = [];
      let wipe = 0;
      const ear = el('button', 'p-listen big', `${SPEAKER}<span>Écoute le mot</span>`); ear.type = 'button';
      ear.addEventListener('click', () => speak([step.word.a]));
      // the « take back » arrow sits next to the word being built (like a backspace), not below the stones
      const undo = el('button', 'p-undo', '<b aria-hidden="true">↶</b>'); undo.type = 'button'; undo.setAttribute('aria-label', 'Enlever');
      const top = el('div', 'p-build-top'); top.append(ear, undo);
      stim.append(top, slots);
      choices.append(pool);
      const show = list => [...slots.children].forEach((s, i) => { s.textContent = list[i] || ''; s.classList.toggle('filled', !!list[i]); s.classList.toggle('p-multi', (list[i] || '').length > 1); });
      const refresh = () => {
        show(placed.map(p => p.g));
        pool.querySelectorAll('button').forEach(b => { b.disabled = placed.some(p => p.id === Number(b.dataset.id)); });
        undo.disabled = !placed.length;
      };
      step.tiles.forEach(t => {
        const b = el('button', 'p-stone', esc(t.g)); b.type = 'button'; b.dataset.id = t.id;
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
        replay: () => speak([prompts.f6, 300, step.word.a]),
        help: () => { if (!placed.length) { const t = step.tiles.find(x => x.g === step.answer[0]); pool.querySelector(`[data-id="${t.id}"]`)?.click(); } },
        // second miss: the right spelling appears in the slots while the voice says the word
        reveal: () => { clearTimeout(wipe); slots.classList.add('shown'); [...slots.children].forEach(s => s.classList.remove('ok', 'no')); show(step.answer); undo.disabled = true; pool.querySelectorAll('button').forEach(b => { b.disabled = true; }); }
      };
    },
    STORY(step) {
      stim.append(el('div', 'p-story', `<img src="assets/storybook/paillette-et-caneton.svg" alt=""><button type="button" class="p-listen big">${SPEAKER}<span>Écoute l’histoire</span></button>`));
      stim.querySelector('button').addEventListener('click', () => speak([step.narr.a, 500, step.q.a]));
      choices.classList.add('p-cards');
      // spoken options: a five-year-old cannot read them, so each is heard with its speaker and chosen with its door
      makeChoices(step, { listenFirst: true });
      const first = !explained; explained = true;
      speak([prompts.story, 300, step.narr.a, 600, step.q.a, ...(first ? [300, prompts.ui_listen] : [])]);
      return { replay: () => speak([step.q.a, 300, prompts.ui_listen]) };
    },
    VOCAB(step) {
      stim.append(el('div', 'p-vocab', `<span class="p-emoji huge">${step.vocab.pic || '⭐'}</span><span class="p-vocab-text"><b class="p-vocab-word">${esc(step.vocab.w)}</b><small>${esc(step.vocab.def || '')}</small></span>`));
      const go = continueButton();
      speak([step.vocab.a]).then(() => go.classList.add('p-ready'));
      return { replay: () => speak([step.vocab.a]) };
    },
    VOCABR(step) {
      stim.append(el('div', 'p-oral', `<span class="p-emoji huge">⭐</span><button type="button" class="p-listen big">${SPEAKER}<span>Écoute</span></button>`));
      const seq = () => [prompts.vocab_recall, 200, step.vocab.wa];
      stim.querySelector('button').addEventListener('click', () => speak(seq()));
      makeChoices(step, { big: true });
      speak(seq());
      return { replay: () => speak(seq()) };
    },
    /** A sentence to read alone (no options): read, listen to check, then the arrow. */
    READ(step) {
      stim.append(el('div', 'p-read p-sentence', `<span class="p-word">${esc(step.sentence.t)}</span>`));
      const check = checkButton([step.sentence.a], 'Écouter la phrase pour vérifier');
      actions.append(check);
      const go = continueButton('J’ai lu');
      enableLater(check, 3000); enableLater(go, 3000);
      speak([prompts.ui_read]);
      return { replay: () => speak([prompts.ui_read]) };
    },
    BOOK(step) {
      let page = 0;
      const box = el('div', 'p-book');
      stim.append(box);
      const show = () => {
        const p = step.pages[page];
        const dots = step.pages.map((_, i) => `<i class="${i === page ? 'on' : ''}"></i>`).join('');
        box.innerHTML = `<p class="p-book-page">${esc(p.t)}</p><p class="p-book-count" aria-label="Page ${page + 1} sur ${step.pages.length}">${dots}</p>`;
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
    read.innerHTML = wordHTML(word, { tiles: true });
    fit(read.firstElementChild);
    speak(word.tiles.map(t => t.s).filter(Boolean).flatMap(s => [s, 250]));
  }

  return {
    render(step) { clear(); current = step; heardKeys = []; let r; try { r = (R[step.fmt] || R.READ)(step) || {}; } finally { said = heardKeys; heardKeys = null; } refit(); return r; },
    clear,
    /** Clip keys said when the current step opened; capture(fn) returns the keys fn says (👂). */
    get said() { return said; },
    capture(fn) { heardKeys = []; try { fn(); return heardKeys; } finally { heardKeys = null; } },
    /** A new session explains the speakers and doors again the first time. */
    reset() { explained = false; },
    get current() { return current; }
  };
}
