/* Duration of a session at a five-year-old's pace, from the clip lengths (measured `content.durations` when known,
 * else the clip text at ≈ 13 characters per second) plus the child's own time. Used by the tests to keep missions
 * short (p90 ≤ 7 min); the real minutes are measured in play (store.addMinutes).
 * Calibrated to a child, not a bot (round-2 review: the old estimate under-counted by 20–35 %): every tap costs a
 * reaction time (TAP), she hears all three spoken options before choosing, says the blended word herself, and some
 * first answers are wrong. */
const SPEECH = 13;
/** Reaction time per tap at five (find the button, reach, touch). */
export const TAP = 2;
// beginner thinking time before the answer tap: a few seconds to decode a short word, two per word in a sentence
const THINK = { F1: 3, F2: 3, F4: 6, F5: 5, F7: 5, F8: 4, F8P: 5, F9: 4, STORY: 4, VOCAB: 1.5, VOCABR: 3, MODEL: 2, READ: 4, HELDOUT: 150 };
const LISTENED = new Set(['F5', 'F7', 'F8', 'STORY']);
const ARROW = new Set(['F3', 'MODEL', 'VOCAB', 'READ']);

export function clipSeconds(content, key) {
  if (key === null || key === undefined) return 0;
  if (Array.isArray(key)) return key.reduce((t, k) => t + clipSeconds(content, k), 0);
  if (content.durations?.[key] !== undefined) return content.durations[key];   // measured recording, when known
  if (typeof key === 'number') return key / 1000;
  if (key.startsWith('P:') || key.startsWith('RP:')) return 0.7;
  const text = content.captions?.[key] ?? key.slice(key.indexOf(':') + 1);
  return 0.4 + text.length / SPEECH;
}

export function stepSeconds(content, step) {
  // « Avec un grand » (owner, 6 Dec): the grown-up's time with paper and pencil, not the child's screen time (app.js tick)
  if (step.fmt === 'GRAND') return 0;
  const c = k => clipSeconds(content, k);
  const prompt = step.intro && step.prompt ? c(content.prompts[step.prompt]) : 0;
  // spoken options: she taps each speaker and hears every option before choosing
  const listened = LISTENED.has(step.fmt) ? (step.options || []).reduce((t, o) => t + (o.audio ? c(o.audio) + TAP : 0), 0) : 0;
  const words = s => (s?.t || '').split(/\s+/).length;
  let own = (THINK[step.fmt] ?? 2) + (step.options ? TAP : 0);
  // blending: each tile is touched and sounded, she says the word herself, then taps to hear it
  if (step.fmt === 'F3') own = step.word.tiles.reduce((t, x) => t + TAP + c(x.s), 0) + 2 + TAP + c(step.word.a);
  if (step.fmt === 'F6') own = step.answer.length * (TAP + 1.5) + c(step.word.a);
  if (step.fmt === 'F8' || step.fmt === 'F8P' || step.fmt === 'READ') own += words(step.sentence) * 2;
  if (step.fmt === 'STORY') own += c(step.narr.a) + c(step.q.a) + (step.moral?.at === 'after' ? c(step.moral.a) + 1 : 0);   // round 2: La Fontaine's words after the answer
  if (step.fmt === 'MODEL') own += c(step.model?.a) + c(step.model?.bridge?.a) + 1.4;
  if (step.fmt === 'VOCAB') own += c(step.vocab.a);
  if (step.fmt === 'VOCABR') own += c(step.vocab.ra) + c(step.vocab.wa);
  if (step.fmt === 'BOOK') own = step.pages.reduce((t, p) => t + words(p) * 1.5 + 3 + TAP, 0);
  // review E1 (B10): « Je relis » — heard, said again line by line, then read alone (an arrow between readings)
  if (step.fmt === 'REREAD') own = step.phases.reduce((t, k) => t + TAP + step.pages.reduce((u, p) => u + (k === 'alone' ? words(p) * 1.5 : c(p.a) + 0.35 + (k === 'together' ? 0.6 + words(p) * 0.55 : 0)), 0), 0);
  if (ARROW.has(step.fmt)) own += TAP;
  const feedback = step.scored ? 2 : 0;
  return prompt + listened + own + feedback;
}

/** Seconds for the whole session: steps, walks between stops, and an allowance for mistakes (20 %, 6 s each:
 * the target is replayed and she answers again). */
export function sessionSeconds(content, session) {
  const steps = session.steps.reduce((t, s) => t + stepSeconds(content, s), 0);
  const stops = new Set(session.steps.map(s => s.stop)).size;
  const mistakes = session.steps.filter(s => s.scored).length * 0.2 * 6;
  return steps + Math.max(0, stops - 1) * 4 + mistakes;
}

/** Measured clip lengths (tools/parcours/voice-check.json `seconds`) as `content.durations`. */
export function durationsFrom(check) {
  const out = {};
  for (const [k, v] of Object.entries(check || {})) if (typeof v?.seconds === 'number') out[k] = v.seconds;
  return out;
}
