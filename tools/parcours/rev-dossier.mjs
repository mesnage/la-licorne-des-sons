// Mission dossier for reviewers: every step of missions A..B as the child meets them, with what is said and by which
// voice (G = told, R = read keys: both recorded by Guillaume since 1 Dec), what is shown, and the expected answer.
//   node tools/parcours/rev-dossier.mjs 1 30 [seed] > revisions.md   (the two revisions of each mission)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRevision } from '../../js/parcours/revision.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// PARCOURS_CONTENT: another built content (build_runtime.py --dry-run); PARCOURS_STORIES=fables: the fables' told layer
// (the parents' default switch), as dossier.mjs (Fables F1: the round-1 revisions dossier was the Paillette layer)
const content = JSON.parse(fs.readFileSync(process.env.PARCOURS_CONTENT || path.join(ROOT, 'content/parcours/parcours-v3.json')));
const FB = await import('../../js/parcours/fables.js');
if (process.env.PARCOURS_STORIES === 'fables') FB.applyStories(content, 'fables', { usable: () => true });
const [a = 1, b = 30, seed = 1] = process.argv.slice(2).map(Number);
const cap = content.captions;

const say = k => {
  if (k == null) return '';
  if (Array.isArray(k)) return k.flat(3).map(say).join(' ');
  if (typeof k === 'object') return say(k.a ?? k.audio);
  if (typeof k !== 'string') return String(k);
  // review p4: a held glide is assembled from Robin's approved sounds (tools/parcours/glides.py), not recorded
  if (k.startsWith('P:robin:glide:')) return 'R:[glissé assemblé « ' + (cap[k] || k.slice(14)) + ' »]';
  // review p5: or the older Robin TTS take of the glide, when glides-plan.json chooses it (A/B by ear)
  if (k.startsWith('RB:') && k.includes('~')) return 'R:[glissé, prise TTS « ' + (cap[k] || k.slice(3)) + ' »]';
  if (k in cap) return (/^R/.test(k) ? 'R:' : 'G:') + '« ' + cap[k] + ' »';
  if (k.startsWith('P:robin:')) return 'R:[son ' + k.slice(8) + ']';
  if (k.startsWith('w:') || k.startsWith('SY:')) return 'R:« ' + k.split(':')[1] + ' »';
  if (content.prompts[k]) return say(content.prompts[k]);
  return '?' + k;
};
const pic = p => (p && /<svg/.test(p) ? '[dessin]' : p);
const show = o => [o.label ?? o.t ?? o.id, pic(o.pic)].filter(Boolean).join(' ');

