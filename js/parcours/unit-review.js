import { shortEnough } from './short-reading.js';
import { listeningBank, reviewKey, variantKey, reviewStats } from './consolidation.js';
import { buildMission, intros } from './session.js';
import { buildRevision } from './revision.js';
import { rng, shuffle } from './rng.js';

const daysOf = unit => Array.from({ length: 10 }, (_, i) => 10 * (unit - 1) + i + 1);
export const unitReady = (profile, unit) => Number.isInteger(unit) && unit >= 1 && unit <= 10 &&
  daysOf(unit).every(day => !!profile?.done?.[day]);

export function recentReviews(profile, chapters) {
  const completedAt = unit => Math.max(...daysOf(unit).map(day => profile.done[day].at || 0));
  return chapters.filter(c => unitReady(profile, c.n))
    .sort((a, b) => completedAt(b.n) - completedAt(a.n) || b.n - a.n).slice(0, 4);
}

const formats = new Set(['F1', 'F2', 'F4', 'F5', 'F7', 'F8', 'F8P', 'F9']);
const listening = step => step.fmt === 'F1' || step.fmt === 'F2';

// Two passes through all ten missions. Use recorded questions and contrasts
// from the completed unit. Older profiles have exposure counts but no outcomes.
export function buildUnitReview(content, unit, profile, seed, seen = {}) {
  if (!unitReady(profile, unit)) return null;
  const random = rng(seed), used = new Set(), steps = [];
  const {variants,recent,level} = reviewStats(profile, unit);
  const listeningWords = listeningBank(content, unit * 10, random);
  const exposureWeight = level.size ? 12 : 60;
  let support = 0;
  const pools = daysOf(unit).map(day => {
    const m = content.missions[day - 1];
    const draw = () => ({ seed: Math.floor(random() * 0xffffffff) });
    const questions = [buildMission(content, day, {}, draw()),
      buildRevision(content, day, 1, {}, draw()), buildRevision(content, day, 2, {}, draw())]
      .flatMap(session => session.steps).filter(s => s.scored && s.options?.length && formats.has(s.fmt) && shortEnough(s, day));
    const candidates = shuffle(questions, random);
    const targets = new Set([...m.words, ...m.pseudo].map(w => w.t.toLowerCase()));
    return { day, candidates, targets, skill: m.new };
  });
  for (const first of [true, false]) {
    const order = shuffle(pools, random);
    if (steps.at(-1)?.sourceDay === order[0].day) order.reverse();
    for (const pool of order) {
      const { day, candidates, targets, skill } = pool;
      // A missed item can return after a round off. Reserve the last three
      // places for familiar successes when there is enough history.
      const finish = steps.length >= 17;
      // Keep one original slot per mission and interleave six oral
      // or letter questions with recognition and reading.
      const oral = first && steps.length % 3 !== 1;
      const findWord = first ? !oral : steps.length % 2 === 0;
      const readWord = !first && !findWord;
      let pick, best = -Infinity;
      const extra = first && !oral
        ? listeningWords.filter(s => s.q === 'mot' && targets.has(s.answer))
        : listeningWords.filter(s => findWord ? s.q === 'mot' : readWord && !s.q);
      const choices = [...candidates, ...shuffle(extra,random)];
      for (const s of choices) {
        const key = reviewKey(s), mastery = level.get(key) || 0;
        const fragile = mastery < 0 && !finish && support < 7;
        const familiar = finish && mastery > 0;
        const score = (used.has(key) ? -10000 : 0) - (recent.has(key) ? 400 : 0)
          + (oral && listening(s) && !s.fw ? 125 : 0)
          + (finish && s.q === 'mot' && s.answer.length <= 3 ? 15 : 0)
          + (fragile || familiar ? 135 : 0)
          - exposureWeight * Math.min(6, seen[key] || 0) - (variants.has(variantKey(s)) ? 35 : 0)
          + (skill && (s.answer === skill || s.skills?.includes(skill)) ? 6 : 0)
          + (listening(s) === first ? 5 : 0) + (targets.has(s.word?.t?.toLowerCase() || s.answer) ? 7 : 0)
          + (s.q === 'mot' ? 45 : readWord && s.word ? 15 : 0) - (s.fmt === steps.at(-1)?.fmt ? 3 : 0);
        if (score > best) { best = score; pick = s; }
      }
      if (!pick) return null;
      const key = reviewKey(pick);
      if (level.get(key) < 0) support++;
      used.add(key);
      steps.push({ ...pick, sourceDay: day, id: 'U' + unit + '-' + steps.length, stop: 'warm' });
    }
  }
  return { kind: 'TRAINING', unit, day: 0, seed, list: 'unite-' + unit,
    title: 'Grande révision · Fable ' + unit, steps: intros(steps) };
}
