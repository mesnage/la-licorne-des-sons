/* Parent area, behind a gate a pre-reader cannot pass by tapping. Plain French, no internal keys, no developer
 * commands: what the child really did (first answers, reading apart from listening), one concrete action for the
 * week, how to play together, and the device side (voices kept offline, backups, import). */
import { dayKey } from './store.js';
import { clipFiles } from './voice.js';
import { diagnostics, soundLog } from './diag.js';
import { keysIn, missionNeeds } from './voicecheck.js';
import { FAMILIES, missionRows, confusions, wordMistakes, soundRows, weekSummary, weeklyAction } from './insights.js';
import { adultGate } from './gate.js';
import { offlineState, onOfflineChange, keepVoices, countKept, persistStorage, storageState, installed, apple, canPrompt, promptInstall } from './offline.js';

const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const STATUS_FR = { nouveau: 'pas encore vu', 'découvert': 'découvert', 'en cours': 'en cours', acquis: 'acquis', 'à revoir': 'à revoir' };
const STATUS_CLS = { nouveau: 'nouveau', 'découvert': 'découvert', 'en cours': 'en', acquis: 'acquis', 'à revoir': 'revoir' };
const date = at => new Date(at).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const score = t => (t.total ? `${t.ok} / ${t.total}` : '—');
const PROBLEM = {
  corrupt: 'La progression enregistrée sur cet appareil était illisible. Une copie a été gardée : essayez « Restaurer » dans Sauvegarde ci-dessous, ou importez une exportation.',
  newer: 'La progression a été enregistrée par une version plus récente du jeu. Une copie a été gardée : mettez le jeu à jour (rechargez la page avec une connexion), puis restaurez-la.',
  'backup-failed': 'La progression enregistrée est illisible et l’appareil manque de place pour en garder une copie : elle n’est pas modifiée. Libérez de la place, puis rechargez la page.'
};
const REASON = { corrupt: 'données illisibles', newer: 'version plus récente', migration: 'avant une mise à jour', import: 'avant un import', delete: 'avant un effacement', daily: 'copie du jour' };

