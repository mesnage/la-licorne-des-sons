# La Licorne des Sons — notes for Claude Code

## Current voice and module policy (review 16)

The user wants one voice: Robin from ElevenLabs (`ZLsOpArVEayz7qulwa9E`). This supersedes the historical Piper/three-voice notes below. Do not generate new Piper clips for the playable game. `node tools/audit-voice.mjs --write` checks the active curriculum metadata/hashes and lists legacy short clips that still need source verification. A file named Robin is not, by itself, proof; pronunciation review is separate from provenance.

Graphics live under `js/meadow/`; curriculum and question selection live under `js/learning/`, `js/data/`, and the pure `js/prototype/model.js`. Door colours/proportions are in `crossroads-theme.js`. Keep scoring/storage/audio out of drawing modules. `js/random.js` supplies shared, injectable shuffling. Saved curriculum sessions carry `questionVersion`: old sessions retain their old schedule. `js/audio-cache.js` bounds decoded recording memory and shares pending loads. No new framework or build dependency is needed.

Use `npm run dev` for a local public-assets-only preview. It does not serve dotfiles, tooling or backups. The in-progress review is not a deployment.


French reading game for a ~5-year-old girl: Paillette the unicorn crosses 7 worlds in 20 steps; each step the voice says a
letter/sound and the child picks one of 3 cards. Static site (no build), native ES modules, deployed on GitHub Pages /
Cloudflare Pages. The owner speaks French; all game text and voice are in French. README.md documents the structure.

