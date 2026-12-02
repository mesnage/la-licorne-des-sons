/* What the parents' area shows, computed from the saved progress. Pure functions (Node tests).
 * Plain French for a busy parent: no internal keys, only what the child really did. Only first answers count;
 * listening games are shown apart (they do not ask her to read); answers given with help are counted as helped. */
import { status } from './mastery.js';

const GRAPHEME_NAMES = {
  e_schwa: '« e » comme dans « le »', e_silent: '« e » muet en fin de mot (lune)', e_closed: '« e » qui se dit « è » (mer, sel)',
  CL1: 'deux consonnes collées : pl, pr, tr, fl, fr, vr', CL2: 'consonnes collées : bl, br, cl, cr, dr', CL3: 'consonnes collées : gl, gr',
  silent_final: 'lettre muette en fin de mot (loup)', double: 'lettres doubles (pomme, balle)', s_z: '« s » qui se dit « z » (rose)',
  ss: '« ss » (poisson)', c_soft: '« c » qui se dit « s » (ciel)', 'ç': '« ç » (garçon)', g_soft: '« g » qui se dit « j » (girafe)',
  er_final: '« er » en fin de mot (rocher)', ez_final: '« ez » en fin de mot (nez)', m_nasal: '« am, em, om, im » (jambe, pompe)',
  ent_verb: '« ent » muet des verbes (ils chantent)', ill: '« ill » (fille)', ille: '« ille » (fille)', ail: '« ail » (paille)', eil: '« eil » (soleil)', euil: '« euil » (feuille)', ouil: '« ouil » (grenouille)', ien: '« ien » (chien)', oin: '« oin » (coin)'
};
const OTHER_NAMES = { PA: 'écouter les sons des mots', ENCODE: 'écrire des mots', SENT: 'lire des phrases', VOCAB: 'mots du jour',
  ORAL: 'comprendre une histoire écoutée', UNKNOWN: 'autres lettres' };

/** Human label of a skill key (« ch », « e muet en fin de mot (lune) », « petit mot « le » »). */
export function skillLabel(content, key) {
  if (!key) return '';
  if (GRAPHEME_NAMES[key]) return GRAPHEME_NAMES[key];
  if (OTHER_NAMES[key]) return OTHER_NAMES[key];
  if (key.startsWith('FW:')) return `petit mot « ${key.slice(3)} »`;
  const g = Object.values(content?.graphemes || {}).find(x => x.skill === key);
  return `« ${g?.g || key} »`;
}

/* ---------- what she did ---------- */
export const FAMILIES = [
  { id: 'letters', label: 'Lettres et sons', fmts: ['F1'], read: true },
  { id: 'words', label: 'Mots lus', fmts: ['F4', 'F5', 'F7', 'F9'], read: true },
  { id: 'sentences', label: 'Phrases lues', fmts: ['F8', 'F8P'], read: true },
  { id: 'writing', label: 'Mots écrits avec les lettres', fmts: ['F6'], read: true },
  { id: 'listening', label: 'Écoute (sans lire)', fmts: ['F2', 'STORY', 'VOCABR'], read: false }
];
const familyOf = fmt => FAMILIES.find(f => f.fmts.includes(fmt));

/** First answers since `since` per family: {ok (right first time, alone), helped, total}. */
export function tally(log = [], since = 0) {
  const out = Object.fromEntries(FAMILIES.map(f => [f.id, { ok: 0, helped: 0, total: 0 }]));
  for (const x of log) {
    if (x.at < since) continue;
    const f = familyOf(x.fmt); if (!f) continue;
    const t = out[f.id]; t.total++;
    if (x.assisted) t.helped++; else if (x.ok) t.ok++;
  }
  return out;
}

/** Finished missions, newest first, with the first-try score of the first play. */
export function missionRows(content, p) {
  return Object.entries(p.done || {}).filter(([, v]) => !v.placed).map(([d, v]) => ({
    day: Number(d), title: content.missions[Number(d) - 1]?.title || '', at: v.at, firstOk: v.firstOk ?? null, scored: v.scored ?? null, replays: v.replays || 0
  })).sort((a, b) => b.at - a.at);
}

/** Letters she mixes up: in letter games, how often she chose one when the other was asked, out of the times both
 * were offered together. Only pairs that were really confused. */
export function confusions(log = []) {
  const pairs = new Map();
  for (const x of log) {
    if (x.fmt !== 'F1' || !x.o || !x.t || x.assisted) continue;
    for (const other of x.o) {
      if (other === x.t) continue;
      const key = [x.t, other].sort().join('|');
      const e = pairs.get(key) || { a: key.split('|')[0], b: key.split('|')[1], together: 0, confused: 0 };
      e.together++;
      if (x.c === other) e.confused++;
      pairs.set(key, e);
    }
  }
  return [...pairs.values()].filter(e => e.confused > 0).sort((x, y) => y.confused / y.together - x.confused / x.together || y.confused - x.confused);
}

/** The last reading mistakes on words: the word written and what she chose instead. */
export function wordMistakes(log = [], n = 6) {
  return log.filter(x => ['F4', 'F5', 'F7'].includes(x.fmt) && !x.ok && x.t && x.c && x.c !== x.t).slice(-n).reverse()
    .map(x => ({ written: x.t, chose: x.c, fmt: x.fmt, at: x.at }));
}

