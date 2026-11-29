/* One renderer per exercise format. Renderers only display content and report answers; scoring, storage
 * and progression live in app.js / session.js. */
import { speak, stop, sfx } from './voice.js';

const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8q3 4 0 8m3-11q5 7 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

/** Word shown for decoding: plain dark letters, multi-letter graphemes kept together (no colour clue to the answer). */
function wordHTML(item, { tiles = false } = {}) {
  if (!tiles) return `<span class="p-word">${esc(item.t)}</span>`;
  return `<span class="p-word p-tiles">${item.tiles.map((t, i) => `<span class="p-tile${t.s ? '' : ' p-silent'}" data-i="${i}">${esc(t.g)}</span>`).join('')}</span>`;
}

export function createRenderer(ctx) {
  const { stim, choices, actions, prompts } = ctx;
  let current = null;

  function clear() { stop(); stim.replaceChildren(); choices.replaceChildren(); actions.replaceChildren(); choices.className = 'p-choices'; ctx.doors([]); }

  function continueButton(label = 'On continue', onClick = () => ctx.next()) {
    const b = el('button', 'p-next', `<span>${label}</span> <b aria-hidden="true">➜</b>`);
    b.type = 'button'; b.addEventListener('click', onClick); actions.append(b); return b;
  }

  /** Choice buttons. listenFirst: first tap plays the option, a second tap on a heard option chooses it. */
  function makeChoices(step, { listenFirst = false, big = false } = {}) {
    const heard = new Set();
    const buttons = step.options.map(o => {
      const b = el('button', 'p-choice' + (o.pic ? ' p-pic' : '') + (listenFirst ? ' p-voice' : '') + (big ? ' p-big' : ''));
      b.type = 'button'; b.dataset.id = o.id;
      // voices: a speaker and a tick once heard (no numbers: they mean nothing to a pre-reader)
      if (listenFirst) b.innerHTML = `${SPEAKER}${o.pic ? `<span class="p-emoji">${o.pic}</span>` : ''}${o.label ? `<span class="p-num">${esc(o.label)}</span>` : ''}`;
      else b.innerHTML = (o.pic ? `<span class="p-emoji">${o.pic}</span>` : `<span>${esc(o.label)}</span>`) + (o.caption ? `<small class="p-cap">${esc(o.caption)}</small>` : '');
      if (o.caption) b.classList.add('p-captioned');
      b.setAttribute('aria-label', listenFirst ? (o.aria || 'Voix ' + o.label) : (o.caption || o.label || 'image'));
      b.addEventListener('click', () => {
        if (b.disabled) return;
        if (listenFirst && !heard.has(o.id)) {
          heard.add(o.id); b.classList.add('heard');
          buttons.forEach(x => x.classList.toggle('playing', x === b));
          speak([o.audio], { secret: true }).then(() => b.classList.remove('playing'));
          return;
        }
        ctx.answer(o.id, b);
      });
      choices.append(b);
      return b;
    });
    ctx.doors(buttons);
    return buttons;
  }

  /** Full instruction the first time a format appears in the session; afterwards the ear button repeats it. */
  const intro = step => (step.intro ? prompts[step.prompt] : null);

  const R = {
    MODEL(step) {
      const card = step.card;
      if (card) {
        const big = el('button', 'p-grapheme', esc(card.g)); big.type = 'button';
        big.addEventListener('click', () => { big.classList.add('pulse'); speak([card.s]).then(() => big.classList.remove('pulse')); });
        stim.append(big);
      }
      if (step.model) stim.append(el('p', 'p-adult-caption', esc(step.model.t)));
      const go = continueButton('J’ai compris');
      go.disabled = true;
      speak([step.model?.a, 400, card?.s, 600, card?.s]).then(() => { go.disabled = false; });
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
      const pic = it.pic ? `<span class="p-emoji huge">${it.pic}</span>` : '';
      // the sound asked about is shown on a card (« a », « ch »): the question is about THIS sound
      const card = step.target ? `<span class="p-soundcard" aria-label="le son ${esc(step.target)}">${esc(step.target)}</span>` : '';
      stim.append(el('div', 'p-oral', `${pic}${card}<button type="button" class="p-listen big">${SPEAKER}<span>Écoute</span></button>`));
      // the word first, then one natural question; thumbs are explained the first time in the mission
      const yn = step.options?.[0]?.id === 'oui';
      const help = step.intro && yn ? [400, prompts.yn_help] : [];
      const seq = () => {
        if (step.prompt === 'f2_debut' || step.prompt === 'f2_fin') return [it.a, 500, prompts[step.prompt], 150, step.sound, ...help];
        if (step.prompt === 'f2_rime') return [step.ref.a, 400, it.a, 500, prompts.f2_rime, ...help];
        if (step.prompt === 'f2_paire') return [prompts.f2_paire, 400, step.pair[0], 600, step.pair[1]];
        if (step.prompt === 'f2_fusion') return [prompts.f2_fusion, 400, ...step.parts.flatMap(p => [p, 350])];
        return [prompts[step.prompt], 300, it.a];
      };
      stim.querySelector('button').addEventListener('click', () => speak(seq()));
      makeChoices(step, { big: true });
      speak(seq());
      return { replay: () => speak(seq()) };
    },
    F3(step) {
      stim.append(el('div', 'p-read', wordHTML(step.word, { tiles: true })));
      const tiles = [...stim.querySelectorAll('.p-tile')];
      let next = 0;
      const go = continueButton(); go.disabled = true;
      tiles.forEach((t, i) => {
        t.tabIndex = 0; t.setAttribute('role', 'button');
        t.addEventListener('click', async () => {
          if (i !== next) { tiles[next]?.classList.add('hint'); return; }
          t.classList.add('lit'); next++;
          const s = step.word.tiles[i].s;
          await speak(s ? [s] : []);
          if (next === tiles.length) { stim.querySelector('.p-word').classList.add('joined'); await speak([300, step.word.a]); sfx.sparkle(); go.disabled = false; }
          else tiles[next].classList.add('hint');
        });
      });
      tiles[0]?.classList.add('hint');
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
      speak([intro(step)]);
      return { replay: () => speak([prompts[step.prompt]]), help: () => blendHelp(step.word) };
    },
    F7(step) { stim.append(el('div', 'p-unicorn', '🦄')); return R.F5(step); },
    F8(step) {
      stim.append(el('div', 'p-read p-sentence', `<span class="p-word">${esc(step.sentence.t)}</span>`));
      makeChoices(step, { listenFirst: true });
      speak([intro(step)]);
      return { replay: () => speak([prompts.f8]) };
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
      const slots = el('div', 'p-slots');
      step.answer.forEach(() => slots.append(el('span', 'p-slot')));
      const pool = el('div', 'p-pool');
      const placed = [];
      const ear = el('button', 'p-listen big', `${SPEAKER}<span>Écoute le mot</span>`); ear.type = 'button';
      ear.addEventListener('click', () => speak([step.word.a]));
      stim.append(ear, slots);
      choices.append(pool);
      const undo = el('button', 'p-undo', '↶ Enlever'); undo.type = 'button';
      const refresh = () => {
        [...slots.children].forEach((s, i) => { s.textContent = placed[i]?.g || ''; s.classList.toggle('filled', !!placed[i]); });
        pool.querySelectorAll('button').forEach(b => { b.disabled = placed.some(p => p.id === Number(b.dataset.id)); });
        undo.disabled = !placed.length;
      };
      step.tiles.forEach(t => {
        const b = el('button', 'p-stone', esc(t.g)); b.type = 'button'; b.dataset.id = t.id;
        b.addEventListener('click', () => {
          if (placed.length >= step.answer.length) return;
          placed.push(t); refresh(); if (t.s) speak([t.s]);
          if (placed.length === step.answer.length) {
            const ok = ctx.answer(placed.map(p => p.g), null);
            if (!ok) setTimeout(() => { placed.length = 0; refresh(); }, 900);
          }
        });
        pool.append(b);
      });
      undo.addEventListener('click', () => { placed.pop(); refresh(); });
      actions.append(undo);
      refresh();
      speak([intro(step), step.intro ? 300 : 0, step.word.a]);
      return { replay: () => speak([prompts.f6, 300, step.word.a]), help: () => { if (!placed.length) { const t = step.tiles.find(x => x.g === step.answer[0]); pool.querySelector(`[data-id="${t.id}"]`)?.click(); } } };
    },
    STORY(step) {
      stim.append(el('div', 'p-story', `<img src="assets/storybook/paillette-et-caneton.svg" alt=""><button type="button" class="p-listen big">${SPEAKER}<span>Écoute l’histoire</span></button>`));
      stim.querySelector('button').addEventListener('click', () => speak([step.narr.a, 500, step.q.a]));
      choices.classList.add('p-cards');
      // spoken options: a five-year-old cannot read them, so each card is heard before it can be chosen
      makeChoices(step, { listenFirst: true });
      speak([prompts.story, 300, step.narr.a, 600, step.q.a]);
      return { replay: () => speak([step.q.a]) };
    },
    VOCAB(step) {
      stim.append(el('div', 'p-vocab', `<span class="p-emoji huge">${step.vocab.pic || '⭐'}</span><span class="p-vocab-text"><b class="p-vocab-word">${esc(step.vocab.w)}</b><small>${esc(step.vocab.def || '')}</small></span>`));
      continueButton();
      speak([step.vocab.a]);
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
    READ(step) {
      stim.append(el('div', 'p-read p-sentence', `<span class="p-word">${esc(step.sentence.t)}</span>`));
      const go = continueButton('J’ai lu'); go.disabled = true;
      setTimeout(() => { go.disabled = false; }, 3000);
      speak([prompts.f8]);
      return { replay: () => speak([step.sentence.a]) };
    },
    BOOK(step) {
      let page = 0;
      const box = el('div', 'p-book');
      stim.append(box);
      const show = () => {
        const p = step.pages[page];
        box.innerHTML = `<p class="p-book-page">${esc(p.t)}</p><p class="p-book-count">${page + 1} / ${step.pages.length}</p>`;
        actions.replaceChildren();
        const check = el('button', 'p-listen', `${SPEAKER}<span>Vérifier</span>`); check.type = 'button'; check.disabled = true;
        check.addEventListener('click', () => speak([p.a]));
        setTimeout(() => { check.disabled = false; }, 3000);
        actions.append(check);
        continueButton(page + 1 < step.pages.length ? 'Page suivante' : 'Fin du livre', () => { page++; if (page < step.pages.length) show(); else ctx.next(); });
      };
      show();
      return { replay: () => {} };
    },
    HELDOUT(step) {
      stim.append(el('div', 'p-adult', `<h3>Pour l’adulte : le grand défi</h3><p>Faites lire ces mots à voix haute, sans aider. Touchez ✓ s’il est bien lu. Ces mots n’apparaissent jamais dans le jeu.</p>`));
      const list = el('div', 'p-heldout');
      const items = [...ctx.heldout.real, ...ctx.heldout.invented].map(t => ({ t, ok: false }));
      items.forEach(it => {
        const b = el('button', 'p-held', `<span>${esc(it.t)}</span><b>✓</b>`); b.type = 'button';
        b.addEventListener('click', () => { it.ok = !it.ok; b.classList.toggle('on', it.ok); });
        list.append(b);
      });
      stim.append(list, el('p', 'p-held-text', esc(ctx.heldout.text.join(' '))));
      continueButton('Enregistrer', () => { ctx.adult(items); ctx.next(); });
      return { replay: () => {} };
    }
  };

  function dim(step) {
    const wrong = [...choices.querySelectorAll('.p-choice')].filter(b => b.dataset.id !== step.answer && !b.disabled);
    if (wrong[0]) { wrong[0].disabled = true; wrong[0].classList.add('dimmed'); }
  }
  function blendHelp(word) {
    const tiles = word.tiles.map(t => t.s).filter(Boolean);
    stim.querySelector('.p-read').innerHTML = wordHTML(word, { tiles: true });
    speak(tiles.flatMap(s => [s, 250]));
  }

  return {
    render(step) { clear(); current = step; const r = (R[step.fmt] || R.READ)(step) || {}; return r; },
    clear,
    get current() { return current; }
  };
}