export function openParent({ content, store, onClose, show, voiceState = () => ({}) }) {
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
    if (!store.profile) return;
    ({ week, sounds, home, settings })[name](box);
  }

  function week(box) {
    const p = store.profile, now = Date.now();
    if (store.problem) box.append(el('p', 'p-flags', `⚠️ ${esc(PROBLEM[store.problem] || PROBLEM.corrupt)}`));
    const w = weekSummary(content, p, now);
    const action = weeklyAction(content, p, now);
    box.append(el('div', 'p-action', `<h3>À faire cette semaine</h3><p>${esc(action.text)}</p>`));
    box.append(el('p', 'p-week-line', `<strong>Cette semaine :</strong> ${w.missions} mission${w.missions > 1 ? 's' : ''} terminée${w.missions > 1 ? 's' : ''}, ${w.days} jour${w.days > 1 ? 's' : ''} de jeu${w.newSounds.length ? `, nouveaux sons : ${w.newSounds.map(esc).join(', ')}` : ''}.`));
    const rows = FAMILIES.map(f => { const t = w.tally[f.id]; return `<tr><th scope="row">${esc(f.label)}</th><td>${score(t)}</td><td>${t.helped ? t.helped + ' avec aide' : ''}</td></tr>`; }).join('');
    box.append(el('h3', '', 'Justes du premier coup, cette semaine'),
      el('table', 'p-table', `<tbody>${rows}</tbody>`),
      el('p', 'p-small', 'Seule la première réponse de chaque question compte. Une réponse donnée après l’ampoule ou la main qui montre compte « avec aide ». L’écoute ne demande pas de lire : elle est comptée à part.'));
    const bars = el('div', 'p-wbars');
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i * 864e5), k = dayKey(d), m = p.minutes[k] || 0;
      bars.append(el('div', 'p-wbar', `<i style="height:${Math.min(100, m / 20 * 100)}%"></i><small>${d.toLocaleDateString('fr-FR', { weekday: 'short' })}</small><b>${Math.round(m)} min</b>`));
    }
    box.append(el('h3', '', 'Minutes de jeu (pauses non comptées)'), bars);
    const next = store.nextDay(), lock = voiceState().lockedFrom;
    box.append(el('p', '', `Prochaine mission : <strong>${next} · ${esc(content.missions[next - 1].title)}</strong>${lock && next >= lock ? ' — ses voix ne sont pas encore enregistrées : elle s’ouvrira avec une prochaine mise à jour du jeu.' : ''}`));
    const done = missionRows(content, p).slice(0, 8);
    if (done.length) {
      box.append(el('h3', '', 'Dernières missions'), el('table', 'p-table', `<thead><tr><th>Mission</th><th>Jour</th><th>Du premier coup</th></tr></thead><tbody>${done.map(r =>
        `<tr><th scope="row">${r.day} · ${esc(r.title)}</th><td>${date(r.at)}</td><td>${r.scored ? `${r.firstOk} / ${r.scored}` : '—'}${r.replays ? ` (rejouée ${r.replays} fois)` : ''}</td></tr>`).join('')}</tbody>`));
    }
    const flags = (p.flags || []).slice(-3);
    if (flags.length) box.append(el('div', 'p-flags', flags.map(f => `<p>ℹ️ ${esc(f.text)}</p>`).join('')));
    const adult = (p.adult || []).slice(-5).reverse();
    if (adult.length) {
      box.append(el('h3', '', 'Lecture à voix haute avec un adulte'),
        el('ul', 'p-list', adult.map(a => `<li>${date(a.at)}${a.day ? ` · mission ${a.day}` : ''} : ${a.items.filter(x => x.ok).length} / ${a.items.length} bien lus</li>`).join('')));
    }
    box.append(el('p', 'p-small', 'Le jeu ne peut pas savoir si votre enfant lit à voix haute : il voit seulement ses choix. La lecture à voix haute avec vous (« Avec un grand ») reste la meilleure preuve.'));
  }

  function sounds(box) {
    const p = store.profile;
    box.append(el('p', 'p-small', 'Chaque son est coloré selon ce que votre enfant montre dans le jeu : <span class="lg nouveau">pas encore vu</span> <span class="lg découvert">découvert</span> <span class="lg en">en cours</span> <span class="lg acquis">acquis</span> <span class="lg revoir">à revoir</span>. « Acquis » veut dire : presque toujours juste du premier coup, dans au moins trois séances différentes. Le chiffre est le score du premier coup au jeu des lettres (entendre le son, trouver la lettre), le seul jeu qui teste ce son tout seul. Il n’y a jamais de chronomètre.'));
    const grid = el('div', 'p-sound-grid');
    soundRows(content, p).forEach(r => {
      const special = r.label !== `« ${r.g} »`;
      grid.append(el('div', 'p-sound ' + STATUS_CLS[r.status], `<b>${esc(r.g)}</b>${special ? `<small class="p-sound-name">${esc(r.label)}</small>` : ''}<small>${STATUS_FR[r.status]}</small>${r.total ? `<small class="n">${r.ok} / ${r.total}</small>` : ''}`));
    });
    box.append(grid);
    const conf = confusions(p.log).slice(0, 5);
    box.append(el('h3', '', 'Lettres qu’il confond'), el('p', '', conf.length
      ? conf.map(c => `« ${esc(c.a)} » et « ${esc(c.b)} » : confondus ${c.confused} fois sur ${c.together} où les deux étaient proposés`).join('<br>')
      : 'Aucune confusion vue pour l’instant (les jeux de lettres le montrent quand deux lettres sont proposées ensemble).'));
    const mistakes = wordMistakes(p.log);
    if (mistakes.length) {
      box.append(el('h3', '', 'Dernières erreurs de lecture'), el('ul', 'p-list', mistakes.map(m =>
        `<li>« ${esc(m.written)} » : ${m.fmt === 'F4' ? 'a touché l’image de' : 'a choisi la voix qui dit'} « ${esc(m.chose)} »</li>`).join('')),
      el('p', 'p-small', 'Relisez ensemble le mot en touchant chaque son, puis le mot entier. Une erreur est normale : c’est en se trompant qu’on apprend.'));
    }
  }

  function home(box) {
    const p = store.profile, next = store.nextDay();
    box.append(el('h3', '', 'Jouer ensemble'), el('ul', 'p-list p-coplay', [
      'Asseyez-vous à côté de votre enfant. C’est lui qui touche l’écran ; vous êtes son équipier, pas son examinateur.',
      'Laissez la voix poser la question et attendez qu’il réponde, sans souffler. S’il hésite, proposez : « On réécoute ? » (le bouton 👂).',
      'Après une erreur, dites simplement « Pas grave, on réécoute ». Jamais « non, c’est faux » : le jeu montre la bonne réponse au deuxième essai.',
      'Félicitez l’effort (« tu as bien écouté chaque son »), pas la vitesse.',
      'Une mission par jour suffit. S’il est fatigué, arrêtez avec ⏸ puis 🏠 : la mission reprendra exactement où elle s’était arrêtée.',
      'Si un écran montre un haut-parleur barré, le son ne marche pas : vérifiez le volume et le bouton silencieux, puis touchez la flèche.'
    ].map(t => `<li>${esc(t)}</li>`).join('')));
    const recent = Object.entries(p.done).filter(([, v]) => !v.placed).sort((a, b) => b[1].at - a[1].at).slice(0, 3).map(([d]) => Number(d));
    box.append(el('h3', '', 'Deux minutes à la maison'));
    [...new Set([next, ...recent])].forEach(d => box.append(el('p', '', `<strong>Mission ${d}</strong> · ${esc(content.missions[d - 1].home)}`)));
    box.append(el('h3', '', 'Pourquoi des « mots de licorne » ?'),
      el('p', '', 'Ce sont des mots inventés. Comme votre enfant ne les a jamais vus, il ne peut pas les deviner ni les reconnaître par cœur : il doit vraiment lire les sons. C’est la meilleure façon de vérifier qu’il sait déchiffrer.'));
    box.append(el('h3', '', 'Les livres'), el('p', '', 'Les livres débloqués s’impriment depuis l’étagère (bouton « Imprimer »). Lisez-les le soir : votre enfant lit les phrases, vous lisez le reste.'));
  }

  function settings(box) {
    const p = store.profile, s = p.settings;
    const row = (label, input, into = box) => { const r = el('label', 'p-set', `<span>${label}</span>`); r.append(input); into.append(r); return input; };
    const check = (v, fn) => { const i = el('input'); i.type = 'checkbox'; i.checked = v; i.onchange = () => store.update(q => fn(q, i.checked)); return i; };
    if (store.problem) box.append(el('p', 'p-flags', `⚠️ ${esc(PROBLEM[store.problem] || PROBLEM.corrupt)}`));
    row('Roue des cadeaux de la famille : bonbons, chocolat, 10 minutes de télé ou une pièce, au plus un tour par jour après une mission finie', check(s.wheel === true, (q, v) => { q.settings.wheel = v; }));
    box.append(el('p', 'p-small', 'Désactivée au départ. Les friandises et l’écran promis en récompense peuvent faire lire « pour gagner » plutôt que pour le plaisir : le jeu a déjà ses propres surprises (autocollants, coffres, peluches).'));
    const lim = el('select'); [10, 15, 20, 30].forEach(n => lim.append(new Option(n + ' minutes', n, false, s.limit === n)));
    lim.onchange = () => store.update(q => { q.settings.limit = Number(lim.value); });
    row('Temps de jeu par jour', lim);
    const extra = el('button', 'p-next', 'Encore une mission aujourd’hui'); extra.type = 'button';
    extra.onclick = () => { store.update(q => { q.extraToday = [dayKey()]; }); extra.textContent = 'D’accord !'; };
    box.append(extra);
    row('Mode test, pour les adultes seulement : sous-titres et missions dont les voix ne sont pas encore enregistrées', check(s.captions === true, (q, v) => { q.settings.captions = v; }));
    box.append(el('h3', '', 'Sons déjà vus à l’école'), el('p', 'p-small', 'Pour ces sons, la mission commence par un petit test : s’il est réussi, l’explication est sautée.'));
    const chips = el('div', 'chips');
    Object.values(content.graphemes).filter(g => g.s && g.day <= 60).sort((a, b) => a.day - b.day).forEach(g => {
      const b = el('button', 'chip' + (s.school.includes(g.g) ? ' on' : ''), esc(g.g)); b.type = 'button';
      b.onclick = () => store.update(q => { const i = q.settings.school.indexOf(g.g); i >= 0 ? q.settings.school.splice(i, 1) : q.settings.school.push(g.g); b.classList.toggle('on'); });
      chips.append(b);
    });
    box.append(chips);
    box.append(el('h3', '', 'Enfants'));
    const kids = el('div', 'chips');
    store.profiles.forEach(x => { const b = el('button', 'avatar' + (x.id === p.id ? ' on' : ''), x.avatar); b.type = 'button'; b.onclick = () => { store.select(x.id); tab('settings'); }; kids.append(b); });
    const add = el('button', 'chip', '+ ajouter un enfant'); add.type = 'button';
    add.onclick = () => { store.createProfile({ avatar: ['🐻', '🦊', '🐰', '🐼', '🐸'][store.profiles.length % 5] }); tab('settings'); };
    kids.append(add); box.append(kids);

    const v = voiceState();
    const playable = v.lockedFrom && v.lockedFrom <= 100 ? `Votre enfant peut jouer les missions 1 à ${v.lockedFrom - 1} ; les suivantes s’ouvriront quand leurs voix seront enregistrées (une mise à jour du jeu).` : 'Les voix des 100 missions sont prêtes.';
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
    const WORKER = { ready: 'Le parcours est gardé sur cet appareil : il s’ouvre et se joue sans connexion.', installing: 'Le parcours se télécharge pour jouer sans connexion…',
      unsupported: 'Ce navigateur ne peut pas garder le parcours pour jouer sans connexion.', off: 'Jeu sans connexion désactivé (vérification automatique).',
      error: 'Le téléchargement pour jouer sans connexion a échoué : reconnectez-vous, puis rouvrez cette page.', unknown: 'Vérification…' };
    const showWorker = st => { line.textContent = WORKER[st.worker] + (st.progress && st.worker === 'installing' ? ` (${Math.round(st.progress.done / st.progress.total * 100)} %)` : ''); };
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
    exp.onclick = () => { const a = el('a'); a.href = URL.createObjectURL(new Blob([store.export()], { type: 'application/json' })); a.download = `paillette-progression-${dayKey()}.json`; document.body.append(a); a.click(); a.remove(); };
    const file = el('input'); file.type = 'file'; file.accept = '.json,application/json'; file.hidden = true; file.id = 'parentImportFile';
    const imp = el('button', 'p-next secondary', 'Importer une sauvegarde'); imp.type = 'button';
    imp.onclick = () => file.click();
    const apply = (result) => {
      if (!result.ok) { msg.textContent = '⚠️ ' + result.error; return; }
      msg.textContent = `Progression importée (${result.profiles} enfant${result.profiles > 1 ? 's' : ''}). La progression d’avant est gardée dans les copies ci-dessous.`;
      tab('settings'); $('#parentBody .p-backup [role=status]').textContent = msg.textContent;
    };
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
          b.onclick = () => { if (confirm('Revenir à cette copie ? La progression actuelle est gardée elle aussi.')) apply(store.restore(c.index)); };
          li.append(b);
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