/** Per sound: label, status and the first-try score in the letter game (the one game that tests that sound alone). */
export function soundRows(content, p) {
  return Object.values(content.graphemes).sort((a, b) => a.day - b.day).map(g => {
    const own = (p.log || []).filter(x => x.fmt === 'F1' && !x.assisted && (x.t ? x.t === g.g : x.skills?.length === 1 && x.skills[0] === g.skill));
    return { g: g.g, skill: g.skill, day: g.day, label: skillLabel(content, g.skill), status: status(p.skills?.[g.skill]), ok: own.filter(x => x.ok).length, total: own.length };
  });
}

const DAY = 864e5;
export function weekSummary(content, p, now = Date.now()) {
  const since = now - 7 * DAY;
  const firstPlays = missionRows(content, p).filter(r => r.at >= since);
  const newSounds = firstPlays.map(r => content.missions[r.day - 1]).filter(m => m?.kind === 'NEW' && m.new).map(m => skillLabel(content, m.new));
  const days = Object.entries(p.minutes || {}).filter(([k, m]) => m > 0 && new Date(k + 'T12:00:00').getTime() >= since - DAY / 2).length;
  return { missions: firstPlays.length, days, newSounds, tally: tally(p.log, since) };
}

/** One concrete thing to do this week, from what the game saw. {text} */
export function weeklyAction(content, p, now = Date.now()) {
  const done = missionRows(content, p);
  if (!done.length) return { kind: 'start', text: 'Faites la première mission ensemble : asseyez-vous à côté d’elle, laissez-la toucher l’écran et écouter la voix. Une mission dure quelques minutes.' };
  const fragile = (p.flags || []).filter(f => f.skill && now - f.at < 14 * DAY).pop();
  if (fragile) return { kind: 'fragile', text: fragile.text };
  const conf = confusions(p.log).find(c => c.confused >= 2 && c.confused / c.together >= 0.3);
  if (conf) {
    return { kind: 'confusion', text: `Elle confond encore « ${conf.a} » et « ${conf.b} » (${conf.confused} fois sur ${conf.together}). Cette semaine, deux minutes par jour : écrivez « ${conf.a} » et « ${conf.b} » sur deux papiers, dites un mot qui commence par l’un des deux sons, et laissez-la montrer le bon papier. Félicitez-la quand elle écoute bien, même si elle se trompe.` };
  }
  const weak = Object.entries(p.skills || {}).find(([k, s]) => status(s) === 'à revoir' && content.skills?.[k]);
  if (weak) {
    const m = content.missions.find(x => x.new === weak[0]) || content.missions[(content.skills[weak[0]] || 1) - 1];
    return { kind: 'weak', text: `Le son ${skillLabel(content, weak[0])} est à revoir. À la maison : ${m?.home || 'relisez ensemble quelques mots avec ce son.'}` };
  }
  const week = weekSummary(content, p, now);
  if (week.days <= 2) return { kind: 'rhythm', text: 'Essayez une mission par jour, à la même heure (par exemple après le goûter) : quelques minutes chaque jour aident plus qu’une longue séance de temps en temps.' };
  const lastAdult = (p.adult || []).reduce((t, a) => Math.max(t, a.at || 0), 0);
  if (now - lastAdult > 14 * DAY) return { kind: 'aloud', text: 'Après la prochaine mission, touchez « Lire avec elle » ici : elle vous lit quelques mots à voix haute. Écoutez sans corriger tout de suite, puis relisez ensemble le mot difficile.' };
  const next = content.missions[Math.min(99, Math.max(...done.map(r => r.day)))];
  return { kind: 'home', text: `À la maison, pour la prochaine mission : ${next?.home || 'relisez ensemble les mots de la dernière mission.'}` };
}

/* ---------- the parents' gate: a three-digit number written in words, typed on a keypad ---------- */
const UNITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
const TENS = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };
function under100(n) {
  if (n <= 16) return UNITS[n];
  if (n < 20) return 'dix-' + UNITS[n - 10];
  if (n < 70) { const t = Math.floor(n / 10), u = n % 10; return TENS[t] + (u === 0 ? '' : u === 1 ? ' et un' : '-' + UNITS[u]); }
  if (n < 80) return n === 71 ? 'soixante et onze' : 'soixante-' + under100(n - 60);
  if (n === 80) return 'quatre-vingts';
  return 'quatre-vingt-' + under100(n - 80);
}
/** A number from 0 to 999 in French words (traditional spelling). */
export function frenchNumber(n) {
  if (n < 100) return under100(n);
  const h = Math.floor(n / 100), r = n % 100;
  const head = h === 1 ? 'cent' : UNITS[h] + (r === 0 ? ' cents' : ' cent');
  return r === 0 ? head : head + ' ' + (r === 80 ? 'quatre-vingts' : under100(r));
}
/** A challenge a pre-reader cannot pass by tapping: one chance in 900 for three random digits. */
export function gateChallenge(random = Math.random) {
  const n = 100 + Math.floor(random() * 900);
  return { n, digits: String(n), words: frenchNumber(n) };
}
