// The same scene and journey contract used by the reading game, without creating a saved round.
const stops = [
  ['La clairière du matin', 'Vers la rivière'],
  ['Le gué des papillons', 'Suivre Momo'],
  ['La dernière lumière', 'Recommencer']
];
const frame = document.getElementById('jungle');
const walk = document.getElementById('walk');
const still = document.getElementById('still');
const trail = document.getElementById('trail');
const status = document.getElementById('status');
let scene, stop = 0, paused = false, travelling = false;
function controls() {
  walk.disabled = !scene || paused || travelling;
  still.disabled = !scene;
  still.textContent = paused ? 'Reprendre' : 'Pause';
  still.setAttribute('aria-pressed', String(paused));
}
function title() {
  document.getElementById('chapter').textContent = stops[stop][0];
  walk.firstChild.textContent = stops[stop][1] + ' ';
  trail.setAttribute('aria-label', 'Halte ' + (stop + 1) + ' sur trois');
  [...trail.children].forEach((mark, i) => mark.classList.toggle('lit', i <= stop));
}
frame.addEventListener('load', async () => {
  scene = await frame.contentWindow.meadowSceneReady;
  if (!scene) { status.textContent = 'Le décor ne peut pas se charger.'; return; }
  scene.reset(2, 0);
  scene.setPaused(paused || document.hidden);
  frame.contentDocument.addEventListener('pointerdown', e => { if (!paused) scene.poke(e.clientX, e.clientY); });
  if (scene.state().renderer === 'pixijs-8') status.hidden = true;
  else {
    status.textContent = 'Version peinte de la jungle';
    status.classList.add('fallback');
  }
  controls();
}, { once: true });
frame.src = 'scene.html?scene&habitat=jungle&pixi&promenade';
still.onclick = () => { paused = !paused; scene.setPaused(paused); controls(); };
walk.onclick = async () => {
  if (!scene || travelling || paused) return;
  travelling = true;
  controls();
  if (stop === stops.length - 1) { stop = 0; scene.reset(2, 0); }
  else if (await scene.moveTo(stop + 1)) { stop++; scene.react('proud'); }
  travelling = false;
  title(); controls();
};
document.addEventListener('visibilitychange', () => scene?.setPaused(paused || document.hidden));
