// Mission dossier for reviewers: every step of missions A..B as the child meets them, with what is said and by which
// voice (G = Guillaume, R = Robin), what is shown, and the expected answer.
//   node tools/parcours/dossier.mjs 1 30 [seed] > dossier.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMission } from '../../js/parcours/session.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/parcours/parcours-v3.json')));
const [a = 1, b = 30, seed = 1] = process.argv.slice(2).map(Number);
const cap = content.captions;

const say = k => {
  if (k == null) return '';
  if (Array.isArray(k)) return k.flat(3).map(say).join(' ');
  if (typeof k === 'object') return say(k.a ?? k.audio);
  if (typeof k !== 'string') return String(k);
  if (k in cap) return (/^R/.test(k) ? 'R:' : 'G:') + '« ' + cap[k] + ' »';
  if (k.startsWith('P:robin:')) return 'R:[son ' + k.slice(8) + ']';
  if (k.startsWith('w:') || k.startsWith('SY:')) return 'R:« ' + k.split(':')[1] + ' »';
  if (content.prompts[k]) return say(content.prompts[k]);
  return '?' + k;
};
const show = o => [o.label ?? o.t ?? o.id, o.pic].filter(Boolean).join(' ');

const out = [];
for (let d = a; d <= b; d++) {
  const m = content.missions[d - 1];
  out.push(`\n## Mission ${d} — « ${m.title} » (${m.kind}${m.new ? ', nouveau : ' + m.new : ''}, monde ${m.world})`);
  out.push(`- Mots lus : ${(m.words || []).map(w => w.t).join(', ')}`);
  if (m.pseudo?.length) out.push(`- Mots inventés : ${m.pseudo.map(w => w.t).join(', ')}`);
  if (m.story?.length) out.push(`- Phrases : ${m.story.map(s => s.t ?? s).join(' / ')}`);
  out.push(`- Titre : ${say(m.titleAudio)}`);
  if (m.hook) out.push(`- Accroche (dite au début) : ${say(m.hookAudio ?? m.hook)} ${m.frame ? say(m.frame) : ''}`);
  if (m.model) out.push(`- Modèle : ${say(m.model.a)}`);
  if (m.narr) out.push(`- Histoire : ${say(m.narr.a)}`);
  if (m.vocab) out.push(`- Mot du jour : ${m.vocab.w} — ${m.vocab.def}`);
  const s = buildMission(content, d, { seed });
  out.push(`\n| # | étape | format | ce qui est dit | ce qui est montré | réponse |`);
  out.push('|---|---|---|---|---|---|');
  s.steps.forEach((st, i) => {
    const said = [st.hook ? say(st.hook.a) + ' ' + say(st.frame) : '', say(st.prompt), st.sound ? say(st.sound) : '', st.parts ? 'sons enchaînés: ' + say(st.parts) : '', st.item ? say(st.item.a) : '', st.word ? say(st.word.a ?? st.word) : '',
                  st.sentence ? say(st.sentence.a ?? st.sentence) : ''].filter(Boolean).join(' · ');
    const shown = [st.item ? show(st.item) : '', st.word?.t ?? '', st.tiles ? 'tuiles: ' + st.tiles.map(t => t.g ?? t.t).join('|') : '',
                   (st.options || []).map(o => show(o) + (o.audio ? ' ' + say(o.audio) : '')).join(' / ')].filter(Boolean).join(' ; ');
    out.push(`| ${i + 1} | ${st.stop ?? ''} | ${st.fmt}${st.kind ? ' ' + st.kind : ''}${st.scored ? '' : ' (non noté)'} | ${said.replace(/\|/g, '/')} | ${shown.replace(/\|/g, '/')} | ${st.answer ?? ''} |`);
  });
}
console.log(`# Dossier missions ${a}–${b} (graine ${seed})\nG = voix Guillaume, R = voix Robin.\n` + out.join('\n'));
