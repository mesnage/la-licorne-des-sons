/* Skill evidence: Leitner boxes over first answers only. Every threshold here is a product hypothesis
 * (documented in the Final plan v3) and is never shown to the child. Pure functions, no storage. */
export const ACQUIRED = { box: 4, accuracy: 0.85, window: 12, sessions: 3 };
export const GATE = { window: 10, accuracy: 0.75, minTrials: 5, maxRemediations: 2 };

export function emptySkill() {
  return { box: 0, hist: [], sessions: [], attempts: 0, correct: 0, last: 0, adult: [0, 0] };
}

/** Records one FIRST answer (assisted answers are not mastery evidence). Returns a new skill record.
 * A miss moves the skill down one box (one slip never resets it). */
export function record(skill, ok, sessionId, now = Date.now()) {
  const s = skill ? { ...skill, hist: [...skill.hist], sessions: [...skill.sessions] } : emptySkill();
  s.attempts += 1;
  s.correct += ok ? 1 : 0;
  s.hist.push(ok ? 1 : 0);
  if (s.hist.length > ACQUIRED.window) s.hist.shift();
  s.last = now;
  if (ok) {
    if (!s.sessions.includes(sessionId)) {
      s.sessions.push(sessionId);
      if (s.sessions.length > 8) s.sessions.shift();
      s.box = Math.min(5, s.box + 1);
    }
  } else {
    s.box = Math.max(1, s.box - 1);   // one slip moves the sound down one box, never back to the start
  }
  return s;
}

export function accuracy(skill, n = ACQUIRED.window) {
  if (!skill || !skill.hist.length) return null;
  const h = skill.hist.slice(-n);
  return h.reduce((a, b) => a + b, 0) / h.length;
}

/** Parent-facing status: découvert / en cours / acquis / à revoir. */
export function status(skill) {
  if (!skill || !skill.attempts) return 'nouveau';
  const acc = accuracy(skill);
  if (skill.box >= ACQUIRED.box && acc >= ACQUIRED.accuracy && skill.sessions.length >= ACQUIRED.sessions) return 'acquis';
  if (skill.box <= 1 && skill.attempts >= 3 && acc < 0.6) return 'à revoir';
  if (skill.attempts < 4) return 'découvert';
  return 'en cours';
}

/** Review priority: weak and due skills first. Box n is due after 2^(n-1) sessions without practice. */
export function reviewWeight(skill, sessionsSince) {
  if (!skill || !skill.attempts) return 0;
  const acc = accuracy(skill) ?? 1;
  const due = sessionsSince >= Math.pow(2, Math.max(0, skill.box - 1)) ? 2 : 0;
  return (1 - acc) * 4 + due + (5 - skill.box) * 0.5;
}

/** Gate before a new correspondence: is the previous one secure enough? */
export function gateOpen(skill) {
  if (!skill || skill.attempts < GATE.minTrials) return true; // not enough evidence: never block
  const acc = accuracy(skill, GATE.window);
  return acc >= GATE.accuracy;
}
