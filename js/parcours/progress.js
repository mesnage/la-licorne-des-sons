/* « Suivi des progrès » in the parents' area (parent test B, M4: the view went with the old games on 6 Dec). What the
 * game already records, shown plainly: answers per day or week (js/learning/tracker.js, `licorne.suivi.v1`, shared by
 * the family on this device), the chosen child's minutes (missions/revisions/workshops, La roue des trésors, « Avec un
 * grand »: store.js), one row per activity, and a CSV download (semicolons + BOM: opens in Excel and Numbers in French).
 * The pure functions are tested by tools/parcours/progress.test.mjs; the view is built only when the tab is opened. */
import { dayKey, parseDay, weekStart } from '../learning/tracker.js?v=suivi-1';

/** Activity groups, in the order the parents read them (an id the game no longer records goes to « Autres »). */
export const GROUPS = [
  { id: 'mission', label: 'Missions', test: id => id === 'parcours:mission' || /^parcours:C\d+$/.test(id) },
  { id: 'rev', label: 'Révisions', test: id => id === 'parcours:rev' },
  { id: 'atelier', label: 'Ateliers', test: id => id === 'parcours:atelier' },
  { id: 'roue', label: 'La roue des trésors', test: id => id.startsWith('entrainement:') },
  { id: 'grand', label: 'Avec un grand', test: id => id === 'parcours:grand' },
  { id: 'albums', label: 'Albums et histoires du soir', test: id => id.startsWith('parcours:fable-') },
  { id: 'other', label: 'Autres jeux (versions précédentes)', test: () => true }
];
export const groupOf = id => GROUPS.find(g => g.test(id));
/** The three kinds of minutes kept per child (store.js). */
export const MINUTES = [
  { id: 'play', field: 'minutes', label: 'Temps de jeu', csv: 'Temps de jeu (missions, révisions, ateliers)' },
  { id: 'roue', field: 'trainingMinutes', label: 'Roue des trésors', csv: 'Temps · La roue des trésors' },
  { id: 'grand', field: 'grandMinutes', label: 'Avec un grand', csv: 'Temps · Avec un grand (hors écran)' }
];

const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const labelOf = (snap, id) => {
  const l = snap?.labels?.[id]?.label;
  if (l) return l.replace(/^Parcours · /, '').replace(/^./, c => c.toUpperCase());
  return id;
};

/** `count` days or weeks up to today, oldest first: answers right/wrong, games finished, and the child's minutes. */
export function progressBuckets(snap, profile, { now = new Date(), period = 'day', count = period === 'week' ? 12 : 14 } = {}) {
  const buckets = [];
  for (let i = count - 1; i >= 0; i--) {
    const start = period === 'week' ? addDays(weekStart(now), -7 * i) : addDays(now, -i);
    buckets.push({ start: dayKey(start), end: dayKey(period === 'week' ? addDays(start, 6) : start), right: 0, wrong: 0, games: 0, minutes: { play: 0, roue: 0, grand: 0 } });
  }
  const at = new Map(buckets.map((b, i) => [b.start, i]));
  const bucketOf = day => { const d = parseDay(day); return buckets[at.get(dayKey(period === 'week' ? weekStart(d) : d))]; };
  for (const [day, entries] of Object.entries(snap?.days || {})) {
    const b = bucketOf(day); if (!b) continue;
    for (const [id, [r, w, c]] of Object.entries(entries)) { b.right += r; b.wrong += w; if (!id.startsWith('parcours:fable-')) b.games += c; }
  }
  for (const m of MINUTES) {
    for (const [day, v] of Object.entries(profile?.[m.field] || {})) { const b = /^\d{4}-\d{2}-\d{2}$/.test(day) && bucketOf(day); if (b && Number.isFinite(v)) b.minutes[m.id] += v; }
  }
  return buckets;
}

