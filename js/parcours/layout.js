/* Where a step shows its answers (UX W4): one place per format at a given screen size, never by label length.
 * Pure, so the rule is tested over all 100 missions in Node (tools/parcours/layout.test.mjs). */

/** Formats whose answers are pictures, letters, thumbs or voices: the crossroads doors when the screen has room. */
export const DOOR_FORMATS = new Set(['F1', 'F2', 'F4', 'F5', 'F7', 'F8', 'F8P', 'F9', 'VOCABR', 'STORY']);

/** Phones under 360 px would get signs smaller than a finger: cards there. Sideways phones keep the doors, beside a
 * smaller Paillette (UX r3 plan, item 9: app.js caps her height, the word sits under the doors). */
export const doorsFit = (w, h) => w >= 360;

/** True when this step's answers belong on the doors (two or three options of a door format). */
/* Pictures of a whole scene (F8P, three emoji) shrink to the sign's width (app.js signSizes, --pics) instead of
 * overflowing it: they stay on doors, so the story stop keeps one answer place (UX req 4). */
export const onDoors = step => !!step && DOOR_FORMATS.has(step.fmt) && (step.options?.length || 0) >= 2 && step.options.length <= 3;

/** Steps with nothing to answer (an explanation, the word of the day, a page read alone, the adult's check): they
 * show the compact panel of a door question with the arrow in its usual place, so they have no answer area. */
export const NO_ANSWER = new Set(['HOOK', 'MODEL', 'VOCAB', 'READ', 'BOOK', 'HELDOUT', 'REREAD']);   // review E1: « Je relis »

/** UX r5 plan, item 11: under 600 px a rebus of three pictures (F8P) becomes three stacked cards in a tray at the top
 * of the screen, where the doors' signs hang, instead of signs too small to tell apart. The answers stay in the
 * same place as on the doors ('top'), so a story stop still changes side at most once. */
export const trayCards = (step, w = 390) => !!step && step.fmt === 'F8P' && w < 600;
/** Signs on the painted doors at this size for this step (app.js); trayCards steps keep region 'top' without doors. */
export const doorsFor = (step, w = 390, h = 844) => doorsFit(w, h) && onDoors(step) && !trayCards(step, w);

/** 'top' (doors), 'bottom' (answer cards, tiles and stones in the panel) or 'none' (nothing to answer). */
export function region(step, w = 390, h = 844) {
  if (step.options?.length) return doorsFit(w, h) && onDoors(step) ? 'top' : 'bottom';
  return NO_ANSWER.has(step.fmt) ? 'none' : 'bottom';
}
