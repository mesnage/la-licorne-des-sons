/* Parent area, behind a gate a pre-reader cannot pass by tapping. Two tabs, plain French, « elle » for the child, no
 * internal keys: « Ses progrès » (one action for the week, one honest measure per sound, what she confuses, reading
 * aloud with her) and « Réglages » (how to play together, the settings, offline ready or not, backups). */
import { dayKey } from './store.js';
import { clipFiles } from './voice.js';
import { diagnostics, soundLog } from './diag.js';
import { keysIn, missionNeeds } from './voicecheck.js';
import { confusions, soundRows, weekSummary, weeklyAction } from './insights.js';
import { adultGate } from './gate.js';
import { avatarPicture } from './icons.js';
import { WORKSHOPS } from './session.js';
import { offlineState, onOfflineChange, keepVoices, countKept, persistStorage, storageState, installed, apple, canPrompt, promptInstall } from './offline.js';
import { EVENTS, OBSERVATIONS, pilotNumbers, albumKeys, storyMode } from './fables.js';
import { bedtimeMinutes } from './album.js';
import { grandItems, grandList, grandSummary, GRAND_TEXT } from './grand.js';

const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const STATUS_FR = { nouveau: 'pas encore vu', 'découvert': 'découvert', 'en cours': 'en cours', acquis: 'acquis', 'à revoir': 'à revoir' };
const STATUS_CLS = { nouveau: 'nouveau', 'découvert': 'découvert', 'en cours': 'en', acquis: 'acquis', 'à revoir': 'revoir' };
const date = at => new Date(at).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const PROBLEM = {
  corrupt: 'La progression enregistrée sur cet appareil était illisible. Une copie a été gardée : essayez « Restaurer » dans Sauvegarde ci-dessous, ou importez une exportation.',
  newer: 'La progression a été enregistrée par une version plus récente du jeu. Une copie a été gardée : mettez le jeu à jour (rechargez la page avec une connexion), puis restaurez-la.',
  'backup-failed': 'La progression enregistrée est illisible et l’appareil manque de place pour en garder une copie : elle n’est pas modifiée. Libérez de la place, puis rechargez la page.'
};
/** A child's animal, drawn as on the home screen; never raw text from a save (B1: an imported avatar ran HTML). */
const kid = a => avatarPicture(a) || esc(a ?? '');
const REASON = { corrupt: 'données illisibles', newer: 'version plus récente', migration: 'avant une mise à jour', import: 'avant un import', delete: 'avant un effacement', daily: 'copie du jour' };