/** One row per activity over all the days kept: answers, success over its last ~60 answers, games finished, last day. */
export function activityRows(snap) {
  const rows = new Map();
  for (const day of Object.keys(snap?.days || {}).sort()) {
    for (const [id, [r, w, c]] of Object.entries(snap.days[day])) {
      const row = rows.get(id) || { id, label: labelOf(snap, id), group: groupOf(id).id, right: 0, wrong: 0, games: 0, last: day, recent: [] };
      row.right += r; row.wrong += w; row.games += c; row.last = day;
      if (r || w) row.recent.push([r, w]);
      rows.set(id, row);
    }
  }
  const order = new Map(GROUPS.map((g, i) => [g.id, i]));
  return [...rows.values()].map(row => {
    let r = 0, t = 0;
    for (let i = row.recent.length - 1; i >= 0 && t < 60; i--) { r += row.recent[i][0]; t += row.recent[i][0] + row.recent[i][1]; }
    const { recent, ...rest } = row; void recent;
    return { ...rest, answers: row.right + row.wrong, recentRate: t ? r / t : null };
  }).sort((a, b) => order.get(a.group) - order.get(b.group) || a.label.localeCompare(b.label, 'fr'));
}

/** Whole minutes as the parents read them (a little play shows as 1, none as 0). */
export const shownMinutes = v => (v > 0 && v < 1 ? 1 : Math.round(v || 0));
const decimal = v => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');

/** One line per day and activity, then one per day and kind of minutes. Semicolons, CRLF and a BOM. */
export function progressCSV(snap, profile) {
  const cell = v => (/[";\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v));
  const lines = [['date', 'groupe', 'activite', 'identifiant', 'reponses_justes', 'reponses_fausses', 'reussite_pourcent', 'parties_terminees', 'minutes']];
  const days = new Set([...Object.keys(snap?.days || {}), ...MINUTES.flatMap(m => Object.keys(profile?.[m.field] || {}))]);
  for (const day of [...days].filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort()) {
    const entries = Object.entries(snap?.days?.[day] || {}).sort(([a], [b]) => GROUPS.indexOf(groupOf(a)) - GROUPS.indexOf(groupOf(b)) || a.localeCompare(b));
    for (const [id, [r, w, c]] of entries) lines.push([day, groupOf(id).label, labelOf(snap, id), id, r, w, r + w ? Math.round(100 * r / (r + w)) : '', c, '']);
    for (const m of MINUTES) {
      const v = profile?.[m.field]?.[day];
      if (Number.isFinite(v) && v > 0) lines.push([day, 'Temps', m.csv, 'temps:' + m.id, '', '', '', '', decimal(v)]);
    }
  }
  return '﻿' + lines.map(l => l.map(cell).join(';')).join('\r\n') + '\r\n';
}

/* ---------- the view (parents' area, tab « Suivi ») ---------- */
const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pct = v => (v === null ? '–' : Math.round(v * 100) + ' %');
const dayFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const shortFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });

async function download(text, name) {
  const blob = new window.Blob([text], { type: 'text/csv;charset=utf-8' });
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
  // an app installed on an iPad or iPhone has no downloads folder: the share sheet instead
  if (standalone && navigator.canShare) {
    try {
      const file = new window.File([blob], name, { type: 'text/csv' });
      if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Suivi des progrès' }); return 'shared'; }
    } catch (e) { if (e?.name === 'AbortError') return 'cancelled'; }
  }
  const a = el('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'saved';
}

/** The « Suivi » tab: `tracker` (may be null: adults' test mode), the chosen child's profile. */
export function progressView(box, { tracker, profile, several = false, now = () => new Date() }) {
  box.append(el('h3', '', 'Suivi des progrès'));
  if (!tracker) { box.append(el('p', 'p-small', 'Le suivi n’est pas tenu dans le mode test (adultes) : il reste celui de sa progression.')); return; }
  const snap = tracker.snapshot();
  box.append(el('p', 'p-small', `Ses réponses (justes du premier coup ou non) dans les missions, les révisions, les ateliers, La roue des trésors et « Avec un grand », et son temps. ${several ? 'Les réponses sont celles de toute la famille sur cet appareil ; le temps est celui de l’enfant choisi.' : 'Tout reste sur cet appareil.'}`));
  let period = 'day';
  const toggle = el('div', 'chips p-prog-period');
  const table = el('div', 'p-prog-days');
  const draw = () => {
    toggle.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.period === period));
    const rows = progressBuckets(snap, profile, { now: now(), period });
    const max = Math.max(1, ...rows.map(r => r.right + r.wrong));
    const name = r => (period === 'week' ? `sem. du ${shortFmt.format(parseDay(r.start))}` : dayFmt.format(parseDay(r.start)));
    const tot = rows.reduce((a, r) => ({ right: a.right + r.right, wrong: a.wrong + r.wrong, play: a.play + r.minutes.play, roue: a.roue + r.minutes.roue, grand: a.grand + r.minutes.grand }), { right: 0, wrong: 0, play: 0, roue: 0, grand: 0 });
    table.innerHTML = `<table class="p-table p-prog-table"><thead><tr><th scope="col">${period === 'week' ? 'Semaine' : 'Jour'}</th><th scope="col">Réponses</th><th scope="col">Jeu</th><th scope="col">Roue</th><th scope="col">Grand</th></tr></thead><tbody>${
      rows.slice().reverse().map(r => `<tr${r.right + r.wrong || r.minutes.play || r.minutes.roue || r.minutes.grand ? '' : ' class="p-prog-empty"'}><th scope="row">${esc(name(r))}</th><td><span class="p-prog-bar" aria-hidden="true"><i class="ok" style="width:${(100 * r.right / max).toFixed(1)}%"></i><i class="no" style="width:${(100 * r.wrong / max).toFixed(1)}%"></i></span>${r.right} · ${r.wrong}</td><td>${shownMinutes(r.minutes.play)} min</td><td>${shownMinutes(r.minutes.roue)} min</td><td>${shownMinutes(r.minutes.grand)} min</td></tr>`).join('')
    }</tbody><tfoot><tr><th scope="row">Total</th><td>${tot.right} · ${tot.wrong}${tot.right + tot.wrong ? ` (${pct(tot.right / (tot.right + tot.wrong))} justes)` : ''}</td><td>${shownMinutes(tot.play)} min</td><td>${shownMinutes(tot.roue)} min</td><td>${shownMinutes(tot.grand)} min</td></tr></tfoot></table>`;
  };
  for (const [id, label] of [['day', '14 derniers jours'], ['week', '12 dernières semaines']]) {
    const b = el('button', 'chip', label); b.type = 'button'; b.dataset.period = id;
    b.onclick = () => { period = id; draw(); };
    toggle.append(b);
  }
  draw();
  box.append(toggle, table, el('p', 'p-small', '<b>Réponses</b> : justes · à revoir (barre verte et orange). <b>Jeu</b> : les missions, les révisions et les ateliers (c’est ce temps que limite le réglage « Temps de jeu par jour »). <b>Roue</b> : La roue des trésors, et <b>Grand</b> : la carte « Avec un grand », comptées à part, sans limite.'));

  const acts = activityRows(snap);
  box.append(el('h3', '', 'Par activité'));
  if (!acts.length) box.append(el('p', 'p-small', 'Pas encore de réponse enregistrée.'));
  else {
    const groups = new Map(GROUPS.map(g => [g.id, g.label]));
    box.append(el('div', 'p-prog-acts', `<table class="p-table p-prog-table"><thead><tr><th scope="col">Activité</th><th scope="col">Réponses</th><th scope="col">Réussite récente</th><th scope="col">Parties finies</th><th scope="col">Dernière fois</th></tr></thead><tbody>${
      acts.map(a => `<tr data-activity="${esc(a.id)}"><th scope="row">${esc(a.group === 'roue' || a.group === 'other' ? a.label : groups.get(a.group))}</th><td>${a.answers}</td><td>${pct(a.recentRate)}</td><td>${a.games}</td><td>${esc(shortFmt.format(parseDay(a.last)))}</td></tr>`).join('')
    }</tbody></table>`), el('p', 'p-small', 'Réussite récente : ses 60 dernières réponses environ dans cette activité. Un repère pour en parler avec elle, pas une note.'));
  }
  const msg = el('p', 'p-small', ''); msg.setAttribute('role', 'status');
  const csv = el('button', 'p-next secondary p-prog-csv', 'Télécharger le tableau (CSV)'); csv.type = 'button';
  csv.onclick = async () => {
    const r = await download(progressCSV(tracker.snapshot(), profile), `paillette-suivi-${dayKey(now())}.csv`);
    msg.textContent = r === 'shared' ? 'Tableau partagé.' : r === 'cancelled' ? '' : 'Tableau téléchargé : il s’ouvre dans Excel ou Numbers.';
  };
  box.append(csv, msg);
}
