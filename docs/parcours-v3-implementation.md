# Parcours v3 — implementation status

Plan, content and review rounds: Claude doc *Paillette 100 jours — Committee review and agreed plan* (tabs Final plan v3,
Catalogue, Tests hors jeu, **Implementation iterations**). Branch `feature/parcours-v3`. The current game (`index.html`)
is untouched; the new path is its own page, `parcours.html`, with its own storage key `licorne.parcours.v3`.

## Try it

```sh
python3 tools/parcours/build_runtime.py          # validated sources -> content/parcours/parcours-v3.json + voice plan
node --test tools/parcours/*.test.mjs           # engine, saved progress, voice guard, parents' area, offline list
npm run dev                                      # then http://localhost:8080/parcours.html
```

A mission whose voices are missing or out of date is locked for the child. Adults can try it in test mode (`?test`,
or the switch in the parents' settings, off by default): every missing clip is then shown as a caption.
`?debug` exposes `window.__parcours` for the browser checks. While the recordings wait (every mission is locked until
the next ElevenLabs quota), the suites that play as the child add the debug-only voice fixture `?debug&voiced`: every
planned clip counts as recorded and is said as silence, so the child's own flow runs (guard on, no captions, real
recordings played and real failures reported); `&unvoiced=KEY,KEY` keeps those clips missing, which locks their mission
on purpose (the guard tests in `flows-browser.py` and `stress-browser.py`). Without `?debug` the fixture does nothing.

```sh
python3 tools/parcours/smoke-browser.py --url http://localhost:8080/parcours.html --days 1,12,45
python3 tools/parcours/smoke-extra.py   --url http://localhost:8080/parcours.html   # workshops, wheel, bedroom
python3 tools/parcours/flows-browser.py --url http://localhost:8080/parcours.html   # state bugs and safety paths
python3 tools/parcours/offline-browser.py                                           # offline (own server)
python3 tools/parcours/crawl-browser.py --url http://localhost:8080/parcours.html   # 25 missions + workshops, 5 sizes
CRAWL=full python3 tools/parcours/crawl-browser.py --url …                          # all 100 missions (≈ 36 min)
```

All checks in one command (starts its own local server; exit code 0 = ready):

