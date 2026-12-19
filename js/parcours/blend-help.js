/* Guided help: keep the isolated sounds for deliberate tapping. The owner's listening review
 * approved the complete li/la syllables and rejected the slow reconstructed Lili/lilala.
 * Use those approved clips as syllable chunks in these examples. Other words keep the
 * authored grapheme chunks, with a much smaller pause. Longer connected takes need review. */
export const HELP_GAP = 50;
const CHUNKS = {
  lili: ['li', 'li'],
  lilala: ['li', 'la', 'la'],
};

export function helpTiles(word) {
  const chunks = CHUNKS[word.t.toLowerCase()];
  if (!chunks) return word.tiles;
  let at = 0;
  return chunks.map(chunk => {
    const g = word.t.slice(at, at += chunk.length);
    return { g, s: 'SY:' + chunk };
  });
}
export function helpParts(tiles) {
  return tiles.map(t => t.s).filter(Boolean).flatMap((key, index) => index ? [HELP_GAP, key] : [key]);
}