const out = [];
for (let d = a; d <= b; d++) {
  const m = content.missions[d - 1];
  out.push(`\n## Mission ${d} — « ${m.title} » (${m.kind}${m.new ? ', nouveau : ' + m.new : ''}, monde ${m.world})`);
  out.push(`- Mots lus : ${(m.words || []).map(w => w.t).join(', ')}`);
  if (m.pseudo?.length) out.push(`- Mots inventés : ${m.pseudo.map(w => w.t).join(', ')}`);
  if (m.story?.length) out.push(`- Phrases : ${m.story.map(s => s.t ?? s).join(' / ')}`);
  out.push(`- Titre : ${say(m.titleAudio)}`);
  if (m.hook) out.push(`- Accroche (dite au début) : ${say(m.hookAudio ?? m.hook)} ${m.frame ? say(m.frame) : ''}`);
  if (m.model?.bridge) out.push(`- Pont vers la lettre (avant qu'elle apparaisse) : ${say(m.model.bridge.a)}`);
  if (m.model) out.push(`- Modèle : ${say(m.model.a)}`);
  if (m.narr) out.push(`- Histoire : ${say(m.narr.a)}`);
  // round 2: La Fontaine's words on the fable's last mission: after the story question (`at: 'after'`) or inside the narration (M100)
  if (m.moral) out.push(`- ${m.moral.title} (${m.moral.at === 'narr' ? 'dans l’histoire, avant la dernière phrase' : 'après la question de l’histoire'}) : ${say(m.moral.a)}`);
  if (m.vocab) out.push(`- Mot du jour : ${m.vocab.w} — ${m.vocab.def} (image ${/<svg/.test(m.vocab.pic) ? 'dessinée' : m.vocab.pic}) ; devinette du lendemain : ${say(m.vocab.ra)}`);
  if (m.blend) out.push(`- Fusion : ${m.blend.items.map(it => `${say(it.parts)} → ${it.t} (leurres ${it.foils.map(f => f.t).join(', ')})`).join(' ; ')}`);
  for (const n of [1, 2]) {
  out.push(`\n### Révision ${n} de la mission ${d}`);
  // review E1 (C15): what the revision says first (app.js revisionOpening: the world's Lumis, then the turns left before
  // the stone is green, here for a child who has not played it yet) and last
  // round 2 (science r2 § 5): a fable's revision opens and closes on its own page, as the game does (fables.js fableRevision)
  const fr = FB.fableRevision(content, d);
  out.push(`- Ouverture : ${say([fr?.open || content.prompts['rev_w' + m.world], n === 1 ? content.prompts.rev_two : content.prompts.rev_one])} ; fin : ${say(n === 1 ? content.prompts.rev_end1 : fr?.close || content.prompts.rev_end2)}`);
  const s = buildRevision(content, d, n, {}, { seed });   // review p6: the seed is an option (it was passed as the learner)
  out.push(`\n| # | étape | format | ce qui est dit | ce qui est montré | réponse |`);
  out.push('|---|---|---|---|---|---|');
  s.steps.forEach((st, i) => {
    // review E1: the accent notes (MODEL with a word shown), « Je relis » (its readings and its text), sentences in order
    const reread = st.fmt === 'REREAD' ? `Je relis (${st.phases.join(' → ')}${st.book ? ', livre ' + st.book : ''}) : ` + st.phases.map(k => say(content.prompts['reread_' + (k === 'alone' && st.book ? 'book' : k)])).join(' / ') + ' · modèle : ' + say(st.pages.map(p => p.a)) : '';
    const said = [reread, st.hook ? say(st.hook.a) + ' ' + say(st.frame) : '', st.fmt === 'MODEL' && !st.card && (st.model?.pics || st.model?.show) ? (st.model.show ? 'note : ' : 'exemple : ') + say(st.model.a) : '', st.fmt === 'VOCABR' ? say(st.vocab.ra) + ' (le mot après la réponse : ' + say(st.vocab.wa) + ')' : '',
                  st.ask ? say(st.ask) : say(st.prompt), st.sound && !st.ask ? say(st.sound) : '', st.pair ? 'paire: ' + say(st.pair) : '', st.parts ? 'sons enchaînés: ' + say(st.parts) : '',
                  st.ref ? 'mot de référence : ' + say(st.ref.a) : '',   // review p6: the rhyme's reference word, said and shown before each item
                  st.item && !st.pair ? say(st.item.a) : '', st.word ? say(st.word.a ?? st.word) : '',
                  st.sentence ? say(st.sentence.a ?? st.sentence) : ''].filter(Boolean).join(' · ');
    const shown = [st.fmt === 'REREAD' ? 'texte : ' + st.pages.map(p => p.t).join(' / ') : '', st.model?.show ? 'mot ' + st.model.show : '', st.order ? 'phrase à remettre en ordre' : '', st.gap ? 'phrase à trou : ' + st.gap : '', st.ref ? 'référence ' + show(st.ref) : '', st.fmt === 'MODEL' && st.model?.pics ? st.model.pics.join(' ') : '', st.fmt === 'MODEL' && st.card ? 'lettre ' + st.card.g.toUpperCase() + ' ' + st.card.g : '', st.item && !st.pair ? show(st.item) : '', st.word?.t ?? '', st.tiles ? 'tuiles: ' + st.tiles.map(t => t.g ?? t.t).join('|') : '',
                   (st.options || []).map(o => show(o) + (o.audio ? ' ' + say(o.audio) : '')).join(' / ')].filter(Boolean).join(' ; ');
    out.push(`| ${i + 1} | ${st.stop ?? ''} | ${st.fmt}${st.kind ? ' ' + st.kind : ''}${st.scored ? '' : ' (non noté)'} | ${said.replace(/\|/g, '/')} | ${shown.replace(/\|/g, '/')} | ${st.answer ?? ''} |`);
  });
  }
}
console.log(`# Dossier missions ${a}–${b} (graine ${seed})\nG = récit et consignes, R = ce que l’enfant lit (clés R : enregistrées elles aussi avec la voix Guillaume, une seule voix depuis le 1er déc.).\n` + out.join('\n'));