```sh
PORT=8765 bash tools/parcours/check-all.sh "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

`tools/parcours/crawl-browser.py` (part of it) visits every child step of 25 missions spread over the seven worlds and
every mission kind, and of the four workshops, at five sizes: targets at least 56 px (answers 64 px), nothing off-screen
or covered, words fit, the voice only names controls that are on screen, one answer place per format and at most one
switch per stop; `CRAWL=full` crawls all 100 missions.
`tools/parcours/stress-browser.py` (part of it) drives the real page: pause/Escape/Back/phone locked in the middle of
the praise, quitting mid-feedback, mashing doors, retries, five reloads, every mp3 refused, storage refusing writes,
every button tappable at 320×568, 390×844, 844×390, 768×1024 and 1024×768 and after a rotation, a double tap on
« Continuer », a second tab, eight missions in a row (one scene, bounded memory), missing voices blocking the start,
and all 100 missions in fast mode (as the child, with the voice fixture). `flows-browser.py` checks the state machine (a workshop never replaces a
half-finished mission, pauses are not play time, a mission finished during its final walk stays finished and shows its
ending once, the parents' area survives another tab), the voice guard on today's recordings and on a fixture with one
clip kept missing, the « pas de son » screen, old browsers, the parents' gate and area, « Lire avec un grand » and
mission 99 behind the same gate, and importing a backup. `offline-browser.py` installs the worker, stops its server and plays missions 1 and 58
with zero failed requests, then simulates a deployment.

## Voices (ElevenLabs, « Guillaume – Narrator ») — required before a child plays

Robin's own ElevenLabs voice is not available, so the new lines use « Guillaume – Narrator » (French, standard accent,
male, made for educational voice-overs), the voice already auditioned in `tools/voice/ELEVENLABS.md`. Existing
recordings of single words and phonemes are reused. `--voice robin` switches back if that voice returns.

```sh
python3 tools/parcours/voice_build.py                         # dry run: clips and characters per mission range
python3 tools/parcours/voice_build.py --generate --missions 1-10   # starter pack: about 5,700 characters
python3 tools/parcours/voice_build.py --generate              # everything: 2,007 clips, about 50,000 characters
```

Status (29 Nov): 1,171 of 2,008 clips are generated, which covers every mission from 1 to 58 (and the shared lines).
The monthly ElevenLabs quota (Starter, about 40,000 characters) ran out at mission 59; the remaining clips can be
generated after the reset on 4 December with the same command. `python3 tools/parcours/voice_gate.py` prints which
missions are locked and the recording queue in characters (new and reworded lines). A clip whose text changed since
it was recorded (`audio/parcours/texts.json`) is never played: its mission stays locked until it is re-recorded.

`python3 tools/parcours/voice_check.py` listens to every clip with offline speech recognition (Whisper small) and
lists the suspects in `tools/parcours/voice-check.json`: 49 of 1,171, mostly single words and numbers that the
recognizer itself mishears (« deux » heard as « 2 »); invented words are not judged by it and need a human ear.
`voice_build.py --redo KEY,KEY` makes a new take of a clip; a clip whose text changes is regenerated automatically.

Clips are written to `audio/parcours/` with `manifest.json`, in mission order, so an interrupted run is playable up to
where it stopped. Listen to `audio/parcours/review.html` before the pilot. The picture sheet
`tools/parcours/pictures.html` lists the 179 pictured words once, for a parent to tick ambiguous emoji.

## What is built

- **Content**: 100 missions, 709 child-read words, 175 sentences, 256 invented words, 7 worlds; never edited by hand.
- **Engine** (`js/parcours/`): `session.js` (six stops, formats F1–F9, F8P sentence→picture, look-alike foils,
  retrieval warm-up, full instruction only the first time per mission, remedial training, mission 99 review + adult
  check), `mastery.js` (Leitner boxes, gate ≥ 75 % over 10, status), `store.js` (profiles, evidence, minutes, resume;
  schema 2 with migrations, backups, import), `estimate.js` (duration from clip texts; test fails above 11 minutes),
  `steps.js` (renderers), `layout.js` (doors or cards, by format and screen size), `voice.js` (recorded clips only,
  never device speech; reports failures; optional lines say their fallback or nothing), `voicecheck.js` (which clips
  are current, which missions are open, the optional lines), `gate.js` (the adults' gate), `offline.js` (worker, voices
  kept ahead), `insights.js` (what the parents see), `parent.js`, `support.js` (old browsers), `app.js`.
- **Child journey**: painted habitat per world, stop card during each walk, icon HUD with crystals, answers on the
  crossroads doors, pointing hand on the very first choice, help bulb explained once, welcome from Paillette.
- **Rewards**: sticker strip, chest every five missions (plush + costume, shown on shelves in the bedroom), tomorrow's
  sound teased by its voice, optional family wheel (off until a parent turns it on; one spin per day,
  `licorne.rewards.v1`, lands on the drawn prize).
  No streaks, no losses, no timers.
- **Parents**: gate (a three-digit number in words on a keypad; the same gate opens « Lire avec un grand » and
  mission 99's adult check, after the voice asks her to fetch a grown-up); the week (one concrete action, first answers per
  family with reading apart from listening, minutes without pauses, last missions, reading aloud), sounds (status,
  first-try score in the letter game, real confusions, last reading mistakes), « Jouer ensemble » and home activities,
  settings (wheel, test mode, voices, offline, backup with export/import/restore, diagnostics).

## Pedagogy rules (rounds 7–9)

- No starting game: every child starts at mission 1 (letters seen at school still skip their explanation).
- Home: « L'aventure » plus four revision workshops (Les lettres, Les sons, Les mots, Les phrases), ten items each
  on what the adventure has taught, weakest first; « Les sons » opens on day one.
- Listening games: the word first, then one explicit question (« commence par… », « finit par… »), the sound's
  letter on a card, « oui / non » under the thumbs; `tools/parcours/oral_check.py` (run by the validator) refuses
  wrong first/last sounds, accent-dependent syllable counts, non-rhymes and same-sounding « pas pareil » pairs.
- Nothing the voice reads may contain sound notation (/a/) or stretched letters (aaaa): the build cuts them out and
  inserts the recorded phoneme; word audio is the word alone (never the old `W:` « Trouve le mot… » prompts).
- Words of the day: concrete, pictured, tied to the story, recalled the next day in the warm-up.
- Sentence game: wrong versions differ by one grapheme in one word (« une orange » / « une otange »).

## Stability rules (rounds 4–6)

- Every delayed action in a mission carries the session token and waits while paused (`whenRunning`, `alive`).
- Pause button, Escape, Back and a hidden page all open the same picture-only pause screen; « ▶ » replays the item.
- Nothing is recorded while paused or off screen; a first answer is recorded once; answer times exclude pauses;
  an item brought back after two misses is not brought back again; taps are ignored for 0.9 s after a miss.
- Sideways phones (height < 540) and phones narrower than 360 px use answer cards, never doors.
- A mission whose voices are missing or out of date does not start unless an adult turned test mode on.
- A clip that cannot be played marks its item « silent » (the answer is not recorded); two in a row open the
  picture-only « pas de son » screen (retry, house), logged for the parents.
- A workshop has its own slot; pauses stop the play clock; a finished mission is never saved again and its ending is
  shown once (`pendingEnd`), even after a quit during the final walk or a reload.
- Another tab saving pauses this one, which then takes that progress instead of overwriting it.
- Saved half-missions carry `v: 5`; older ones restart. Errors are kept in `licorne.parcours.diag`, sound failures in
  `licorne.parcours.sound` (parents' area). Saved data has a schema version with migrations; unreadable data is
  copied to `licorne.parcours.v3.backups` before anything overwrites it.
- Offline: `sw.js` keeps the page's files (`js/parcours/offline-files.js`, generated) in their own cache; voices of
  the session and of the missions ahead are kept through the worker. Browsers older than Safari/iOS 15.4 get a
  message for the parents.

## To check on real devices (cannot be automated here)

- iPad, Safari and home-screen app: sound after locking and unlocking (the « pas de son » screen should appear only if
  the sound really stays off), a phone call, rotation mid-question, touch on door signs, offline after installing
  (Partager › Sur l’écran d’accueil), memory over ten missions.
- Android phone: the Back gesture during a mission (should pause), sideways layout.
- Real minutes per mission against the 6–7 minute estimate.

## Still to do before merging into the main game

- [ ] Generate the starter pack, listen, and play missions 1–10 with the child (Test H1 before mission 1).
- [x] Offline: the parcours has its own generated list read by `sw.js` (the main game's `js/pwa-files.js` is not
      touched). Note: rerunning `npm run pwa` today would also add the parcours MP3s to the main list.
- [ ] `npm run check` runs `tools/parcours/validate.py` and the parcours node tests (package.json has uncommitted edits;
      until then `check-all.sh` runs them).
- [ ] Specialist listening pass on the invented words; painted pictures if the emoji sheet shows ambiguities.
- [ ] Link from the main menu or the parents' help once the pilot is positive.
