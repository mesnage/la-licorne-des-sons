// « La roue des trésors », round 3: simulated rounds of every list (training_audit.py reads this JSON).
//   node tools/parcours/training_sim.mjs [rounds=200]
// For every item: how often it is the target, the doors met beside it (distractors), the clip chain played with today's
// recordings; for every list: variety (back-to-back repeats, most times one target, families) at five levels.
import { readFileSync, existsSync } from 'node:fs';
import { buildTraining, voicedChain, NASAL_FAMS } from '../../js/parcours/training.js';

const ROOT = new URL('../../', import.meta.url);
const J = p => JSON.parse(readFileSync(new URL(p, ROOT), 'utf8'));
const data = J('content/parcours/training.json');
const man = { ...J('audio/manifest.json'), ...(existsSync(new URL('audio/parcours/manifest.json', ROOT)) ? J('audio/parcours/manifest.json') : {}) };
const texts = existsSync(new URL('audio/parcours/texts.json', ROOT)) ? J('audio/parcours/texts.json') : {};
const plan = Object.fromEntries(J('tools/parcours/voice-plan.json').clips.map(c => [c.key, c.text]));
// recorded = in a manifest with the text the plan asks for (a stale take does not count)
const voiced = k => !!man[k] && (!(k in plan) || !(k in texts) || texts[k] === plan[k]);
const ROUNDS = Number(process.argv[2]) || 200;
const LEVELS = [10, 30, 60, 100, Infinity];
const out = { rounds: ROUNDS, lists: {} };
for (const l of data.lists) {
  const items = {};
  for (const it of l.items) {
    const id = it.id ?? it.t, now = voicedChain(it, voiced);
    items[id] = { target: 0, doors: {}, chain: now ? now.sound ?? [it.a] : null, preferred: it.sound ?? [it.a], fallback: it.sound0 ?? null, day: it.day ?? 0 };
  }
  const variety = {};
  for (const reached of [...LEVELS, 'all-recorded']) {
    let backToBack = 0, most = 0, distinct = 0, words = 0, built = 0, sameItem = 0;
    const fam = {};
    for (let seed = 1; seed <= ROUNDS; seed++) {
      // 'all-recorded': the test mode once every new clip is recorded (the preferred chains)
      const s = reached === 'all-recorded' ? buildTraining(data, l.id, { seed }) : buildTraining(data, l.id, { seed, reached, usable: voiced, voiced });
      if (!s) continue;
      built++;
      const per = {};
      s.steps.forEach((st, i) => {
        const opt = st.options.find(o => o.id === st.answer), it = items[opt.item];
        per[st.answer] = (per[st.answer] || 0) + 1;
        if (i && st.answer === s.steps[i - 1].answer) backToBack++;
        if (l.kind === 'nasal') { const f = l.items.find(x => x.id === opt.item).fam; fam[f] = (fam[f] || 0) + 1; }
        if (l.kind !== 'word' && st.options.some(o => !l.items.find(x => (x.id ?? x.t) === o.item)?.g)) words++;
        if (reached === Infinity && it) {  // the doors met: today's test mode
          it.target++;
          for (const o of st.options) if (o.id !== st.answer) it.doors[o.label] = (it.doors[o.label] || 0) + 1;
        }
      });
      most = Math.max(most, ...Object.values(per));
      const byItem = {};
      for (const st of s.steps) { const id = st.options.find(o => o.id === st.answer).item; byItem[id] = (byItem[id] || 0) + 1; }
      sameItem = Math.max(sameItem, ...Object.values(byItem));
      distinct += Object.keys(per).length;
    }
    const total = Object.values(fam).reduce((a, b) => a + b, 0) || 1;
    variety[reached === Infinity ? 'test' : reached === 'all-recorded' ? 'all recorded' : 'M' + reached] = { rounds: built, backToBack, mostTimesOneTarget: most, mostTimesOneItem: sameItem, distinctPerRound: built ? +(distinct / built).toFixed(1) : 0,
      wordDoors: words, ...(l.kind === 'nasal' ? { families: Object.fromEntries(NASAL_FAMS.map(f => [f, Math.round(100 * (fam[f] || 0) / total)])) } : {}) };
  }
  out.lists[l.id] = { kind: l.kind, items, variety };
}
console.log(JSON.stringify(out));