export function openParent({ content, store, onClose, show, voiceState = () => ({}), grown = null, cards = null, path = null, stories = null }) {
  let current = 'week', cleanup = [];
  const view = { refresh: () => { if (document.body.dataset.pscreen === 'screenParent') tab(current); } };
  gate(() => {
    show('screenParent');
    tab('week');
    document.querySelectorAll('[data-ptab]').forEach(b => { b.onclick = () => tab(b.dataset.ptab); });
    $('#parentClose').onclick = () => { cleanup.forEach(f => f()); cleanup = []; onClose(); };
  });
  return view;

  function tab(name) {
    current = name;
    cleanup.forEach(f => f()); cleanup = [];
    document.querySelectorAll('[data-ptab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.ptab === name)));
    const box = $('#parentBody'); box.replaceChildren();
    // B1 (alpha): no child yet because the saved progress could not be read: the warning and the backups (restore,
    // export the copy) are reachable before anyone creates a new profile
    if (!store.profile) {
      if (store.problem) box.append(el('p', 'p-flags', `⚠️ ${esc(PROBLEM[store.problem] || PROBLEM.corrupt)}`));
      backup(box);
      return;
    }
    ({ week, settings, stories: storiesTab })[name === 'settings' || name === 'stories' ? name : 'week'](box);
  }

  /** Ses progrès: one screen. */
  function week(box) {
    const p = store.profile, now = Date.now();
    if (store.problem) box.append(el('p', 'p-flags', `⚠️ ${esc(PROBLEM[store.problem] || PROBLEM.corrupt)}`));
    notices(box);
    // where she is on the 100 missions: the seven worlds, one dot per mission (UX r1 plan: the parent's map)
    if (path) box.append(pathMap(path(), store.nextDay()));
    const w = weekSummary(content, p, now);
    const action = weeklyAction(content, p, now);
    box.append(el('div', 'p-action', `<h3>À faire cette semaine</h3><p>${esc(action.text)}</p>`));
    const minutes = Math.round(Object.entries(p.minutes || {}).filter(([k]) => new Date(k + 'T12:00:00').getTime() >= now - 7 * 864e5).reduce((a, [, m]) => a + m, 0));
    const next = store.nextDay(), lock = voiceState().lockedFrom;
    const coming = store.finished?.() ? 'Les 100 missions sont faites : les révisions et les livres restent ouverts.'
      : `Prochaine mission : ${next} · ${esc(content.missions[next - 1].title)}${lock && next >= lock ? ' (ses voix ne sont pas encore enregistrées)' : ''}.`;
    box.append(el('p', 'p-week-line', `Cette semaine : ${w.missions} mission${w.missions > 1 ? 's' : ''}, ${w.days} jour${w.days > 1 ? 's' : ''} de jeu, ${minutes} minutes. ${coming}`));
    // one measure per sound: her first answers when she hears the sound and looks for its letter (never timed)
    box.append(el('h3', '', 'Ses sons'), el('p', 'p-small', 'Pour chaque son : ses premières réponses quand elle entend le son et cherche sa lettre. <span class="lg acquis">acquis</span> = presque toujours juste, dans au moins trois séances. <span class="lg revoir">à revoir</span> = à retravailler ensemble.'));
    const grid = el('div', 'p-sound-grid');
    soundRows(content, p).filter(r => r.status !== 'nouveau').forEach(r => {
      grid.append(el('div', 'p-sound ' + STATUS_CLS[r.status], `<b>${esc(r.g)}</b><small>${r.total ? `${r.ok} sur ${r.total}` : STATUS_FR[r.status]}</small>`));
    });
    box.append(grid.children.length ? grid : el('p', 'p-small', 'Pas encore de son travaillé.'));
    const conf = confusions(p.log).slice(0, 3);
    if (conf.length) box.append(el('h3', '', 'Ce qu’elle confond'), el('p', '', conf.map(c => `« ${esc(c.a)} » et « ${esc(c.b)} » : ${c.confused} fois sur ${c.together}`).join('<br>')));
    box.append(el('h3', '', 'Lire avec elle'), el('p', 'p-small', 'Le jeu voit seulement ses choix. Qu’elle vous lise quelques mots à voix haute reste la meilleure preuve.'));
    if (cards) box.append(grandCards(p));
    const adult = (p.adult || []).slice(-3).reverse();
    if (adult.length) box.append(el('ul', 'p-list', adult.map(a => `<li>${date(a.at)}${a.day ? ` · mission ${a.day}` : ''} : ${a.items.filter(x => x.ok).length} mots bien lus sur ${a.items.length}</li>`).join('')));
  }

  /** « Avec un grand » (owner, 6 Dec): the five-word card of every mission played, the ones left « Plus tard » first. A
   * card opens to mark the words (✓ / à revoir, saved at once), print it, or say « C'est fait ». */
  function grandCards(p) {
    const sec = el('section', 'p-grand-cards');
    // the cards offered at the end of a mission (done or « Plus tard »); missions played before the card existed (or
    // resumed from an older save) are listed apart, folded, so the list never starts with a pile of old cards
    const has = d => !!content.missions[d - 1]?.grand;
    const days = Object.keys(p.grand || {}).map(Number).filter(has).sort((a, b) => b - a);
    const older = Object.keys(p.done || {}).map(Number).filter(d => has(d) && !p.done[d].placed && !p.grand?.[d]).sort((a, b) => b - a);
    const todo = days.filter(d => !p.grand?.[d]?.done);
    sec.append(el('h4', '', 'Avec un grand : cinq mots à lire'),
      el('p', 'p-small', 'À la fin de chaque mission, vous écrivez cinq mots de la mission sur une feuille ou un tableau, et elle les lit à voix haute. « Plus tard » garde la carte ici. Les minutes passées sur cette carte ne comptent pas dans son temps de jeu.'),
      el('p', 'p-week-line p-grand-count', days.length ? `${todo.length} carte${todo.length > 1 ? 's' : ''} à faire · ${days.length - todo.length} faite${days.length - todo.length > 1 ? 's' : ''}` : 'Pas encore de carte : elles arrivent à la fin des missions.'));
    const more = older.length ? el('details', 'p-grand-older', `<summary>Missions jouées avant ces cartes (${older.length})</summary>`) : null;
    for (const d of [...todo, ...days.filter(d => !todo.includes(d)), ...older]) {
      const card = content.missions[d - 1].grand, saved = p.grand?.[d] || null;
      const det = el('details', 'p-grand-card' + (saved?.done ? ' done' : ''));
      det.dataset.day = String(d);
      const sum = el('summary', '', `<b>Mission ${d}</b> · ${esc(card.items.join(', '))} <small>${esc(grandSummary(saved))}</small>`);
      det.append(sum);
      det.addEventListener('toggle', () => {
        if (!det.open || det.querySelector('.p-grand-words')) return;
        const items = grandItems(card, store.profile.grand?.[d]);
        det.append(el('p', 'p-small', esc(GRAND_TEXT[card.kind] || GRAND_TEXT.mots)),
          grandList(items, { listen: t => cards.listen(d, t), onChange: () => { cards.save(d, card, items, false); sum.querySelector('small').textContent = grandSummary(store.profile.grand?.[d]); } }));
        const acts = el('div', 'p-grand-actions');
        const done = el('button', 'p-next p-grand-done', '✓ C’est fait !'); done.type = 'button';
        done.onclick = () => { cards.save(d, card, items, true); det.classList.add('done'); sum.querySelector('small').textContent = grandSummary(store.profile.grand?.[d]); det.open = false; };
        const print = el('button', 'p-next secondary', 'Imprimer la carte'); print.type = 'button';
        print.onclick = () => cards.print(d, card);
        acts.append(done, print);
        det.append(acts);
      });
      (older.includes(d) ? more : sec).append(det);
    }
    if (more) sec.append(more);
    return sec;
  }

  /** « Histoires »: the switch Fables / Paillette, each written fable (its state, its bedtime story, La Fontaine's text
   * for the grown-ups, never played by itself, and the question to talk about) and what to watch for the go / no-go
   * (counted on the first fable, the pilot). Fables still being written are listed as such. */
  function storiesTab(box) {
    const p = store.profile;
    const written = content.fables || [];
    const fable = written[0];
    if (!fable || !stories) { box.append(el('p', 'p-small', 'Pas de fable dans cette version.')); return; }
    const mode = stories.mode(), states = stories.state();
    const chapters = content.chapters?.length ? content.chapters : written;
    // round 2 (design r2 P3-14): three lines, the rest under « En savoir plus »
    const intro = el('details', 'p-stories-more', `<summary>En savoir plus</summary><p class="p-small">Sur sa carte, elle voit les ${chapters.length} fables ; les sept étapes de lecture restent dans « Ses progrès › Son parcours ». Ce que votre enfant lit ne change pas : mêmes sons, mêmes mots, mêmes phrases ; seule l’histoire racontée change.</p>`);
    box.append(el('h3', '', 'Les histoires des missions'),
      el('p', 'p-small', 'Les missions racontent dix fables de Jean de La Fontaine : une fable toutes les dix missions, un épisode par mission, et un album dans « Ma bibliothèque » à la fin de chaque fable.'), intro);
    const sw = el('div', 'chips p-stories-switch'); sw.setAttribute('role', 'radiogroup'); sw.setAttribute('aria-label', 'Histoires');
    [['fables', 'Fables'], ['paillette', 'Paillette']].forEach(([id, label]) => {
      const b = el('button', 'chip' + (mode === id ? ' on' : ''), label); b.type = 'button'; b.dataset.stories = id;
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(mode === id));
      b.onclick = () => { if (mode !== id) { stories.setMode(id); line.textContent = 'D’accord : le jeu recommence avec ces histoires…'; } };
      sw.append(b);
    });
    // UI F1 (alpha r1 bug 7): the state of ALL the fables, not the pilot's only
    const waiting = states.filter(x => !x.active), shown = states.filter(x => x.active && !x.ready);
    const title = id => written.find(f => f.id === id)?.title || id;
    const line = el('p', 'p-small p-stories-state', mode === 'paillette'
      ? 'Les missions racontent les histoires de Paillette, et sa carte montre les sept mondes.'
      : !waiting.length ? (shown.length ? `Mode test : ${shown.length > 1 ? `${shown.length} fables sont montrées` : 'une fable est montrée'} avec leurs sous-titres (voix pas encore enregistrées).` : `Les missions racontent les ${states.length} fables.`)
        : waiting.length === 1 ? `La fable « ${title(waiting[0].id)} » attend ses voix (${waiting[0].missing} enregistrement${waiting[0].missing > 1 ? 's' : ''}) : en attendant, ses missions racontent les histoires de Paillette.`
          : `${waiting.length} fables attendent leurs voix : en attendant, leurs missions racontent les histoires de Paillette.`);
    line.setAttribute('role', 'status');
    box.append(el('p', 'p-set-label', 'Histoires :'), sw, line);
    // UI F1 (alpha r1 bug 2): told once: a mission begun before the update now tells its fable
    if (p.toldResumed && !p.toldResumed.seen) {
      box.append(el('p', 'p-small p-stories-resumed', `Après la mise à jour, la mission ${p.toldResumed.day}, commencée avant, a repris avec l’épisode de la fable : ses lectures et ses réponses sont gardées.`));
      store.update(q => { if (q.toldResumed) q.toldResumed.seen = true; });
    }
    if (p.current && written.some(f => p.current.session?.day >= f.days[0] && p.current.session?.day <= f.days[1])) box.append(el('p', 'p-small', 'Une mission commencée garde l’histoire avec laquelle elle a commencé.'));
    // the ten fables: written (with its state) or still being written
    const byId = new Map(written.map(f => [f.id, f])), stOf = new Map(states.map(x => [x.id, x]));
    box.append(el('ol', 'p-list p-fable-list', chapters.map(c => {
      const f = byId.get(c.id), x = stOf.get(c.id);
      const state = !f ? 'à venir' : mode === 'paillette' ? 'écrite' : x?.active ? (x.ready ? 'racontée' : 'montrée en mode test') : `attend ${x?.missing || 0} voix`;
      return `<li data-fable="${esc(c.id)}"><b>${esc(c.title)}</b> · missions ${c.days[0]}-${c.days[1]} · ${esc(state)}</li>`;
    }).join('')));
    if (chapters.some(c => !byId.has(c.id))) box.append(el('p', 'p-small', 'Une fable « à venir » est en cours d’écriture : ses missions racontent les histoires de Paillette, et son album arrivera dans la bibliothèque.'));

    const testing = /[?&](test|tout)\b/.test(location.search);
    box.append(el('h3', '', 'Les albums et l’histoire du soir'),
      el('p', 'p-small', 'L’histoire du soir raconte l’album d’un bout à l’autre, écran sombre, sans question à l’écran : posez la tablette et écoutez ensemble. Chaque histoire s’ouvre quand l’album rejoint « Ma bibliothèque » (pour ne pas raconter la fin avant). La question de chaque album se discute : toutes les réponses sont bonnes. Seule la morale de La Fontaine, ses propres vers, est dite à l’enfant à la fin de chaque fable (et sur la dernière page de l’album) ; le reste du texte original n’est joué qu’avec vous : la langue du XVIIᵉ siècle est difficile à 5 ans, lisez-la-lui si elle le demande, pour la musique des vers.'));
    for (const f of written) {
      const open = !!p.done?.[f.unlock] || testing;
      // UI F1 (design r1 §12): one compact row per fable (picture, title, state, « Histoire du soir »), which unfolds
      // to show the question to talk about and La Fontaine's text
      const sec = el('section', 'p-fable p-fable-row');
      sec.dataset.fable = f.id;
      const ch = chapters.find(c => c.id === f.id);
      const pic = ch?.thumb?.[0] && open ? `<img src="${esc(ch.thumb[0])}" alt="" loading="lazy">` : '<img alt="">';
      const missing = [...albumKeys(f)].filter(k => !stories.usable(k)).length;
      const head = el('div', 'p-fable-head', `${pic}<div><h3>${esc(f.title)}</h3><small>${open ? `Histoire du soir : environ ${bedtimeMinutes(f)} min` : `S’ouvre après la mission ${f.unlock}`}${missing ? ` · ${missing} voix à enregistrer` : ''}</small></div>`);
      const bed = el('button', 'p-next', 'Histoire du soir ▶'); bed.type = 'button'; bed.disabled = !open; bed.dataset.bedtime = f.id;
      bed.setAttribute('aria-label', `Écouter l’histoire du soir : ${f.title}`);
      bed.onclick = () => stories.bedtime(f).play();
      head.append(bed);
      const more = el('details', 'p-fable-more', '<summary>La question et la fable de La Fontaine</summary>');
      more.append(el('p', 'p-small p-fable-question', '<b>Une question pour en parler :</b> ' + esc(f.album.question.t)));
      const orig = el('details', 'p-fable-original', `<summary>La fable de La Fontaine (pour les grands)</summary><p class="p-small">${esc(f.original.source)}</p><pre class="p-fable-text">${esc(f.original.t)}</pre>`);
      const ok = stories.usable(f.original.a);
      const lis = el('button', 'p-next secondary', ok ? 'Écouter la fable de La Fontaine' : 'Écouter la fable (voix pas encore enregistrée)'); lis.type = 'button'; lis.disabled = !ok;
      lis.onclick = () => stories.original(f);
      orig.append(lis);
      more.append(orig);
      // UI F1 (alpha r1 bug 8): no spoiler: the question and La Fontaine's text only once the album is open
      sec.append(head);
      if (open) sec.append(more);
      box.append(sec);
    }

    // UI F1 (alpha r1 bug 7): what she lived in the fable of the moment (the last one she reached), not the pilot's
    // go / no-go: its missions, the album opened and read, the bedtime story, and four observations kept per fable
    const next = Math.min(100, store.nextDay ? store.nextDay() : 1);
    let k = written.reduce((a, x, i) => (x.days[0] <= next ? i : a), 0);
    if (k > 0 && !p.done?.[written[k].days[0]]) k--;   // not begun yet: the fable she has just finished
    const now = written[k] || fable;
    const f = p.fables?.[now.id] || {}, n = pilotNumbers(content, p, now);
    box.append(el('h3', '', `Ce qu’elle vit dans « ${esc(now.title)} »`),
      el('p', 'p-small', `Missions ${now.days[0]} à ${now.days[1]} jouées : ${n.missions} / ${now.days[1] - now.days[0] + 1}${n.accuracy === null ? '' : ` · réponses justes du premier coup : ${Math.round(n.accuracy * 100)} %`} (comparez avec « Ses progrès » et le temps de la semaine).`),
      el('ul', 'p-list p-fable-counts', Object.entries(EVENTS).map(([k, label]) => `<li>${esc(label[0].toUpperCase() + label.slice(1))} : ${(f[k] || []).length} fois</li>`).join('')));
    const obs = el('div', 'p-fable-obs');
    obs.dataset.fable = now.id;
    OBSERVATIONS.forEach(o => {
      const r = el('label', 'p-set', `<span>${esc(o.label)}</span>`);
      const i = el('input'); i.type = 'checkbox'; i.checked = !!f.obs?.[o.id]; i.dataset.obs = o.id;
      i.onchange = () => store.update(q => { const x = ((q.fables ||= {})[now.id] ||= {}); (x.obs ||= {})[o.id] = i.checked; });
      r.append(i); obs.append(r);
    });
    box.append(obs, el('p', 'p-small', 'Des repères pour en parler avec elle, pas une note : chaque enfant entre dans les histoires à sa façon.'));
  }

  /** Notices for the parents that are not about a sound (B1: the wheel's migration notice was never shown). */
  function notices(box) {
    const list = (store.profile.flags || []).filter(f => !f.skill && f.text && !f.seen);
    for (const f of list) {
      const n = el('p', 'p-flags p-notice', `ℹ️ ${esc(f.text)} `);
      const ok = el('button', 'chip', 'Compris'); ok.type = 'button';
      ok.onclick = () => { store.update(q => { const g = q.flags.find(x => x.at === f.at && x.text === f.text); if (g) g.seen = true; }); n.remove(); };
      n.append(ok); box.append(n);
    }
  }

  /** Seven rows of 14 (16) dots: gold = done, ringed = next; the workshops and when each one opens. */
  function pathMap(model, next) {
    const cur = model.find(w => w.stones.some(s => s.day === next)) || model[model.length - 1];
    const m = content.missions[next - 1];
    const box = el('section', 'p-pathmap');
    // round 2 (design r2 P3-14): in Fables mode the line names the fable she is in, the reading step comes below it
    const ch = storyMode(store.profile) === 'fables' ? (content.chapters || []).find(c => c.days && next >= c.days[0] && next <= c.days[1]) : null;
    box.append(el('h3', '', 'Son parcours'), ch
      ? el('p', 'p-week-line', `Mission ${next} / 100 · Fable ${ch.n} · ${esc(ch.title)}<br><small>étape de lecture ${cur.n} sur ${model.length} · ${esc(cur.title)}${m ? ` · « ${esc(m.title)} »` : ''}</small>`)
      : el('p', 'p-week-line', `Mission ${next} / 100 · Monde ${cur.n} · ${esc(cur.title)}${m ? ` · « ${esc(m.title)} »` : ''}`));
    // Fables mode: her map shows the ten fables; the seven worlds are the reading milestones, here for the grown-ups
    if (storyMode(store.profile) === 'fables' && content.chapters?.length) box.append(el('p', 'p-small p-path-milestones', `Sur sa carte, elle voit les ${content.chapters.length} fables de La Fontaine (dix missions chacune) ; ici, les sept étapes de lecture du parcours.`));
    const rows = el('div', 'p-pathmap-rows');
    for (const w of model) {
      rows.append(el('div', 'p-pathmap-row', `<span>${w.n}. ${esc(w.title)}</span><span class="p-pathmap-dots">${w.stones.map(s => `<i class="${s.status}${s.green ? ' green' : ''}${s.kind === 'NEW' ? ' new' : ''}${s.kind === 'BOOK' ? ' book' : ''}" title="${s.day} · ${esc(s.title)}${s.status === 'done' ? (s.green ? ' · révisions faites' : ` · révisions ${s.revs} / 2`) : ''}"></i>`).join('')}</span><small>${w.done} / ${w.total}</small>`));
    }
    box.append(rows);
    // revisions (2 Dec): yellow = mission done, green = its two revisions done too; a chest opens on five green stones
    const stones = model.flatMap(w => w.stones), yellow = stones.filter(s => s.status === 'done' && !s.green).length, green = stones.filter(s => s.green).length;
    box.append(el('p', 'p-small p-rev-legend', `<span class="lg-dot yellow"></span> jaune = mission faite (${yellow}) · <span class="lg-dot green"></span> vert = révisions faites (${green}). Chaque mission a deux petites révisions ; un coffre (peluche et costume) s’ouvre quand ses cinq missions sont vertes.`));
    // every stone's title, world by world (on a phone the child's path shows only today's card: UX r5 plan, item 15)
    const titles = el('div', 'p-pathmap-titles');
    for (const w of model) {
      const d = el('details', 'p-pathmap-world', `<summary>Monde ${w.n} · ${esc(w.title)} <small>${w.done} / ${w.total}${w.green ? ` · ${w.green} vertes` : ''}</small></summary><ol>${w.stones.map(s => `<li class="${s.status}${s.green ? ' green' : ''}"><b>${s.day}</b> ${esc(s.title)}<span>${s.status === 'done' ? (s.green ? '✓ vert' : `✓ jaune · révisions ${s.revs} / 2`) : s.status === 'current' ? '← aujourd’hui' : ''}</span></li>`).join('')}</ol>`);
      if (w === cur) d.open = true;
      titles.append(d);
    }
    box.append(titles);
    // the first curriculum's progress is not carried over (UX r5 plan, item 15)
    box.append(el('p', 'p-small p-oldpath', 'L’ancien parcours de lecture a été remplacé par ces 100 missions : sa progression n’est pas reprise, le chemin commence à la mission 1 (les sons déjà vus à l’école se règlent dans Réglages).'));
    box.append(el('p', 'p-small', 'Les ateliers de révision s’ouvrent au fil des missions : ' + WORKSHOPS.map(w => `${w.title.toLowerCase()} ${w.after ? `après la mission ${w.after}` : 'dès le début'}`).join(', ') + '.'));
    return box;
  }

  function settings(box) {
    const p = store.profile, s = p.settings;
    const row = (label, input, into = box) => { const r = el('label', 'p-set', `<span>${label}</span>`); r.append(input); into.append(r); return input; };
    const check = (v, fn) => { const i = el('input'); i.type = 'checkbox'; i.checked = v; i.onchange = () => store.update(q => fn(q, i.checked)); return i; };
    if (store.problem) box.append(el('p', 'p-flags', `⚠️ ${esc(PROBLEM[store.problem] || PROBLEM.corrupt)}`));
    notices(box);
    // B1 (alpha): with several children, the settings below are those of the chosen one: say which
    if (store.profiles.length > 1) box.append(el('p', 'p-week-line p-kid-line', `Réglages de l’enfant <span class="p-kid-pic">${kid(p.avatar)}</span> (pour un autre enfant : touchez son animal dans « Enfants » plus bas).`));
    box.append(el('h3', '', 'Jouer ensemble'), el('ul', 'p-list p-coplay', [
      'Asseyez-vous à côté d’elle : c’est elle qui touche l’écran, vous êtes son équipier.',
      'Après une erreur, dites « Pas grave, on réécoute » (le bouton 👂). Le jeu montre la bonne réponse au deuxième essai.',
      'Une mission par jour suffit. Si elle est fatiguée : ⏸ puis 🏠, la mission reprendra au même endroit.'
    ].map(t => `<li>${esc(t)}</li>`).join('')));
    const nextHome = content.missions[store.nextDay() - 1]?.home;
    if (nextHome) box.append(el('p', 'p-small', `<strong>Deux minutes à la maison :</strong> ${esc(nextHome)}`));
    row('Roue des cadeaux de la famille : bonbons, chocolat, 10 minutes de télé ou une pièce, au plus un tour par jour après une mission finie', check(s.wheel === true, (q, v) => { q.settings.wheel = v; }));
    box.append(el('p', 'p-small', 'Désactivée au départ. Les friandises et l’écran promis en récompense peuvent faire lire « pour gagner » plutôt que pour le plaisir : le jeu a déjà ses propres surprises (autocollants, coffres, peluches).'));
    const lim = el('select'); [10, 15, 20, 30].forEach(n => lim.append(new Option(n + ' minutes', n, false, s.limit === n)));
    lim.onchange = () => store.update(q => { q.settings.limit = Number(lim.value); });
    row('Temps de jeu par jour', lim);
    box.append(el('p', 'p-small', 'Ce temps compte les missions, les révisions et les ateliers : quand il est écoulé, Paillette dort jusqu’au lendemain.'));
    // B1 (alpha): one more mission per explicit tap, then the button rests (a double tap gave two); a counter shows
    // how many were granted today
    const grants = () => (store.profile.extraToday || []).filter(k => k === dayKey()).length;
    const extra = el('button', 'p-next', 'Encore une mission aujourd’hui'); extra.type = 'button';
    const extraLine = el('p', 'p-small', ''); extraLine.setAttribute('role', 'status');
    const showGrants = () => { const n = grants(); extraLine.textContent = n ? `Accordé aujourd’hui : ${n} mission${n > 1 ? 's' : ''} de plus (le temps de jeu n’est plus limité aujourd’hui).` : ''; };
    extra.onclick = () => {
      if (extra.disabled) return;
      extra.disabled = true;
      store.update(q => { q.extraToday = [...(q.extraToday || []).filter(k => k === dayKey()), dayKey()]; });
      extra.textContent = 'D’accord !'; showGrants();
    };
    showGrants();
    box.append(extra, extraLine);
    // UX r3 plan, item 7: the test mode is a separate progress (?test): the page reloads into it, so a parent's test
    // never changes her missions, her statistics or her prizes, and the « Mode test » badge always means exactly that
    const testing = /[?&](test|tout)\b/.test(location.search);
    const tst = el('button', 'p-next p-test-switch', testing ? 'Quitter le mode test (retour à sa progression)' : 'Ouvrir le mode test'); tst.type = 'button';
    tst.onclick = () => { const u = new URL(location.href); if (testing) { u.searchParams.delete('test'); u.searchParams.delete('tout'); } else u.searchParams.set('test', ''); location.assign(u.href.replace(/test=(&|$)/, 'test$1')); };
    box.append(el('h3', '', 'Mode test (adultes)'), el('p', 'p-small', 'Pour essayer une mission avant elle : sous-titres, missions dont les voix manquent, tout le chemin ouvert. Le mode test a sa propre progression, séparée de la sienne : rien de ce que vous y faites ne compte pour elle.'), tst);
    box.append(el('h3', '', 'Sons déjà vus à l’école'), el('p', 'p-small', 'Pour ces sons, la mission commence par un petit test : si elle le réussit, l’explication est sautée.'));
    const chips = el('div', 'chips');
    Object.values(content.graphemes).filter(g => g.s && g.day <= 60).sort((a, b) => a.day - b.day).forEach(g => {
      const b = el('button', 'chip' + (s.school.includes(g.g) ? ' on' : ''), esc(g.g)); b.type = 'button';
      b.onclick = () => store.update(q => { const i = q.settings.school.indexOf(g.g); i >= 0 ? q.settings.school.splice(i, 1) : q.settings.school.push(g.g); b.classList.toggle('on'); });
      chips.append(b);
    });
    box.append(chips);
    box.append(el('h3', '', 'Enfants'));
    // drawn animals as on the home screen (B1), the chosen child ringed; adding one says it becomes the chosen child
    const kids = el('div', 'chips p-kids');
    store.profiles.forEach(x => {
      const b = el('button', 'avatar' + (x.id === p.id ? ' on' : ''), kid(x.avatar)); b.type = 'button';
      b.setAttribute('aria-label', x.id === p.id ? 'Enfant choisi' : 'Choisir cet enfant'); b.setAttribute('aria-pressed', String(x.id === p.id));
      b.onclick = () => { store.select(x.id); tab('settings'); };
      kids.append(b);
    });
    const add = el('button', 'chip', '+ ajouter un enfant'); add.type = 'button';
    add.onclick = () => {
      if (!confirm('Ajouter un enfant ? Il aura sa propre progression et deviendra l’enfant choisi (les réglages affichés seront les siens).')) return;
      store.createProfile({ avatar: ['🐻', '🦊', '🐰', '🐼', '🐸'][store.profiles.length % 5] }); tab('settings');
    };
    kids.append(add); box.append(kids);
    if (store.profiles.length > 1) box.append(el('p', 'p-small', 'Chaque enfant a ses missions, ses réglages et ses coffres. Le « Suivi des progrès » du menu principal et la roue des cadeaux sont communs à toute la famille.'));

    const v = voiceState();
    const playable = v.lockedFrom && v.lockedFrom <= 100 ? `Elle peut jouer les missions 1 à ${v.lockedFrom - 1} ; les suivantes s’ouvriront quand leurs voix seront enregistrées (une mise à jour du jeu).` : 'Les voix des 100 missions sont prêtes.';
    box.append(el('h3', '', 'Voix'), el('p', 'p-small', `${playable}${v.texts === false ? ' Le fichier qui vérifie les voix n’a pas pu être lu : rechargez la page avec une connexion.' : ''}`));
    offline(box);
    backup(box);

    const diag = diagnostics(), sound = soundLog();
    box.append(el('h3', '', 'Diagnostic'), el('p', 'p-small', store.persistent ? 'L’enregistrement fonctionne sur cet appareil.' : '⚠️ L’enregistrement ne fonctionne pas sur cet appareil (navigation privée, stockage plein ou progression illisible).'),
      el('p', 'p-small', sound.length ? `${sound.length} problème(s) de son récent(s), le dernier le ${date(sound[sound.length - 1].at)}. Les réponses données sans le son ne comptent pas dans les progrès.` : 'Aucun problème de son enregistré.'),
      el('p', 'p-small', diag.length ? `${diag.length} erreur(s) récente(s) :` : 'Aucune erreur enregistrée.'));
    if (diag.length) box.append(el('pre', 'p-diag', esc(diag.slice(-8).map(d => `${d.at.slice(5, 16)} ${d.screen} ${d.step} ${d.msg}`).join('\n'))));
    const del = el('button', 'p-next danger', 'Effacer la progression de cet enfant'); del.type = 'button';
    del.onclick = () => { if (confirm('Effacer toute la progression de cet enfant ? Une copie reste dans « Sauvegarde » sur cet appareil.')) { store.deleteProfile(p.id); onClose(); } };
    box.append(del);
    box.append(el('p', 'p-small', 'Tout reste sur cet appareil : pas de compte, pas d’envoi de données. Les anciens jeux de Paillette et leur progression ne sont pas modifiés : <a href="index.html">ouvrir les anciens jeux</a>.'));
  }

  /** Offline: the worker, the voices of the missions to come, the storage protection, installing. */
  function offline(box) {
    const sec = el('section', 'p-offline'); box.append(sec);
    sec.append(el('h3', '', 'Jouer sans connexion'));
    const line = el('p', 'p-small'); sec.append(line);
    const WORKER = { ready: 'Hors ligne : prêt. Le parcours s’ouvre et se joue sans connexion.', installing: 'Hors ligne : pas prêt, téléchargement en cours…',
      unsupported: 'Hors ligne : pas prêt (ce navigateur ne peut pas garder le parcours).', off: 'Hors ligne : pas prêt (désactivé pendant une vérification automatique).',
      error: 'Hors ligne : pas prêt. Le téléchargement a échoué : reconnectez-vous, puis rouvrez cette page.', unknown: 'Hors ligne : vérification…' };
    const showWorker = st => {
      line.textContent = WORKER[st.worker] + (st.progress && st.worker === 'installing' ? ` (${Math.round(st.progress.done / st.progress.total * 100)} %)` : '')
        + (st.worker === 'ready' && st.missing ? ` ${st.missing} fichier(s) n’ont pas pu être gardés ; ils le seront à la prochaine connexion.` : '');
      line.dataset.offline = st.worker === 'ready' ? 'ready' : 'not-ready';
    };
    showWorker(offlineState()); cleanup.push(onOfflineChange(showWorker));
    const next = store.nextDay(), upTo = Math.min(100, next + 9);
    const nextFiles = clipFiles(missionNeeds(content, next));
    const aheadKeys = new Set(Object.values(content.prompts));
    content.missions.slice(0, upTo).forEach(m => keysIn(m, aheadKeys));
    const ahead = clipFiles(aheadKeys);
    const allKeys = new Set(Object.values(content.prompts)); content.missions.forEach(m => keysIn(m, allKeys)); Object.values(content.graphemes).forEach(g => g.s && allKeys.add(g.s));
    const all = clipFiles(allKeys);
    const status = el('p', 'p-small', 'Voix gardées sur l’appareil : vérification…'); sec.append(status);
    let alive = true; cleanup.push(() => { alive = false; });
    Promise.all([countKept(nextFiles), countKept(ahead)]).then(([a, b]) => {
      if (!alive) return;
      status.textContent = `Voix gardées sur l’appareil : mission ${next} ${a === nextFiles.length ? 'prête sans connexion' : `: ${a} voix sur ${nextFiles.length}`} ; missions 1 à ${upTo} : ${b} voix sur ${ahead.length}.`;
    });
    const buttons = el('div', 'p-offline-buttons'); sec.append(buttons);
    const progress = el('p', 'p-small', ''); progress.setAttribute('role', 'status'); sec.append(progress);
    const keep = (files, label) => {
      const b = el('button', 'p-next', label); b.type = 'button';
      b.onclick = async () => {
        if (offlineState().worker !== 'ready') { progress.textContent = 'Attendez que le parcours soit gardé sur l’appareil (avec une connexion), puis réessayez.'; return; }
        buttons.querySelectorAll('button').forEach(x => { x.disabled = true; });
        const r = await keepVoices(files, { cancelled: () => !alive, width: 3, onProgress: x => { if (alive) progress.textContent = `Téléchargement des voix : ${x.done + x.failed} / ${x.total}`; } });
        if (!alive) return;
        buttons.querySelectorAll('button').forEach(x => { x.disabled = false; });
        progress.textContent = r.skipped ? 'Le parcours n’est pas encore gardé sur l’appareil : rechargez la page avec une connexion.'
          : r.failed ? `${r.done} voix gardées, ${r.failed} n’ont pas pu être téléchargées : réessayez avec une meilleure connexion.` : `${r.done} voix gardées sur l’appareil.`;
      };
      buttons.append(b);
    };
    keep(ahead, `Garder les voix des missions 1 à ${upTo}`);
    keep(all, 'Garder toutes les voix (environ 45 Mo)');
    const st = el('p', 'p-small', ''); sec.append(st);
    storageState().then(x => {
      if (!alive) return;
      const used = x.usage ? ` (${Math.round(x.usage / 1e6)} Mo utilisés)` : '';
      st.textContent = x.persisted ? `Stockage protégé : le navigateur ne l’effacera pas pour faire de la place${used}.` : `Stockage non protégé${used} : le navigateur peut l’effacer s’il manque de place.`;
      if (!x.persisted && navigator.storage?.persist) {
        const b = el('button', 'p-next secondary', 'Protéger le stockage'); b.type = 'button';
        b.onclick = async () => { b.disabled = true; st.textContent = (await persistStorage()) ? 'Stockage protégé.' : 'Le navigateur a refusé pour l’instant (Safari le décide selon l’usage ; l’installer sur l’écran d’accueil aide).'; };
        sec.append(b);
      }
    });
    if (!installed()) {
      if (apple()) {
        sec.append(el('p', 'p-warn', '⚠️ Sur iPad et iPhone, Safari efface les données d’un site qu’on n’a pas ouvert depuis 7 jours. Pour ne rien perdre : ajoutez le parcours à l’écran d’accueil (bouton Partager, le carré avec une flèche, puis « Sur l’écran d’accueil »), et exportez la progression de temps en temps. L’application de l’écran d’accueil a son propre stockage : exportez ici, puis importez dans l’application.'));
      } else {
        const b = el('button', 'p-next secondary', 'Installer le parcours sur cet appareil'); b.type = 'button';
        const how = el('p', 'p-small', ''); how.hidden = true;
        b.onclick = async () => { if (canPrompt() && await promptInstall()) { b.hidden = true; return; } how.textContent = 'Ouvrez le menu du navigateur, puis choisissez « Installer » ou « Ajouter à l’écran d’accueil ».'; how.hidden = false; };
        sec.append(b, how);
      }
    }
  }

  /** Export, import and the copies kept automatically on this device. */
  function backup(box) {
    const sec = el('section', 'p-backup'); box.append(sec);
    sec.append(el('h3', '', 'Sauvegarde'), el('p', 'p-small', 'Exportez la progression de temps en temps (un petit fichier), pour la garder ou la passer sur un autre appareil.'));
    const msg = el('p', 'p-small', ''); msg.setAttribute('role', 'status');
    const exp = el('button', 'p-next', 'Exporter la progression'); exp.type = 'button';
    exp.onclick = () => download(store.export(), `paillette-progression-${dayKey()}.json`);
    exp.disabled = !store.profile;
    const file = el('input'); file.type = 'file'; file.accept = '.json,application/json'; file.hidden = true; file.id = 'parentImportFile';
    const imp = el('button', 'p-next secondary', 'Importer une sauvegarde'); imp.type = 'button';
    imp.onclick = () => file.click();
    const apply = (result, restored = false) => {
      if (!result.ok) { msg.textContent = '⚠️ ' + result.error; return; }
      msg.textContent = restored
        ? `Copie restaurée (${result.profiles} enfant${result.profiles > 1 ? 's' : ''}). La progression d’avant est gardée dans les copies ci-dessous.`
        : `Progression importée (${result.profiles} enfant${result.profiles > 1 ? 's' : ''}). La progression d’avant est gardée dans les copies ci-dessous.`;
      tab('settings'); const st = $('#parentBody .p-backup [role=status]'); if (st) st.textContent = msg.textContent;
    };
    const download = (text, name) => { const a = el('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.append(a); a.click(); a.remove(); };
    file.onchange = () => {
      const f = file.files?.[0]; if (!f) return;
      const reader = new FileReader();
      reader.onload = () => { if (confirm('Remplacer la progression de cet appareil par celle du fichier ? Une copie de la progression actuelle est gardée.')) apply(store.importText(String(reader.result))); file.value = ''; };
      reader.onerror = () => { msg.textContent = '⚠️ Ce fichier n’a pas pu être lu.'; };
      reader.readAsText(f);
    };
    sec.append(exp, imp, file, msg);
    const copies = store.backups();
    if (copies.length) {
      sec.append(el('p', 'p-small', 'Copies gardées automatiquement sur cet appareil :'));
      const list = el('ul', 'p-list p-backups'); sec.append(list);
      copies.forEach(c => {
        const li = el('li', '', `${date(c.at)} · ${REASON[c.reason] || c.reason}${c.readable ? ` · ${c.missions} mission${c.missions > 1 ? 's' : ''}` : ' · illisible'} `);
        if (c.readable) {
          const b = el('button', 'chip', 'Restaurer'); b.type = 'button';
          b.onclick = () => { if (confirm('Revenir à cette copie ? La progression actuelle est gardée elle aussi.')) apply(store.restore(c.index), true); };
          li.append(b);
        }
        // B1 (alpha): an unreadable copy (or one from a newer version) can be exported as it is, to be repaired or
        // imported later in an updated game
        if (!c.readable || c.reason === 'newer') {
          const x = el('button', 'chip', 'Exporter cette copie'); x.type = 'button';
          x.onclick = () => { const raw = store.backupRaw?.(c.index); if (raw) download(raw, `paillette-copie-${c.reason}-${dayKey(new Date(c.at))}.json`); };
          li.append(x);
        }
        list.append(li);
      });
    }
  }
}

/** The adults' gate (js/parcours/gate.js, shared with « Lire avec un grand » and mission 99) in its own dialog. */
function gate(onPass) {
  const dlg = $('#gateDialog');
  adultGate(dlg.querySelector('.gate-host'), () => { dlg.close(); onPass(); });
  if (!dlg.open) { try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); } }
}
