/* Automatic light mode (round 2, L2): the scene watches its own frame gaps for its first five seconds of play; on a
 * device that cannot hold 30 fps (p95 over 33 ms) the ambient motion (animals, birds, clouds, swaying plants) stops,
 * like the reduced-motion path. Travel, answers and Paillette are unchanged. Pure, tested by tools/parcours/frame-budget.test.mjs. */
export const WATCH_SECONDS = 5, P95_LIMIT_MS = 33, MIN_FRAMES = 30;
export function p95(gaps) {
  if (!gaps.length) return 0;
  const s = [...gaps].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(s.length * 0.95))];
}
/** A watcher: feed(gapMs, playing) each frame; returns 'watch' until it decides 'full' or 'lite' (then it stays). */
export function createFrameBudget({ seconds = WATCH_SECONDS, limit = P95_LIMIT_MS, min = MIN_FRAMES } = {}) {
  const gaps = []; let watched = 0, verdict = 'watch';
  return {
    feed(gap, playing = true) {
      if (verdict !== 'watch' || !playing || !(gap > 0) || gap > 1000) return verdict;  // pauses and hidden tabs do not count
      gaps.push(gap); watched += gap;
      if (watched >= seconds * 1000 && gaps.length >= min) verdict = p95(gaps) > limit ? 'lite' : 'full';
      return verdict;
    },
    get verdict() { return verdict; },
    get p95() { return p95(gaps); }
  };
}
