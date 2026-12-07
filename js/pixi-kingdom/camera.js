const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

// Depth planes translate forward with the follow camera. A fixed world-space
// shoreline keeps the backdrop the same height as Paillette crests the bridges.
export function kingdomFraming(scroll, unit, top, width, height) {
  const offset = Math.max(0, scroll);
  const shore = clamp((383 - top) / (height * unit), .38, .56);
  const span = clamp(width / height * .43, .46, .88);
  return {
    shore, span,
    cliffs: .084 * offset / (offset + 1950),
    clouds: .041 * offset / (offset + 3300)
  };
}
