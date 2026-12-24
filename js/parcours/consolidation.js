import { bank, oneSound, weakFoil, apartClash } from './session.js';
import { itemKey } from './revision.js';
import { shuffle } from './rng.js';

// These short strings already have individual recordings as listening alternatives.
// Promote only selected transparent spellings, once their letters have been taught.
const extra = new Set(('al ir ol lilo ili ari rara loli rila rola rari roli imi lima molo mimo loma mola laro rilo rima ' +
  'rimi romi rama mili limi lolu luru lumu raru luro lamu lulo rilu sul somi sumi simo simu fili fifo ril lifi sifu soli fali fami sulo folo lono nuno sini nima nuna nifa mifa ' +
  'chiri chomi rocho chicho fu mu lufi lofi chufi chofi momu rofa loufa lulou loulu chimo nouna lilu luli machou rafi fimo vilo fafi vachi vul mamo chu mapa popa fupi popi navou pivou mifou lupou ripou nimou mipou nafo mavo').split(' '));

export const reviewKey = itemKey;
export const variantKey = s => JSON.stringify([reviewKey(s),s.prompt,s.options.map(o => o.audio || o.id).sort()]);

// Same listen-and-find format as training. No synthesized pronunciations,
// no held-out assessment words and no homophones on neighbouring doors.
export function listeningBank(content, day, R) {
  const b = bank(content, day), words = [...b.words, ...b.pseudo];
  const known = new Map(), tiles = new Map();
  for (const w of words) {
    if (w.a && w.hk && w.t.length >= 2 && w.t.length <= 8 && !/\s/.test(w.t)) known.set(w.t.toLowerCase(),w);
    for (const t of w.tiles || []) if (t.p) tiles.set(t.g.toLowerCase(), t);
  }
  const excluded = new Set(Object.values(content.heldout).flatMap(h => [...h.real,...h.invented]));
  for (const w of words) for (const f of w.foils || []) {
    const t = f.t.toLowerCase();
    if (!extra.has(t) || known.has(t) || excluded.has(t) || !f.a) continue;
    const parts = t.match(/ch|ou|./gu).map(g => tiles.get(g));
    if (parts.every(Boolean) && parts.map(p => p.p).join(' ') === f.hk) known.set(t,{...f,tiles:parts});
  }
  const all = [...known.values()], out = [];
  // Prefer words from this chapter, with some recall of earlier chapters.
  const current = new Set(words.filter(w => w.day > day-10).map(w => w.t.toLowerCase()));
  const targets = day <= 30 ? all : [...all.filter(w => current.has(w.t.toLowerCase())),
    ...shuffle(all.filter(w => !current.has(w.t.toLowerCase())),R).slice(0,32)];
  for (const w of targets) {
    const peers = shuffle(all.filter(x => x !== w && x.a !== w.a && x.hk !== w.hk &&
      Math.abs(x.t.length-w.t.length) <= 1 && !weakFoil(w,x) && !apartClash(w,x,day)),R);
    const near = peers.filter(x => oneSound(w,x));
    if (!near.length) continue;
    const first = near[0];
    const compatible = x => x.hk !== first.hk && x.a !== first.a && !apartClash(first,x,day);
    // Keep one close contrast. For the other door vary the spelling at the
    // same length, so the child cannot choose by word length alone.
    const other = peers.find(x => x.t.length === w.t.length && compatible(x)) || near.find(compatible);
    if (!other) continue;
    out.push({fmt:'F1', q:'mot', prompt:'f1_syl', sound:[w.a], reveal:[w.a], answer:w.t.toLowerCase(),
      skills:w.skills || w.tiles.map(t => t.k), scored:true,
      options:shuffle([w,first,other],R).map(x => ({id:x.t.toLowerCase(), label:x.t, audio:null}))});
    // Reverse the direction only for authored reading items. Both voice
    // distractors must differ from the printed target by one sound.
    const second = near.find(compatible);
    if (second && w.day) {
      out.push({fmt:w.pseudo?'F7':'F5', prompt:w.pseudo?'f7':w.syl?'f5_syl':'f5',
        word:w, answer:w.t.toLowerCase(), skills:w.skills, scored:true,
        options:shuffle([w,first,second],R).map((x,i) => ({id:x.t.toLowerCase(),audio:x.a,label:'',aria:'Voix '+(i+1)}))});
    }
  }
  return out;
}

// Local first attempts only. Keep practice independent of progression and
// ignore answers after a hint, a sound failure or a return to a checkpoint.
export function noteReview(profile, unit, step, ok) {
  const memory = profile.consolidation ||= {};
  const history = memory[unit] ||= [];
  history.push({key:reviewKey(step), variant:variantKey(step), ok});
  if (history.length > 400) history.splice(0, history.length - 400);
}

export function reviewStats(profile, unit) {
  const history = profile.consolidation?.[unit] || [];
  const variants = new Set(), recent = new Set(), level = new Map();
  for (const {key,variant,ok} of history) {
    variants.add(variant);
    level.set(key,ok ? Math.min(2,(level.get(key) || 0)+1) : -2);
  }
  for (const h of history.slice(-20)) recent.add(h.key);
  return {variants,recent,level};
}
