/* Parent area: behind a small arithmetic gate. Plain French, no jargon. */
import { status, accuracy } from './mastery.js';
import { dayKey } from './store.js';
import { coverage } from './voice.js';
import { diagnostics } from './diag.js';

const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const STATUS_FR = { nouveau: 'pas encore vu', 'découvert': 'découvert', 'en cours': 'en cours', acquis: 'acquis', 'à revoir': 'à revoir' };

export function openParent({ content, store, onClose }) {
  gate(() => {
    document.querySelectorAll('[data-screen]').forEach(s => { s.hidden = s.id !== 'screenParent'; });
    tab('week');
    document.querySelectorAll('[data-ptab]').forEach(b => { b.onclick = () => tab(b.dataset.ptab); });
    $('#parentClose').onclick = onClose;
  });

  function tab(name) {
    document.querySelectorAll('[data-ptab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.ptab === name)));
    const box = $('#parentBody'); box.replaceChildren();
    ({ week, sounds, home, settings })[name](box);
  }

  function week(box) {
    const p = store.profile, now = Date.now(), weekAgo = now - 7 * 864e5;
    const done = Object.entries(p.done).filter(([, v]) => !v.placed && v.at >= weekAgo).map(([d]) => Number(d));
    const newSounds = done.map(d => content.missions[d - 1]).filter(m => m.kind === 'NEW').map(m => content.graphemes[m.new]?.g || m.new);
    const words = new Set(done.flatMap(d => content.missions[d - 1].words.map(w => w.t)));
    const weak = Object.entries(p.skills).filter(([, s]) => status(s) === 'à revoir').map(([k]) => content.graphemes[k]?.g || k);
    box.append(el('p', 'p-week-line', `<strong>Cette semaine :</strong> ${done.length} mission${done.length > 1 ? 's' : ''}, ${newSounds.length} nouveau${newSounds.length > 1 ? 'x' : ''} son${newSounds.length > 1 ? 's' : ''}${newSounds.length ? ' (' + newSounds.map(esc).join(', ') + ')' : ''}, ${words.size} mots lus${weak.length ? `, à revoir : ${weak.map(esc).join(', ')}` : ''}.`));
    const bars = el('div', 'p-wbars');
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i * 864e5), k = dayKey(d), m = p.minutes[k] || 0;
      bars.append(el('div', 'p-wbar', `<i style="height:${Math.min(100, m / 20 * 100)}%"></i><small>${d.toLocaleDateString('fr-FR', { weekday: 'short' })}</small><b>${Math.round(m)} min</b>`));
    }
    box.append(el('h3', '', 'Minutes de jeu'), bars);
    const next = store.nextDay();
    box.append(el('p', '', `Prochaine mission : <strong>${next} · ${esc(content.missions[next - 1].title)}</strong>`));
    if (p.flags.length) box.append(el('div', 'p-flags', p.flags.slice(-3).map(f => `<p>⚠️ ${esc(f.text)}</p>`).join('')));
    const adult = p.adult.slice(-1)[0];
    if (adult) box.append(el('p', '', `Dernière lecture à voix haute avec un adulte : ${adult.items.filter(x => x.ok).length} / ${adult.items.length} bien lus (mission ${adult.day}).`));
    box.append(el('p', 'p-small', 'Le jeu ne peut pas savoir si votre enfant lit à voix haute : il vérifie seulement ses choix. La lecture à voix haute avec vous (« Avec un grand ») est la meilleure preuve.'));
  }

  /** Median time of first-try correct answers on quick formats (letter->sound, word->picture): information only. */
  function speed(skill) {
    const ms = store.profile.log.filter(x => x.ok && !x.assisted && x.ms && (x.fmt === 'F1' || x.fmt === 'F4') && x.skills?.includes(skill)).slice(-12).map(x => x.ms).sort((a, b) => a - b);
    if (ms.length < 3) return '';
    return (ms[ms.length >> 1] / 1000).toFixed(1).replace('.', ',') + ' s';
  }

  function sounds(box) {
    const p = store.profile;
    box.append(el('p', 'p-small', 'Chaque son est coloré selon ce que votre enfant montre dans le jeu : <span class="lg nouveau">pas encore vu</span> <span class="lg découvert">découvert</span> <span class="lg en">en cours</span> <span class="lg acquis">acquis</span> <span class="lg revoir">à revoir</span>. « Acquis » veut dire : presque toujours juste du premier coup, sur au moins trois jours. Le temps (en secondes) est la réponse typique quand c’est juste : il baisse quand la lecture devient automatique. Il n’y a jamais de chronomètre pour l’enfant.'));
    const grid = el('div', 'p-sound-grid');
    Object.values(content.graphemes).sort((a, b) => a.day - b.day).forEach(g => {
      const s = p.skills[g.skill], st = status(s);
      const cls = { nouveau: 'nouveau', 'découvert': 'découvert', 'en cours': 'en', acquis: 'acquis', 'à revoir': 'revoir' }[st];
      const acc = accuracy(s), sp = speed(g.skill);
      grid.append(el('div', 'p-sound ' + cls, `<b>${esc(g.g)}</b><small>${STATUS_FR[st]}</small>${acc !== null ? `<small class="n">${Math.round(acc * 100)} %${sp ? ' · ' + sp : ''}</small>` : ''}`));
    });
    box.append(grid);
    const conf = [['u', 'ou'], ['b', 'd'], ['on', 'an']].map(([a, b]) => {
      const rows = p.log.filter(x => x.skills?.includes(a) || x.skills?.includes(b));
      const ok = rows.filter(x => x.ok).length;
      return rows.length ? `${a} / ${b} : ${ok} / ${rows.length} réponses justes` : null;
    }).filter(Boolean);
    if (conf.length) box.append(el('h3', '', 'Sons qui se ressemblent'), el('p', '', conf.join('<br>')));
  }

  function home(box) {
    const p = store.profile, next = store.nextDay();
    const recent = Object.entries(p.done).filter(([, v]) => !v.placed).sort((a, b) => b[1].at - a[1].at).slice(0, 3).map(([d]) => Number(d));
    box.append(el('h3', '', 'Deux minutes à la maison'));
    [next, ...recent].forEach(d => box.append(el('p', '', `<strong>Mission ${d}</strong> · ${esc(content.missions[d - 1].home)}`)));
    box.append(el('h3', '', 'Pourquoi des « mots de licorne » ?'),
      el('p', '', 'Ce sont des mots inventés. Comme votre enfant ne les a jamais vus, il ne peut pas les deviner ni les reconnaître par cœur : il doit vraiment lire les sons. C’est la meilleure façon de vérifier qu’il sait déchiffrer.'));
    box.append(el('h3', '', 'Les livres'), el('p', '', 'Les livres débloqués s’impriment depuis l’étagère (bouton « Imprimer »). Lisez-les le soir : votre enfant lit les phrases, vous lisez le reste.'));
  }

  function settings(box) {
    const p = store.profile, s = p.settings;
    const row = (label, input) => { const r = el('label', 'p-set', `<span>${label}</span>`); r.append(input); box.append(r); return input; };
    const check = (v, fn) => { const i = el('input'); i.type = 'checkbox'; i.checked = v; i.onchange = () => store.update(q => fn(q, i.checked)); return i; };
    row('Roue des cadeaux (un tour par mission finie, au plus un par jour)', check(s.wheel, (q, v) => { q.settings.wheel = v; }));
    const lim = el('select'); [10, 15, 20, 30].forEach(n => lim.append(new Option(n + ' minutes', n, false, s.limit === n)));
    lim.onchange = () => store.update(q => { q.settings.limit = Number(lim.value); });
    row('Temps de jeu par jour', lim);
    row('Mode test : sous-titres des voix pas encore générées', check(s.captions !== false, (q, v) => { q.settings.captions = v; }));
    const extra = el('button', 'p-next', 'Encore une mission aujourd’hui'); extra.type = 'button';
    extra.onclick = () => { store.update(q => { q.extraToday = [dayKey()]; }); extra.textContent = 'D’accord !'; };
    box.append(extra);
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
    const all = content.missions.flatMap(m => [m.titleAudio, m.narr.a, m.q.a, ...m.words.map(w => w.a), ...m.pseudo.map(w => w.a), ...m.story.map(x => x.a)]);
    const cov = coverage(all);
    box.append(el('h3', '', 'Voix'), el('p', 'p-small', `${cov.total - cov.missing.length} / ${cov.total} voix principales disponibles. Les voix manquantes se génèrent avec <code>python3 tools/parcours/voice_build.py --generate</code>.`));
    // what went wrong recently, to send with a bug report (nothing leaves the device by itself)
    const diag = diagnostics();
    box.append(el('h3', '', 'Diagnostic'), el('p', 'p-small', store.persistent ? 'L’enregistrement fonctionne sur cet appareil.' : '⚠️ L’enregistrement ne fonctionne pas sur cet appareil (navigation privée ou stockage plein).'),
      el('p', 'p-small', diag.length ? `${diag.length} erreur(s) récente(s) :` : 'Aucune erreur enregistrée.'));
    if (diag.length) box.append(el('pre', 'p-diag', esc(diag.slice(-8).map(d => `${d.at.slice(5, 16)} ${d.screen} ${d.step} ${d.msg}`).join('\n'))));
    const exp = el('button', 'p-next', 'Exporter la progression'); exp.type = 'button';
    exp.onclick = () => { const a = el('a'); a.href = URL.createObjectURL(new Blob([store.export()], { type: 'application/json' })); a.download = 'paillette-progression.json'; a.click(); };
    const del = el('button', 'p-next danger', 'Effacer la progression de cet enfant'); del.type = 'button';
    del.onclick = () => { if (confirm('Effacer toute la progression de cet enfant ? Cette action est définitive.')) { store.deleteProfile(p.id); onClose(); } };
    box.append(exp, del);
    box.append(el('p', 'p-small', 'Tout reste sur cet appareil : pas de compte, pas d’envoi de données. Les anciens jeux de Paillette et leur progression ne sont pas modifiés : <a href="index.html">ouvrir les anciens jeux</a>.'));
  }
}

function gate(onPass) {
  const dlg = $('#gateDialog');
  const a = 3 + Math.floor(Math.random() * 6), b = 2 + Math.floor(Math.random() * 7), sum = a + b;
  dlg.querySelector('.gate-q').textContent = `Pour les grands : combien font ${a} + ${b} ?`;
  const opts = [sum, sum + 1, sum - 2].sort(() => Math.random() - 0.5);
  const row = dlg.querySelector('.gate-a'); row.replaceChildren();
  opts.forEach(n => { const btn = el('button', 'p-next', String(n)); btn.type = 'button'; btn.onclick = () => { dlg.close(); if (n === sum) onPass(); }; row.append(btn); });
  dlg.showModal();
}
