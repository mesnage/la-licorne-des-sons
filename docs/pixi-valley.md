# La vallée des dinosaures — PixiJS 8 visual study

`pixi-valley.html` is a standalone promenade (like `pixi-jungle.html`): four halts from dawn to the night of
the fireflies, a study of how far the dinosaur valley can go when the whole picture is drawn by PixiJS.
The same valley is now the game's dinosaur world (see "In the reading game" below). There is no spoken line
anywhere in it, so no new clip to record.

Run `npm run dev`, then open <http://localhost:8080/pixi-valley.html>.
`?halte=1…4` opens directly on a halt, `?calm` forces the reduced-motion version.

## What changed compared with the earlier valley

| | Earlier panorama (`js/pixi-worlds/`, now the fallback) | The valley (`js/pixi-valley/`) |
| --- | --- | --- |
| Depth | one flat panorama, shifted a little | the same painting cut into **sky / volcano / mesas / grove**, each sliding, tilting and zooming at its own rate; mist and light shafts drawn *between* the planes |
| Ground | a sample of the painting, tiled | a perspective clearing in world units: grass tile, trail, a pond, cloud shadows, gusts |
| Plants | drawn fronds on one near plane | the painting's own tree fern, cycad, horsetails and mossy banks, cut out and replanted at ~40 depths, bent by a vertex shader; the nearest fall into silhouette |
| Cast | flat SVG fills over the picture | Pixi rigs painted with a light side, a shade side and paper tooth; planted hooves, rope tail, springs on mane, ears and landings |
| Dinosaurs | walk-by silhouettes | five species from one rig with rope necks and tails, each with something to do (see below) |
| Light | one dusk blend | four hours of a day; one light pass tints the clearing and everyone on it, and Paillette's horn is a real lamp at night |
| Camera | follow | opening tilt down from the crater, lead while walking, a closer frame at each halt, storybook bars during the walk, a tremor under the brachiosaurus |

## The four halts

1. **L'aube sur la vallée** — rose light, mist in the valley. Trotte, a baby triceratops, sleeps by the trail; he
   wakes with a yawn when Paillette passes and tags along for the rest of the day.
2. **La géante des fougères** — golden morning. The brachiosaurus browses, then lowers her head all the way down
   to greet Paillette. A stegosaurus plods along the far edge of the clearing.
3. **L'étang au soleil couchant** — the parasaurolophus drinks (rings on the water), lifts her head and calls.
4. **La nuit des lucioles** — stars, a thin moon, the lava's glow, fireflies gathering at the horn, and a little
   tyrannosaurus who runs up to say goodnight.

Tap anyone: a hop, a heart. Tap anywhere else: the horn throws sparks and lights the spot.

## Files

- `pixi-valley.html`, `css/pixi-valley.css`, `js/pixi-valley/explore.js` — the page (title, halts, pause).
- `js/pixi-valley/world.js` — the promenade's scene: planes, camera, plants, behaviour, particles, light (`createValley`).
- `js/pixi-valley/game.js` — the same valley as a stage for the reading game (`createValleyWorld`); `hours.js` — the four hours of light, shared.
- `js/pixi-valley/shaders.js` — GLSL: backdrop (four planes in one pass), ground, plant bend, light pass, veil.
- `js/pixi-valley/paint.js` — the small gouache kit used to paint every body part on a canvas once.
- `js/pixi-valley/cast.js` — Paillette and Momo, from the game's own drawings. `dinosaurs.js` — the herd.
- `assets/pixi-valley/` — ten WebP files (≈ 700 KB): four planes, five plants, one grass tile.
- `tools/pixi-valley/build_layers.py` — rebuilds those files from `assets/pixi-worlds/prehistoric-panorama.webp`.

## How the painting became layers

