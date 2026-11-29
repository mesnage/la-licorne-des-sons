/* Rough duration of a session, from the clip texts (recorded speech ≈ 13 characters per second at rate .85)
 * plus fixed allowances for the child's own time. Used by the tests to keep missions near ten minutes before
 * the voices exist; the real minutes are measured in play (store.addMinutes). */
const SPEECH = 13;
// beginner pace at five: a few seconds to decode a short word, about two seconds per word in a sentence
const THINK = { F1: 3, F2: 3, F4: 6, F5: 5, F7: 5, F8: 4, F8P: 5, F9: 4, STORY: 4, VOCAB: 1.5, MODEL: 2, READ: 4, HELDOUT: 150 };

export function clipSeconds(content, key) {
  if (key === null || key === undefined) return 0;
  if (Array.isArray(key)) return key.reduce((t, k) => t + clipSeconds(content, k), 0);
  if (content.durations?.[key] !== undefined) return content.durations[key];   // measured recording, when known
  if (typeof key === 'number') return key / 1000;
  if (key.startsWith('P:') || key.startsWith('PP:')) return 0.7;
  const text = content.captions?.[key] ?? key.slice(key.indexOf(':') + 1);
  return 0.4 + text.length / SPEECH;
}

export function stepSeconds(content, step) {
  const c = k => clipSeconds(content, k);
  const prompt = step.intro && step.prompt ? c(content.prompts[step.prompt]) : 0;
  const opts = (step.options || []).reduce((t, o) => t + (o.audio ? c(o.audio) + 0.5 : 0), 0);
  const listened = ['F5', 'F7', 'F8', 'STORY'].includes(step.fmt) ? opts : 0;
  const words = s => (s?.t || '').split(/\s+/).length;
  let own = THINK[step.fmt] ?? 2;
  if (step.fmt === 'F3') own = step.word.tiles.length * 1.6 + c(step.word.a);
  if (step.fmt === 'F6') own = step.answer.length * 2.5 + c(step.word.a);
  if (step.fmt === 'F8' || step.fmt === 'F8P' || step.fmt === 'READ') own += words(step.sentence) * 2;
  if (step.fmt === 'STORY') own += c(step.narr.a) + c(step.q.a);
  if (step.fmt === 'MODEL') own += c(step.model?.a) + 1.4;
  if (step.fmt === 'VOCAB') own += c(step.vocab.a);
  if (step.fmt === 'BOOK') own = step.pages.reduce((t, p) => t + words(p) * 1.5 + 3, 0);
  const feedback = step.scored ? 2 : 0;
  return prompt + listened + own + feedback;
}

/** Seconds for the whole session: steps, walks between stops, and an allowance for mistakes (20 %, 5 s each). */
export function sessionSeconds(content, session) {
  const steps = session.steps.reduce((t, s) => t + stepSeconds(content, s), 0);
  const stops = new Set(session.steps.map(s => s.stop)).size;
  const mistakes = session.steps.filter(s => s.scored).length * 0.2 * 5;
  return steps + Math.max(0, stops - 1) * 4 + mistakes;
}