## Commands
- `npm run dev` — local server on :8080 (modules don't work from file://)
- `npm run check` — data, audio coverage and card rules (must pass before every commit)
- `npm run lint` — ESLint no-undef etc.
- `npm test` — reward accounting and word-game selection/scoring/progression/voice tests.
- `python3 tools/test-words-browser.py` — optional word-game integration tests with a local server and Python Playwright.
- `python3 tools/voice/build_voice.py [--list|--redo KEYS|--prune|--no-verify]` — generate missing voice clips
- Open the game with `?debug` → `window.__game.right()` / `window.__game.step()` for automated tests.
- On the owner's Mac, Anaconda's git segfaults on push: run `conda deactivate` or use `/usr/bin/git`.

## Hard-won rules (do not regress)
1. **For the five original phonics modes, never use the device's speech synthesis (Web Speech API).** It read French text with English voices and was unreliable
   on iOS. Every spoken line is a pre-recorded MP3 in `audio/`, referenced by key in `audio/manifest.json`.
   Phrases are written in code as `N("…")` (narrator) / `U("…")` (Paillette, pitched up); `tools/voice/build_voice.py`
   and `tools/check.mjs` find them by regex, so keep them as literal strings with double or single quotes,
   and don't write `N("…")` in comments.
2. **Letters are always spoken inside a full sentence** ("Trouve la lettre, M !", "Comme dans, moto !"). The TTS mangles
   isolated sounds (it produced "zo" for "o", "rême" for "M"). Keep the comma pause before the letter/word, otherwise
   "la lettre a" merges into "la lettra". Vowels = the sound; consonants = the letter NAME (èm, pé); complex graphemes
   (ch, ph, qu, gn, ill, ail, eil, euil, ouil, oin, ien, ui, tion) are spelled. "Trouve le son, an" renders badly → "Cherche bien le son, an".
3. **Every new clip must be checked by speech recognition** (build_voice.py does this; lines marked "⚠ à écouter" need a
   human listen or `--redo`). Words that failed repeatedly were removed (jupe, kiwi, cent). The voice is
   piper `fr_FR-siwis-medium` (the *newer* version that supports nasal vowels — the old 2023 "fr-siwis" drops them).
4. **Cards must be clickable immediately**; audio is fire-and-forget and never blocks the UI (`say()` resolves after each
   clip's duration even if playback fails). Web Audio is unlocked on the first tap (iOS).
5. **Keep rendering light.** Heavy SVG filters (feDiffuseLighting/feSpecularLighting, big blurs) on the 3800px world froze
   phones; they were removed. Test changes at 390×844 with touch emulation.
6. **Card rules** (enforced by `npm run check`): never two "e"-family cards (e, é, è, eu, en, eau); an "e" card is always
   shown with two non-e vowels; never two cards with the same pronounced sound (`p` field, e.g. an/en, o/au/eau, c/k/qu);
   a wrong option is never a grapheme or sound contained in the target word.
7. Main adventure: each world has ten crystals and a refuge at five. Mistakes return to that refuge or the current
   world start. Classic fallback retains its previous WORLD_STARTS/banana behavior.
8. Cards show both cases ("M m"). Each sound has ≥4 words; the game rotates words using `licorne.seen.v1` in localStorage.

## Owner's wishes so far
Cute, funny, "Pixar-like" look (within the performance limits above), unicorn theme, French voice from France,
20 steps, many words so it doesn't repeat, simple and reliable above all.

## Trouve le mot ! (separate whole-word activity)
The word activity uses the SAME recorded female French narrator as letters and sounds. `js/words/voice.js`
receives the shared audio engine and plays full `W:<word-id>` MP3 prompts; it never uses browser/device speech.
Generate missing prompts with tools/voice/build_voice.py. Keep prompt cancellation and generic audio-failure hints.
Vocabulary and levels: `js/data/words.js`. Homophones added later must share `soundGroup`.
The word module has ten questions and now uses the same adventure checkpoint rules as the phonics modules.
Progress is local (`licorne.words.v1`); missed words are weighted more heavily in later sessions.
Scoped styles: `css/words.css`. Do not use the original `.lvl` class for new level buttons: the phonics initializer binds it.
Browser checks decode the real recordings. Listen on real iPad/Safari before release.

Every completed game earns one spin: the five 20-step phonics modes and all 10-question word/sentence/typo activities.
The wheel has ten equal segments (`SEGMENTS` in js/reward-store.js): one piggy-bank coin five times, chocolate twice, candies twice and ten minutes of TV once. There is no in-app cash balance or withdrawal. The version-2 record under licorne.rewards.v1 keeps pending spins and new counts; old stories/unicorn wins stay separate in earlier so they are never relabeled as TV or coins. Original five-prize coin counts are retained, without restoring the old cash balance.

Phonics vocabulary: 58 graphemes and 495 unique illustrated words; 641 recorded prompts, including all alphabet
consonants plus Y, CH and Ç. The word module reuses the SAME #scene through js/words/journey.js, mapping ten
questions onto every second original stop. Restore the stage and show all twenty gems when leaving the module;
do not mount a second world with duplicate SVG gradient IDs. Words retain retry without losing crystals.

## Main Phaser adventure
`index.html` now serves the Phaser 4.2.1 adventure for all modules on prototype/immersive-worlds. `prototype.html`
is a compatibility redirect; `classic.html` holds the old interface for engine-failure recovery only.
`curriculum.html` and `curriculum-play.html` now only redirect to the 100-mission path (`parcours.html`, ?tout/?test kept); one manifest (`manifest.webmanifest`) for the whole game.
The seven themes change every ten crystals, with a protected refuge at five. Mistakes roll back only to that refuge
or the current world's start. Completed-world variety is persisted in licorne.adventure.v1 across modules.
AdventureSession tracks unique question credit, so replaying lost crystals cannot inflate mastery or reward spins.
Twenty-crystal phonics sessions cover two worlds; ten-word sessions cover one. Gags rotate through colored prouts,
fixed rainbow climbs, trampoline bounces and a magic hat. Answers use enlarged responsive typography.
Engine license/checksum provenance remains under vendor/phaser; no runtime CDN/build dependency.
Run tools/test-prototype-browser.py and tools/test-checkpoints-browser.py with the local server for the main game.
The existing words/rewards browser scripts target classic.html. Real Safari/iPad listening/performance need device review.

Rainbow geometry and bird trajectories live in js/prototype/travel.js. The bridge stays in world coordinates;
hero feet and crystals use walkingPoint so they follow the same surface. Keep camera framing clear of the HUD
on portrait phones. Birds, animal companions and ambient scenery keep moving while questions are visible; explicit pause stops the scene, and reduced motion keeps them still.
The pause dialog freezes the Phaser scene and gates pending answer delays; leaving cancels the old session token.
Run tools/test-rainbow-browser.py for real climbing, pause/resume, rotation and repeated scene-reset checks.

## Direct activity menu and shared narrator

The main menu contains exactly four chapter tiles in a 2×2 grid: Les lettres, Les sons, Les mots, Les phrases. CHAPTERS in js/prototype/model.js assigns the thirteen MENU_ITEMS once each (2/3/3/5). Selecting a chapter reveals its activities; leaving a game returns to that chapter and Les chapitres returns to the four-tile home. The child's menu has no progress notebook; since 20 Nov the owner wants a parents-only progress view inside « Aide aux parents » (see below).
Phoneme activities/data/audio and their generators have been removed at the owner's request. Existing local letter
and word practice stays in the background for revision; gift balances/spins and world history remain intact.
Both main and classic word activities use `W:` prompts through the shared recorded audio engine. New word prompts
use Piper fr_FR-siwis-medium, pitch 1.0, rate 0.85, and the existing French ASR verification. No browser TTS fallback.
Scenery and original UI icons remain in js/prototype/scenery.js and js/illustrations.js; keep SVG rendering light.
Run tools/test-menu-browser.py for direct selection, real audio decoding, replay cancellation and failure hints.

## Retina rendering, habitats and animal companions

Phaser 4 ignores the old game-config resolution option. js/prototype/rendering.js computes a real backing buffer
(up to DPR 2, about six million pixels) with CSS scaling. Keep Scale.NONE + explicit resize, the camera's density
factor, and ResizeObserver/window-resize cleanup together. Do not reintroduce a CSS-sized low-resolution canvas.
Sprites rasterize at 2× density with explicit display sizes; panoramas stay bounded at 2400×933 to limit memory.
Native filled pathRibbon geometry avoids translucent wide-stroke seams. Keep foreground foliage clear of Paillette.

Seven stable world IDs now represent meadow, forest, tropical jungle, beach, ice, clouds and moon. Saved numeric world
progress keeps cycling across those IDs. Six to eight animal companions per scene come from animals.js; new props and habitat
art live in habitats.js. Animals and particles continue during questions, pause freezes the entire scene, and reduced
motion skips travel gags. Gag 6 varies with habitat; the old prout/rainbow/boing/hat schedule stays intact. Clear all
props and effects on completion, return, reset and exit. Run tools/test-variety-browser.py alongside the existing
main/checkpoint/menu/rainbow suites. No educational content, audio or reward accounting should change for artwork.

The world-name button opens the seven-world picker. Habitat changes preserve the current question, crystals, checkpoints and reward accounting. The preferred starting habitat is saved separately as licorne.world-choice.v1; completion history stays in licorne.adventure.v1. Disable habitat changes during travel/answer feedback; the picker pauses the scene and resumes the existing question on close. Run tools/test-world-picker-browser.py for selection, persistence, ambient motion and pause/reduced-motion checks.

## Living world graphics

`wildlife.js` owns cached layered parts and grounded gait/turn poses for rabbit, fox, turtle, hedgehog, deer and cow. Meadow/forest have eight companions; other habitats have six. Keep foot targets in world space, sole rotation level and opaque turn poses mutually exclusive. Never restore whole-body squeeze/dissolve turns. `atmosphere.js` owns shared spatial wind, fixed-trunk/moving-canopy trees, individual sprigs, articulated flying birds, drifting leaves and restrained ground light. All ambient motion follows the scene clock and must freeze on pause/picker and stay static for reduced motion.

`world.js` reuses matching initial scenery and culls off-screen containers/joint work. Avoid heavyweight SVG filters, new per-frame game-object allocation, and texture growth on reset. Keep the Retina buffer limit and buffer-before-CSS-zoom resize order. The independent iteration record is docs/graphics-upgrade-review.md; tools/graphics-lab.html is a development-only six-species live showcase. Run tools/test-living-world-browser.py and tools/test-world-picker-browser.py with the local server; `--browser-path` supports installed Chrome on macOS.


## Sentence activities

`js/data/sentences.js` defines 24 three-word and 24 five-word French sentences and four activity cards in Les phrases: visible model or listening only, at each length. `js/sentences/model.js` selects ten distinct sentences and guarantees genuinely shuffled, lowercase tiles without punctuation. `SentenceAdventureSession` in `js/prototype/model.js` accepts the next word by text, so duplicate written words are interchangeable, while used tile IDs cannot be reused. Partial answers never advance the world, score, mastery or rewards. Wrong words use the existing checkpoint rules; recover/next clears the assembly and unique credit protects replayed sentences.

`app.js` renders the visible model only for copying activities. Clear `sentenceTarget` for listening activities, including audio failure, and retain partial assembly across replay, pause and world selection. Complete sentences use full `S:<id>` MP3 recordings through the shared narrator, rate .85/pitch 1.0, generated and ASR-verified with `build_voice.py`. Never add device speech or text fallbacks that reveal hidden models. Local practice is namespaced by activity in `licorne.sentences.v1`; the existing word save stays separate. The classic fallback retains its original eight activities. Run `tools/test-sentences-browser.py` for all four completions, real audio decoding, checkpoint/reward accounting, pause/picker, hidden-model failure recovery and responsive layouts.


## Find the spelling mistake

`js/data/typos.js` curates three nonword misspellings for each of the 24 three-word sentences. `js/sentences/typos.js` builds ten questions with distinct sentences and balanced error positions. Keep sentence word order intact and change exactly one word. The `find-typo` tile appears in Les phrases after the four sentence-building activities. All three choices must look alike before feedback; the corrected sentence is revealed only after selecting the misspelled word. Narration reuses each sentence's verified `S:` recording and never speaks the misspelling. Typo practice lives separately in `licorne.typos.v1`. Use normal AdventureSession checkpoints and unique credits; never update letter mastery for this activity. Clear the correction when retrying or changing modes. Run `tools/typos.test.mjs`, `tools/test-typos-browser.py` and the menu checks. The versioned entry/import URLs refresh cached clients when the menu or app changes.


## Chapters and the family reward wheel

The chapter menu lives in app.js + css/chapters.css. Keep four root tiles in two rows at every screen size. The chapter back button is available inside each chapter; navigation must not mutate learning progress or rewards. Browser checks use tools/browser_menu.py to open chapters through the real UI before choosing a module. tools/test-chapters-browser.py exercises all thirteen starts, responsive navigation, all six deterministic wheel outcomes, legacy gift migration, one real earned spin, classic fallback and normal-motion locking. The shared reward module/import revision must match across main, game.js and words/game.js. Never reintroduce the removed wheel fart animation; the separate adventure prout gags stay unchanged.


## Art pass 4 (painted worlds)

`js/meadow/fauna.js` draws fifty species from thirteen kits listed in `SPEC`; `faunaPose` in `fauna-data.js` is a pure
behaviour loop and must stay deterministic (tests compare poses). Parts are baked with `sprite()` (auto-cropped) and
moved only with CSS transforms. `scenery.js` owns the shared ground brush and props; `habitats.js` returns a scatter
brush per world. Scenery tiles are virtualised in `preview.js` (`syncTiles`, `needBottom`): never go back to baking
every tile up front — it used over 600 MB. Far planes use `LIFT` on wide screens. Road stones are positioned with the
CSS `translate` property so `transform` stays free for animations. While a question is open, animals slow down and
look at the stones (`fauna.update(..., focus)`). Review record: docs/art-pass-4-panel-review.md.

Art pass 5: colour fills are flat on purpose (`wash` caps its noise). Do not bring back blotchy washes, translucent
shadow pools or veils — the owner sees them as grey marks. Shading is done with the `texture` tiles (`speck`, `dash`)
placed where they describe form: under hill crests, along the far edge, under verges, in cast shadows.

Art pass 6: the companion is an original duckling (`makeDuck` in preview.js, variable `pal`); do not draw licensed
characters. Paillette keeps her rig anchors (leg pivots y=-46, head 24,-72, tail -40,-74, ear 42,-134).


## Crossroads 13: question view, crossings and livelier animals

`js/meadow/crossroads.js` draws the question view inside the scene iframe: Paillette seen from behind, wondering
(`?` bubble, head turning door to door), one door per answer. `world.placeChoices(buttons)` returns `true` when the
answers fit (≤3 doors on phones, ≤4 on wide screens, short labels); the host buttons become the door signs
(`data-road-door`, positioned from `scene.roadLayout()`), otherwise they stay as cards in the panel. `world.react`
passes the tapped door to `scene.chooseDoor(index, ok)`: right = door opens with light and she trots in, wrong = the
door rattles and she shakes her head. `app.js` lengthens the feedback pause while `forked` so the child sees it.
The scene measures the host header/HUD/panel (`setForkInsets`) so nothing is hidden; sentences and typo activities
keep their panels. The old stones-on-the-road layout (`data-road-stone` CSS) is no longer used.

`route.js` paints crossings as structures (planked bridge with railings/lanterns, stone/ice arch with parapets,
thick stepping stones, rainbow cloud bridge) over a stream centred under them. Keep to path/ellipse/circle with flat
fills: the tile baker supports nothing else.

`fauna.js`: five adults with different sizes and tempos, walkers get a youngster trailing the parent, other species a
smaller sibling. `update(dt,cam,width,hero)` takes Paillette's position: the nearest small walker trots beside her
(`buddy`), a flyer circles her horn (`visitor`), others turn to look and hop hello as she passes. `faunaPose` stays
pure. All of it stops for reduced motion.

Crossroads 14: each world has its own little houses around the doors (`STYLE` in crossroads.js: stone arch with ivy,
tree house, beach hut, igloo, cloud arch, moon dome, adobe, mushroom) and its own backdrop (ridge, tall trees between
the houses, clouds/stars/planet/rainbow). `CROWN`/`SPREAD` reserve the room each house needs; the answer sign hangs on
the lintel so the door leaf stays visible. `fauna.guests(host)` builds two extra rigs before `scratch` is removed; one
sits beside Paillette in the crossroads, looks around and hops when the answer is right. Canvases inside `.fork-life`
must stay `position:absolute`.

Crossroads 15: `js/meadow/door-signs.js` owns the answer signs (fit decision, hanging/releasing the host buttons,
inset measuring, following the doors every frame, the tapped door). `world.js` only delegates (`placeChoices`,
`world.forked`, `react`). The decision is re-made on every resize/rotation: four word doors on a tablet become panel
cards on a phone and back. A newly loaded world adopts the open question without replaying the fade
(`setRoadChoices(n, true)`), and a rebuild keeps an answer in progress (door stays open). The old stone CSS and the
`roadChoices` framing were removed. Run `node --test tools/door-signs.test.mjs` and
`python3 tools/test-crossroads-browser.py --browser-path <chrome>` (rotations in every world, world change while
walking and right after answering, pause, mistake, words on tablet/phone).

## Performance pass 19

Anything drawn live in the scene SVG (Paillette, duckling, crossroads question view) must use flat colour (`WL`,
`liveSpeck` in preview.js): textured pattern fills repainted every frame were the main cause of lag on phones, and no
SVG `<pattern>` elements are created any more. Only framing trees, hanging branches and waterfalls sway (`windify`);
other plants are baked into tiles. Do not bring back full-screen overlays (grain, vignette, rays, dusk), motes, or
`backdrop-filter` over the scene. Audit record and numbers: docs/performance-19.md.

## Installable web app (PWA)

`manifest.webmanifest`, `sw.js`, `js/pwa.js` (registration, loaded by the four entry pages) and icons in `assets/icons/`.
`js/pwa-files.js` is generated by `npm run pwa` (tools/pwa-files.mjs): rerun it whenever a game file is added or
removed; `npm test` fails if it is stale. Code, pages and JSON are network-first with a 4 s fallback to the stored copy,
so online devices always get the published version and no reload prompt is needed. Stored copies are keyed by path
(`?v=` ignored) and revalidated at most once a day. MP3s are stored on first listen, never at install (91 MB);
hash-named clips are cache-first, the others refresh in the background. Keep every path relative (GitHub Pages
subfolder). The worker never speaks, rewrites content or touches localStorage. Automated browsers
(`navigator.webdriver`) skip registration unless the URL has `pwa=1`, so the existing suites stay uncached.
`tools/serve.py` serves `sw.js` and the manifest. Run tools/test-pwa-browser.py (starts and stops its own server).
On iOS the installed app has storage separate from Safari.
The install button lives inside « Aide aux parents » (`#installApp`, logic in js/pwa.js): it calls the browser's install
prompt where one exists and otherwise shows the Share → « Sur l’écran d’accueil » steps (iOS cannot install from a
button). It hides itself once the game runs as an installed app. Keep it out of the child's main menu.

## Memory pass 20 (world changes)

A Safari memory recording (Mac, 19 Nov) showed 0.6 GB at the menu, rising to 1.8 GB with critical memory pressure
after twelve world changes. Cause: in `js/meadow/world.js` each new scene iframe kept an `error` listener whose closure
held the previous scene, so every world visited stayed alive as a chain. The load/error listeners now remove
each other as soon as either fires. Never let a host-side closure outlive the frame swap while holding
`oldScene`/`oldFrame`. `window.__adventure.setTheme(id)` (debug only) drives tools/test-world-memory-browser.py, which
fails if live documents grow across eight world changes. Record: docs/memory-20.md.

## Le monde des peluches (world 10)

Eleventh painted world, habitat `peluches`: a child's bedroom. It reuses the outdoor planes: the mountains layer is the
wallpapered wall (windows, shelves, pictures, a cubby shelf that tall screens show), the valley layer is the wooden
floor, mid/near carry furniture and big toys, the ground is the carpet with a play-road, the stream is a blue blanket
crossed on cushions (`TONE.peluches` in route.js). `indoor` in preview.js and crossroads.js turns off sun, clouds,
mist, birds, grass tufts and hills. Companions are four plush bears and a plush rabbit (`TEDDY` rig in fauna.js).
All toys are original designs; do not add licensed characters. Props carry stars, hearts and dots, never letters,
so the scenery cannot be confused with an answer. Adding a world means: themes.js, model.js WORLDS + gag map,
habitats.js, fauna-data.js/fauna.js, scenery.js GROUND_DETAIL, crossroads-theme.js, route.js tone, the
illustrations.js icon, prototype/animals.js, `assets/storybook/<habitat>.webp`, and the tests that list habitats.
Saved world counts now cycle over eleven worlds.

## Parents' progress tracking

`js/learning/tracker.js` (pure, tested by tools/tracker.test.mjs) keeps per-day, per-exercise counts
`[correct, wrong, gamesCompleted]` under `licorne.suivi.v1`: no names, no typed answers, 800 days kept. app.js records
every evaluated answer (`tracker.record`, never the partial steps of a sentence) and each finished game; the guided
path records one line per chapter (`parcours:C1`…), except in review/test mode. Tracking must never block or slow an
answer and must not touch mastery, rewards or checkpoints. The view (`js/parents/progress.js`, `css/progress.css`) is
loaded only when a parent taps « Suivi des progrès » in « Aide aux parents »: path score, day/week bar chart with a
family filter, per-exercise table, CSV download (semicolons + BOM; share sheet in an installed iOS app).
Score = mean of the four menu families; each exercise = recent success (about the last 60 answers) × practice
(full from 40 answers). Keep the button inside the parents' help, never in the child's menu.
Run tools/test-progress-browser.py for counting, persistence across reloads, the picker's eleven worlds and the CSV.

## Menu and welcome screens (accueil-2, 20 Nov)

`css/menu.css` is loaded last by index.html and curriculum.html and owns the look of the home card, chapter views,
footer buttons, pause/world/level dialogs and the curriculum header. Titles and buttons there use the bundled display
font `Paillette Display` (Fredoka, OFL, `assets/fonts/`); it is deliberately a separate family name so answer cards
and question text keep their existing font. Do not apply it to anything the child reads as an answer.
The menu card is opaque (no scenery showing through tiles). The `.menu-mascot` image shows only where the card is
centred over the scene's Paillette (width ≤ 650 px and height > 700 px). Chapter tiles stay two rows of two at every
size and must fit the first viewport at 320×568 and 844×390 (tools/test-menu-browser.py, test-chapters-browser.py).
Chapter and workshop tiles use the bold `chapter-*` icons from illustrations.js (`MENU_ICONS` in app.js maps the
pale in-game pictograms for the menu only).

## Paillette 100 jours (parcours.html)

**Voices (30 Nov).** Two voices, each with one job. Robin (`ZLsOpArVEayz7qulwa9E`, cloned) reads what the child reads or decodes: isolated sounds (`P:robin:*`, `RP:oi`), words (the main game's `w:`/`SY:` Robin clips, else `RW:`), invented words (`RX:`) and sentences, variants and oral items (`RS3:`). Guillaume – Narrator says everything else (instructions, stories, questions, options, titles, models, words of the day: `P*:` keys). `build_runtime.need()` turns the key of a reading kind into an R key and `voice_build.py` records R keys with Robin. Keep it so: never mix voices inside one kind.
The 100-mission reading path is its own page with its own code (`js/parcours/`), content (`content/parcours/`, built
from `tools/parcours/` sources by `build_runtime.py`, never edited by hand) and storage key `licorne.parcours.v3`.
Docs: `docs/parcours-v3-implementation.md`, `tools/parcours/README.md`.

- **Voice.** Recorded clips only, never device speech. Parcours lines use ElevenLabs « Guillaume – Narrator » plus the
  existing Robin phonemes and single words (a known exception to the one-voice policy above, pending the owner's
  decision). `audio/parcours/texts.json` holds the text each clip was recorded from: a clip whose text changed is out
  of date and is treated as missing (`js/parcours/voicecheck.js`, mirrored by `tools/parcours/voice_gate.py`). The
  child can start mission d only when every clip of `missionNeeds(content, d)` is usable; `begin()` checks the built
  session again. Captions/test mode are for adults only (`?test` or the parents' switch, off by default). A new spoken
  line goes into the prompt table of `build_runtime.py`; `python3 tools/parcours/voice_gate.py` prints the locked
  missions and the recording queue (characters). **Optional lines** (the « pas de son » line, the interface lines
  `UI_PROMPTS`, variety lines) are listed once, in `OPTIONAL` of `build_runtime.py`, with an optional fallback (a
  required prompt): the content carries them as `voiceOptional` {key: fallback|null}, read by `voicecheck.js`,
  `voice_gate.py` and `voice.js` (an unrecorded optional line says its fallback or nothing, never a sound failure). Only
  shared prompts may be optional, never a word, sentence, option or narration.
- **Child interface.** Answers go on the crossroads doors or on cards by format and screen size only
  (`js/parcours/layout.js`, `layout.test.mjs`: one place per format, at most one top/bottom switch per stop; steps with
  nothing to answer do not count). Spoken options: the speaker plays, the door chooses. Child notices she cannot read
  (« on reprend », training, another window) are spoken prompts (`tell()` in app.js). Reading targets use the bundled
  Andika font (`assets/fonts/`, OFL). Everything a grown-up must take over (parents' area, « Lire avec un grand »,
  mission 99) sits behind one gate, `js/parcours/gate.js` (a number written in words).
- **Sound failures.** `voice.js` reports every clip that cannot be played; the item is then « silent » (its answer is
  not recorded) and two failures in a row open the picture-only « pas de son » screen. Never continue silently.
- **Saved progress.** Schema version `SCHEMA` with step-by-step `MIGRATIONS` in `js/parcours/store.js` (add a test in
  `store.test.mjs`). Unreadable or newer data, and the state before a migration, import or deletion, are copied to
  `licorne.parcours.v3.backups` before anything overwrites them. Workshops use their own slot (`workshop`), a finished
  run is never saved again, its ending waits in `pendingEnd`, pauses are not play time.
- **Offline.** `js/parcours/offline-files.js` is generated by `node tools/parcours/offline_files.mjs` from what the page
  really loads: rerun it whenever such a file is added, removed or changed (`offline.test.mjs` fails when stale).
  `sw.js` keeps it in its own versioned cache and reuses unchanged files by hash; voices are kept on first need
  (`js/parcours/offline.js`), never at install. Never add parcours files to `js/pwa-files.js` by hand.
  One app, one worker (UX r5): index.html (`js/pwa.js`) and parcours.html (`offline.js`) register the same `sw.js`
  on scope `./`; it keeps both lists and never empties one page's cache for the other (`tools/parcours/sw-single-browser.py`).
- **Look of the path (UX r5).** Drawn rewards live in `js/parcours/art.js` (20 plushes, 20 costumes, the wheel's
  prizes, clapping hands: flat original SVG, no emoji, no licensed character). A mission opens on a poster (`#pPoster`:
  painting, painted Paillette, title) until the live scene of its world is in place; the scene pauses 1.2 s after a
  card step starts (camera settled). The live world is released for Livres/Chambre/Parents and after 5 min away from
  the missions (`tools/parcours/world-memory-browser.py`). The wheel's prize is said by optional `RI:prize_*` lines.
- **Review p1 rules (missions 1-30, `validate.py` + `review.test.mjs`).** Spoken texts: a sound (`/a/`) or a Robin clip
  (`{la}` syllable/word, `{l~a}` one continuous glide « llllaaaa », kind `blend`, key `RB:`) always comes after a full
  sentence ending in « : », and no narrator part starts mid-sentence. Every NEW story ends on the Lumi's sound; titles
  name what the story shows. Blending items are curated in `content_blend.py` (`BLENDS`, syllables then continuous
  glides, never a stop held alone); listening games use only `FAMILIAR` pictured words. Stops are heard only in a
  syllable (`graphemes[g].syl`, F1 « pa / la / ma », first-sound game « commence comme papa ? »). `FORMAT_FROM` in
  session.js: no new format on a new-letter day. `reviewPlan()`: a word by picture (F4) or a sentence by scene (F8P)
  at most once in five missions; scenes in `content_scenes.py`. Each mission opens with a HOOK step (hook `PK:` + frame).
- **Review p2 rules (missions 1-30, `validate.py` + `review.test.mjs`).** One new format a mission (`FORMAT_FROM`;
  the order is p3's, below); a new-letter day
  may only bring a listening game. Each opening has its own second line (`stories_v2.FRAMES`, key `PF:`), each new
  letter a bridge line said before the card appears (`bridge`, `PMB:`; the card shows « A a »). Yesterday's word is a
  riddle (`RIDDLES`, `PVQ:`, generic from the definition after day 29): silent pictures, the word said after the
  answer. Blending: 2-3 curated items (`content_blend.BLENDS`), glides of taught continuous sounds ending on a vowel
  (« l~a-m~a » = two held syllables), never the model's clip, a word twice at most and never two missions in a row;
  foils and « non » words rotate (two missions without them). Never « bisou » for u; e/é, u/ou, f/v never side by
  side before their contrast mission; never three F1 on the same trio. Stops: « commence par pa, comme papa ? »
  (`ask`, `PA:`), F1 « Où est-ce écrit ? » (`f1_syl`), words read by pieces (`sylTiles`, `f3_syl`), silent stop stones.
  Isolated continuous sounds use `P:robin:long:*` once `tools/parcours/stretch_sounds.py` has made them (then rebuild
  and rerun `offline_files.mjs`). Pictures an emoji showed wrongly are inline SVG (`stories_v2.DRAWN`).
- **Review p3 rules (missions 1-30, `validate.py` + `review.test.mjs`).** At most three correspondences in each block of
  five missions (`SKILL_DAY`: r 6, o 7, m 9, é 11, u 12, v 26, et/est 24; missions moved, stories kept with their sound;
  `build_runtime.need()` reuses a recording by its TEXT, so a moved unchanged line is never recorded again). Formats:
  F6 4, F5 5, F8 8, last sound 10, F7 10 (= F5 on invented words), F4 14; syllables and held glides are one blending game
  with one instruction (`f2_fusion`). `session.js early1to30`: at most 3 letter questions (F1) a mission, from mission 8
  at least 4 scored reading items, 24 steps (22 for p); a word whose voices a first-and-last-letter reader could guess is
  blended (F3), not scored. Each new letter is blended on its day; a blended word is never heard earlier in the mission.
  u is modelled with « lune » (`l~u~n`), ou with « chou » (`ch~ou`): the clips heard right. et/est are chosen in writing
  (`fw` in the content, F1 `fw` steps, prompt `f1_fw`). Names are met in the opening (hook, frame) or an earlier story
  before they are read; bridges and frames never say the story's answer; review sentences of 29-30 stay in their world.
  Invented words and invented voice foils of 1-30 never sound like a real word (`homophones.py`, wordfreq); close sounds
  (e/é, u/ou, f/v) stay apart in voice foils and dictation stones until their contrast. `content_blend.BLEND_TEXT`: texts
  written for the voice (« la… pain », « llllôôôô ») and the texts of reused glides. `stretch_sounds.py` measures the
  audible part, cuts the voiced tail of ch, slows at most 3× and repeats the steady middle with crossfades (run on the Mac).
- **Review p4 rules (missions 1-30, `validate.py` + `review.test.mjs`).** Audio from the approved sounds, not TTS:
  `stretch_sounds.py` holds each continuous sound on one note by pitch-synchronous overlap-add (`held_audio.py`:
  `--check` prints pitch jumps ≤ 5 % for vowels and the level ripple, so r does not pulse); every held glide (`{l~a}` in a
  model, `l~a-m~a` in `BLENDS`) is assembled by `glides.py` from those sounds (one note, 50 ms equal-power crossfades)
  and played as `P:robin:glide:<spec>`, listed by the build in `glides-plan.json`; never planned for `voice_build.py`
  (until made, its missions stay locked). Syllable blends stay Robin TTS (`BLEND_TEXT`, `REDO_P4`). Run on the Mac:
  stretch_sounds.py, glides.py, build_runtime.py, offline_files.mjs. Validator: a glide's sounds are its word's
  (`GLIDE_PH`; « lait » = l~è, è heard only), a model's glide is not blended within seven missions, no blending foil
  of a new letter's day starts with that letter, every Lumi (world 1) and lantern (world 2) is counted, a real word of
  three sounds or more is pictured or said in a story first, a thing a story brings with « un » is never named with
  « le » or shown in a scene before (cheval, vélo), the same word is never listed twice with the same two voices
  (`vary_pair`). Session: in 1-30 a word reviewed on a later day gets a pair of voices it never had (`freshPair`, from
  the build's `first`/`heardWith`; none left: not reviewed), names are not reviewed, a book reads four scored items,
  a word is shown by picture once (`reviewPlan().early`), authored picture choices (`content_scenes.PIC_FOILS`),
  et / est shown with the gap (`gap`, prompt `f1_fw`); rhymes from mission 9. Test: no identical reading item
  (target and choices) in two missions of 1-30 over eight seeds.
- **Review p5 rules (missions 1-30, `validate.py` + `review.test.mjs`).** Rhymes start in mission 8 (not on a letter
  day): one block (`block`, kept together by `arrange`) after a spoken example (`demo` in the content, a MODEL step with
  pictures, key `PRD:`); a novelty is counted per game, and sentences with voices (F8/READ) count as the three-voice game.
  A « read the word » item (F5) is a word, a name or an announced invented word, never a piece of word
  (`content_known.SYLLABLES`, flag `syl`: blended and built only). Every voice of F5/F7 differs from its target by ONE
  sound or says its sounds in another order (`foils.one_sound`, `session.oneSound`; « al » for « il » allowed via
  `homophones.NOT_CHILD_WORDS`); a voice is never another of the day's invented words. Extra F5 items of 1-30 come from
  the day's words, its story or its new sound (`dayWords`), then the day's unused invented words (F7). Guided blending
  (F3) is on words never read before (`readBefore`, from the build's `first`; checkpoints excepted); a mission with
  nothing new blends its last two invented words. A word heard in the mission (listening game, blending item and its
  pictures, an earlier voice) is never then read; the wake-up's listening games come from the mission before yesterday
  without yesterday's words; « vrai mot ? » of 1-30 shows only the day's new invented words; « et »/« est » are chosen
  in writing only (four gap sentences in M24). 22 steps at most, reading before the eleventh listening item. Sentences
  read (not books) say today's story: each word is in today's opening or narration (`VERB_FORMS`), a character or thing
  is met in the title, opening or an earlier story. Trainings may dictate earlier `build` words: the guard counts them.
  Held glides: `glides-plan.json` carries `source: tts|assembled` per glide (owner's A/B choice, kept by the build;
  default the Robin TTS take `RB:<spec>` unless `content_blend.TTS_HEARD_WRONG`); glides.py still assembles all of them.
  The weak syllable blends have new texts (`content_blend.REDO_P5`, held vowels « laaa… paaain »): new takes.
- **Review p6 rules (missions 1-30, `validate.py` + `session_check.mjs`, run by `build_runtime.py` and `review.test.mjs`).**
  Reading before spelling: three voices on day 4, dictation on day 5 (`FORMAT_FROM`). From mission 4 every mission has
  at least three scored items where she reads a real word or sentence (`isRealReading`; with a, i, l the voices may use
  r and o, she only hears them); from mission 7 no scored reading target comes back the next day (`notAround`: random
  extras and the wake-up's word avoid yesterday's and tomorrow's words); a sentence read, counted or shown with a gap is
  not met again within three missions (books apart), and a sentence counted aloud is never the one read after it; the
  wake-up never counts a sentence again. A word given voices in the content (`vfoils`, or `voiced` when the build
  chooses them) is read with them, never blended first. Voices are one sound away; only a two-sound word may be heard
  in the other order (« il » / « li », never « lové » for « vélo »). A name in the opening acts in the story;
  « ___ a ri » in two missions a world at most; the same blend seven missions apart at least; held glides from mission 3
  (« llllliiii » → lit); papa is 🐻 and Papi 🐻👓 everywhere. Held-vowel blend texts never split a digraph
  (`content_blend.REDO_P6`: « laaa… pain », « ééé… lééé… fant »). Seeds: sessions of 1-30 DO vary with the seed (the
  wake-up, extra items, choice order); `dossier.mjs` used to pass the seed as the learner, so every dossier showed seed 1.
  New invented foils get their `pron.json` line from their tiles (listen to them with the others).
- **Review p7 rules (missions 1-30, `session_check.mjs` + `validate.py` + `review.test.mjs`).** From mission 4 the scored
  words are never the same set as one of the two missions before; from 7 nothing read alone, blended or built is read or
  built the next day or put in its sentences, and a sentence's content words are never yesterday's targets (two
  sentences in a row may share the story's thing); from 8 one dictation word was read 2-7 missions before and not that
  day (`spaced`, kept like the new letter's); a sentence is read once in 1-30, only books reread (a page is an earlier
  sentence of the world or today's story); « a ri / a lu / a mal » two missions a world; contrast days (M17, M20,
  M22-23, M26) give every word with the sound a voice where only it changes (`homophones.NOT_CHILD_WORDS` lets « lé »,
  « fu », « mu », « chu », « lafé » through); u/ou may stand side by side from M22. A first « finit par… » game has a
  `demo`; « commence par pa ? » alternates; the four et/est gaps are one block with a word between.
- **Review p8 rules (missions 1-30, `validate.py` + `session_check.mjs` + `review.test.mjs`).** Every name, thing and action
  of a story question (1-100) is in the day's hook, narration or answer (`stories_v2.QUESTION_WORDS` for the asking itself,
  `Q_TOLD` for other wordings): rewrite a story, recheck its question. Week 1 (M4-M6): no word scored (read or built) two
  days running, « la » / « il » in two missions at most; with a, i, l only four words exist, so M4-M8 read new syllables
  with voices (`voiced` syl, prompt `f5_syl`) and M5 reads Momo's clown word (`pprompt: 'f7_clown'`). A word is built in two
  missions at most, only once read. A common noun of a sentence is not in the next day's sentences (the cabbage, `THREAD`,
  apart). From M20 five scored reading items within 22 steps (the lesson's second letter question goes first). Yes / no
  games of 1-30 alternate. « po » is a fair voice for « pou » (weakFoil exception).
- **Revisions (2 Dec, `js/parcours/revision.js`, `revision.test.mjs`).** A mission done is a yellow stone (it unlocks the
  next one as before); its two revision exercises (R1 sounds/letters, R2 reading) turn it green. Each has 15-20 scored
  items (`REV_MIN`/`REV_ITEMS`/`REV_MAX`, 18 aimed) in three HUD groups (`REV_STOPS`: the stop walk + cheer = two
  breaks), doors then panel in each group, never four alike in a row, no item twice (`itemKey`), the mission's own
  material weighted most then recent missions, one older item in long lists. `buildRevision(content, day, n, learner,
  {seed})` uses only the session builders (exported at the end of session.js), what missions ≤ day taught
  (`FORMAT_FROM`), and only clips some mission ≤ day plays (`revisionAudio` = union of `missionNeeds(d)`, d ≤ day; relaxed
  from `missionNeeds(day)` for the 15-20 items): no new recording. M1-30 also ask first-sound and clap questions about
  pictures already heard, from each word's confirmed `ph` (ambiguous counts left out). Saved
  as `profile.rev[day] = {1, 2}` (schema 3), played in their own slot `revision`. Chest g (plush g + costume g) sits on
  stone 5g+5 and opens when missions 5g+1…5g+5 are green (`openChest`); chests received before stay. Revisions add no
  wheel spin, count in the daily minutes (`store.revisionResting`), record answers with `rev` in the log and in the
  parents' tracker as `parcours:rev` (not in the adults' isolated tests). Look: `css/parcours-rev.css`.
- **Stories.** The narrated layer (hook, narration, story question and its type, options with pictures in worlds 1–2,
  word of the day, home activity) and the world spines come from `tools/parcours/stories_v2.py`, reviewed by a teacher;
  its `apply()` overrides those fields of the content files, which keep the child-read data. The narrator speaks of
  Paillette in the third person, never as her. `validate.py` enforces 30–55-word narrations, ≥ 30 % inference
  questions, options that never sound alike, no held-out word on a card, pictures that are not « always right », and
  each word of the day back in ≥ 2 later stories; `stories.test.mjs` checks the next-day recall (days 2–100).
- **Parents' area.** Human labels only (`insights.js`), no internal keys, no developer commands, no response times;
  the gate is a three-digit number written in words. The family wheel (food, TV) is off until a parent turns it on.
- **Old browsers.** `js/parcours/support.js` (plain script) shows a parent message below Safari/iOS 15.4.
- **Gates.** `PORT=<port> bash tools/parcours/check-all.sh` runs the content build, voice gate, node tests, offline list
  check, eslint, and the browser suites (smoke, extras, flows, presence, stress, crawl, offline); exit code 0 = ready.
  Browser checks assert outcomes (saved state, screens), not only the absence of page errors. Suites that play as the
  child use the voice fixture `?debug&voiced` (voice.js: planned clips count as recorded and are silent; `&unvoiced=KEY`
  keeps a clip missing to lock its mission on purpose); it does nothing without `?debug`, and the guard checks of
  `flows-browser.py` also run on today's recordings. The crawl visits 25 representative missions; `CRAWL=full` all 100.
- **Fables pilot (3 Dec, /home/claude/fables/PILOT-PLAN.md, BIBLE.md, PILOT-NOTES.md).** « Le Lièvre et la Tortue »
  replaces ONLY the told layer of missions 1-10 (title, hook, second line, narration = story + the Lumi's coda,
  question and options, the bridges of M3/M6/M7) and « Lili la coccinelle » of M13; what the child reads, the models,
  games, words of the day and riddles never change (dossiers 1-14 identical but for HOOK/STORY, eight seeds:
  `fables.test.mjs`). Source `tools/parcours/fables.py`; `PARCOURS_STORIES=fables` makes stories_v2/validate.py check
  every rule on the fable layer, and validate.py runs that pass itself (errors « fables: … »); session_check.mjs checks
  both layers. build_runtime.py writes `content.fables` (keys PFT/PFK/PFF/PFN/PFC/PFQ/PFB/PFA, options share PO:, the
  optional original PFX). `js/parcours/fables.js` `applyStories()` swaps the layer at boot (the Paillette fields kept
  aside, not enumerable, so voicecheck sees one layer); the fable is used only when every clip of it is usable (test
  mode previews it with captions): never a locked mission. Parents' switch « Histoires : Fables / Paillette »
  (`profile.settings.stories`, default fables; the page restarts on a change) in the third parents' tab, with the
  bedtime story (dark dialog, the album's told clips in a row, logged), La Fontaine's text (never played by itself)
  and the go / no-go observations (`profile.fables`, tracker ids `parcours:fable-*`). Album in « Mes livres » from
  mission 10 (`js/parcours/album.js`, `css/parcours-album.css`): captions are lines she read in 1-10 (their own
  recordings), told pages are the episodes' clips, A5 print (`printing-album`). Art: `tools/parcours/fable_art.py`
  → `assets/fables/lievre-tortue/*.svg` (flat, no text) over `meadow.jpg` / `fond-champ.webp`. Checks:
  `node --test tools/parcours/fables.test.mjs`, `python3 tools/parcours/fables-browser.py`,
  `python3 tools/parcours/bible_check.py` (Gate 0 of the bible).