No new illustration was generated. `build_layers.py` reads the existing panorama and
1. estimates depth for every pixel (Depth Anything V2, run on the Mac's CPU);
2. splits the picture into sky, volcano and lake, mesas, grove and clearing, and near plants;
3. repaints what each plane hides behind the planes in front of it (LaMa inpainting), so a mesa can slide
   aside without leaving a hole;
4. cuts the near plants out and completes the ones cropped by the canvas by mirroring them about their axis;
5. turns the painted clearing into a seamless top-down grass tile.

The two models (≈ 600 MB) download on first run into `tools/pixi-valley/work/` (ignored by Cloudflare through
`.assetsignore`; add the folder to `.gitignore` if you run it). The script takes about five minutes.
The same recipe would work for the other four illustrated worlds; the thresholds in the script are this
painting's own.

## Performance and safety nets

- Four full-screen passes at most: backdrop, ground, light pass over the clearing, veil. Everything else is
  sprites and ~40 small meshes. The canvas is capped at 1.5× density and 1800 px like the other Pixi worlds.
- If frames stay above ~27 ms for four seconds, the canvas resolution drops by 20 % (down to 1×) rather than
  letting the valley slow down.
- Shaders are GLSL ES 1.00, like the rest of the project, so they also compile on a WebGL 1 context.
- Without WebGL the page keeps the painted panorama as a still background and says so.
- `prefers-reduced-motion`: no opening tilt, no camera sway, no plant bending, fewer particles.
- Leaving the page destroys the Pixi application, its textures and the loaded assets.

## Checked, and not checked

Checked in headless Chrome with software WebGL at 1280×720, 1024×768 and 390×844: the four halts, the whole
walk, taps, the restart, and no console error. Lint passes on `js/pixi-valley`.

Not checked: real frame rate. Software rendering runs this at a few frames per second, which says nothing
about an iPad. Please try it on the oldest tablet she uses before deciding anything.

## In the reading game (since 7 Dec 2026)

The "prehistoric" world of the game now uses this valley. `createStoryWorld(…, 'prehistoric')` in
`js/pixi-worlds/world.js` hands over to `js/pixi-valley/game.js` (`createValleyWorld`); the earlier single-panorama
stage is kept in the same file and takes over by itself if the valley's code or images cannot load.
`?classic` and the offline game still use the original painted world, as for every Pixi world.

What the game keeps, unchanged: the scene clock and camera, Paillette and Momo (the SVG rigs with their gags,
hops and tap reactions), the lanterns, the crystals and portal, the doors with their answer signs and the two
guests sitting at them. No text, no voice, no content file changed.

What the valley now draws on its one canvas behind them:

- the four depth planes with the sky, volcano, mist and light shafts. The road is thirty halts long, so the planes
  drift more slowly than in the promenade and fold back between two clean columns of the painting;
- the clearing and the **trail**. The trail follows the game's own line and width (`paintedGround`,
  `paintedRoadWidth`), so every hoof lands on it. The lawn is flat under and beside the trail, where the game's
  characters live, and takes its perspective only behind and in front of it. No road tiles are baked for this
  world any more (`state().road === 'gpu'`);
- the painted plants, repeated every 4800 world units, and the corner fronds the world already had;
- **the herd**, which replaces the scene's own walking animals in this world: Trotte tags along behind the trail
  and naps at long halts, the brachiosaurus bows to Paillette when she stops near, the parasaurolophus calls,
  the little tyrannosaurus runs up, two walkers cross the far lawn. They answer taps, `pokeTargets()`, the
  comic "wave" beat and the cheer after a right answer;
- **one day per world of ten halts**: dawn where she enters the valley, night with fireflies and the horn's lamp at
  its last halt. Paillette and Momo take the evening through the existing `lightCast` ramps;
- at a question the trail and the herd fade away, the doors stand on plain lawn as before, and the night lifts a
  little behind them so the signs stay easy to read.

Changes outside `js/pixi-valley/`:

- `js/pixi-worlds/world.js` — eight lines: try the valley first for `prehistoric`.
- `js/meadow/preview.js` — four hooks: no baked road when the landscape draws its own (`landscape.road`),
  a landscape may bring its own animals (`landscape.herd`), Paillette's position is passed to `draw`,
  `state().road` is reported.
- `tools/parcours/pixi-worlds-browser.mjs` — the "painted surface under both characters" probe reads baked road
  tiles; for the valley it now checks that there are none and that the herd answers taps.
- `js/parcours/offline-files.js` — regenerated (the scene script changed).

Checked in headless Chrome (software WebGL) on `scene.html?scene&pixi&habitat=prehistoric` at 1024×768, 390×844
and 844×390: walking, doors, taps on the herd, night at the tenth halt, reduced motion, destroy, and both
fallbacks (missing image, missing module). Not checked: the suites that need the whole game and Chrome on the
Mac (`pixi-worlds-browser.mjs`, `training_worlds_browser.py`, `world-memory-browser.py`, `check-all.sh`), and the
frame rate on a real tablet. The valley asks more of the GPU than the old panorama (a ground pass, a light
pass, about forty small meshes, six rigs). It lowers its own resolution if frames run long.

Possible next steps: move Paillette and Momo to the Pixi rigs of the promenade (this touches the gags, the doors
and the tap targets), and give the four other illustrated worlds the same depth planes with `build_layers.py`.

No sound was added here: music and ambience belong to `js/parcours/` and the voice rules; footsteps, a call
for the parasaurolophus and night crickets would add a lot, as recorded or synthesised effects, never speech.
