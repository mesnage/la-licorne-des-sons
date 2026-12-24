// Limits concern print for the child, never the stories read aloud by the narrator.
import { bank, f5 } from './session.js';
import { rng, shuffle } from './rng.js';

export const readingLimit = day => day > 0 && day <= 50 ? Math.ceil(day / 10) : Infinity;
const fits = (s, day) => (s?.tokens?.length ?? s?.t?.trim().split(/\s+/).length ?? 0) <= readingLimit(day);
export const shortEnough = (s, day) => fits(s.sentence, day) &&
  (!s.order || fits(s.word, day)) && (!s.gap || fits({t:s.gap}, day));

// A book still has pages. Use a word from the actual line when possible, with
// its own recording. Never play a whole sentence while showing just one word.
export function shortPages(content, day, pages) {
  if (!pages.some(p => !fits(p, day))) return pages;
  const words = bank(content, day).words.filter(w => w.a && w.t.length >= 2 && !w.syl);
  const used = new Set();
  return pages.map(p => {
    if (fits(p, day)) return p;
    const tokens = p.tokens || p.t.split(/\s+/);
    const w = words.find(x => !used.has(x.t) && tokens.includes(x.t)) ||
      words.find(x => !used.has(x.t)) || words[0];
    used.add(w.t);
    return { t:w.t, a:w.a, tokens:[w.t] };
  });
}

// Preserve IDs, saved position, stops and scoring. This also handles rounds
// saved before the reading limits were introduced.
export function lightenReading(content, session) {
  const { day, steps } = session;
  if (!Number.isFinite(readingLimit(day))) return session;
  const R = rng(session.seed || 1), b = bank(content, day);
  const used = new Set(steps.map(s => s.word?.t));
  const words = shuffle(b.words.filter(w => w.t.length >= 2), R);
  const prompts = new Set();
  const adjusted = steps.map(s => {
    if (s.pages) return {...s, pages:shortPages(content, s.book || day, s.pages)};
    if (shortEnough(s, day)) { prompts.add(s.prompt); return s; }
    // Keep the et/est listening contrast, without displaying the long phrase.
    if (s.fw) return {...s, gap:undefined, prompt:'f1_syl'};
    const sorted = words.slice().sort((a,b) => Number(used.has(a.t)) - Number(used.has(b.t)));
    if (!s.scored && !s.retry) {
      const w = sorted[0];
      used.add(w.t);
      return {...s, sentence:{t:w.t, a:w.a, tokens:[w.t]}};
    }
    for (const w of sorted) {
      const choice = f5(w, b, R);
      if (!choice) continue;
      used.add(w.t);
      const intro = !prompts.has(choice.prompt);
      prompts.add(choice.prompt);
      return {...choice, id:s.id, stop:s.stop, scored:s.scored, retry:s.retry, intro};
    }
    throw new Error('Lecture courte indisponible pour la mission ' + day);
  });
  return {...session, steps:adjusted};
}
