/* global URLSearchParams, matchMedia */
/* The promenade page: four halts from dawn to the night of the fireflies.
 * No saved round, no voice: a place to look at, to walk through and to poke. */
import { createValley } from './world.js';

const stops = [
  ['L’aube sur la vallée', 'Vers les grandes fougères'],
  ['La géante des fougères', 'Descendre à l’étang'],
  ['L’étang au soleil couchant', 'Attendre la nuit'],
  ['La nuit des lucioles', 'Recommencer']
];
const ordinal = ['Première', 'Deuxième', 'Troisième', 'Quatrième'];
const main = document.getElementById('valley');
const walk = document.getElementById('walk');
const still = document.getElementById('still');
const trail = document.getElementById('trail');
const status = document.getElementById('status');
const chapter = document.getElementById('chapter');
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches || params.has('calm');
let scene, stop = 0, paused = false, travelling = false;

function controls() {
  walk.disabled = !scene || paused || travelling;
  still.disabled = !scene;
  still.textContent = paused ? 'Reprendre' : 'Pause';
  still.setAttribute('aria-pressed', String(paused));
}
function title() {
  chapter.classList.add('turn');
  setTimeout(() => {
    chapter.textContent = stops[stop][0];
    walk.firstChild.textContent = stops[stop][1] + ' ';
    chapter.classList.remove('turn');
  }, reduced ? 0 : 320);
  trail.setAttribute('aria-label', ordinal[stop] + ' halte sur quatre');
  [...trail.children].forEach((mark, i) => mark.classList.toggle('lit', i <= stop));
}
async function open() {
  if (!reduced) main.classList.add('opening');
  try {
    scene = await createValley(main, { reduced });
  } catch (error) {
    console.warn('Le décor WebGL est indisponible.', error);
    status.textContent = 'La vallée peinte (sans animation sur cet appareil)';
    status.classList.add('fallback');
    return;
  }
  window.__valley = scene;
  main.classList.add('ready');
  scene.setPaused(document.hidden);
  if (params.has('halte')) { stop = Math.max(0, Math.min(3, Number(params.get('halte')) - 1 || 0)); scene.jump(stop, 2); title(); }
  scene.opening.then(() => main.classList.remove('opening'));
  controls();
}
main.addEventListener('pointerdown', event => {
  if (!scene || paused || event.target.closest('button,a')) return;
  const box = main.getBoundingClientRect();
  scene.poke(event.clientX - box.left, event.clientY - box.top);
});
still.onclick = () => { paused = !paused; scene.setPaused(paused); controls(); };
walk.onclick = async () => {
  if (!scene || travelling || paused) return;
  travelling = true;
  main.classList.remove('opening');
  controls();
  if (stop === stops.length - 1) {
    // night closes like a book; dawn opens on the first page
    main.classList.add('dark');
    await new Promise(resolve => setTimeout(resolve, reduced ? 0 : 900));
    scene.jump(0, 1);
    stop = 0;
    main.classList.remove('dark');
  } else {
    main.classList.add('travel');
    if (await scene.moveTo(stop + 1)) stop++;
    main.classList.remove('travel');
  }
  travelling = false;
  title(); controls();
};
document.addEventListener('visibilitychange', () => scene?.setPaused(paused || document.hidden));
window.addEventListener('pagehide', () => scene?.destroy(), { once: true });
open();
