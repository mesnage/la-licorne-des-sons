# Parcours v3 — implementation status

Plan, content and review rounds: Claude doc *Paillette 100 jours — Committee review and agreed plan* (tabs Final plan v3,
Catalogue, Tests hors jeu, **Implementation iterations**). Branch `feature/parcours-v3`. The current game (`index.html`)
is untouched; the new path is its own page, `parcours.html`, with its own storage key `licorne.parcours.v3`.

## Try it

```sh
python3 tools/parcours/build_runtime.py          # validated sources -> content/parcours/parcours-v3.json + voice plan
node --test tools/parcours/parcours.test.mjs     # 13 tests: content, determinism, length, warm-up, placement, store…
npm run dev                                      # then http://localhost:8080/parcours.html
```

Until the voices exist the page runs in test mode: every missing clip is shown as a caption for the adult (the child
cannot use it yet). `?debug` exposes `window.__parcours` for the browser checks:

```sh
python3 tools/parcours/smoke-browser.py --url http://localhost:8080/parcours.html --days 1,12,45
python3 tools/parcours/smoke-extra.py   --url http://localhost:8080/parcours.html   # placement, wheel, bedroom
```

All checks in one command (starts its own local server; exit code 0 = ready):

```sh
bash tools/parcours/check-all.sh "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

`tools/parcours/stress-browser.py` (part of it) drives the real page: pause/Escape/Back/phone locked in the middle of
the praise, quitting mid-feedback, mashing doors, retries, five reloads, every mp3 refused, storage refusing writes,
every button tappable at 320×568, 390×844, 844×390, 768×1024 and 1024×768 and after a rotation, a double tap on
« Continuer », a second tab, eight missions in a row (one scene, bounded memory), missing voices blocking the start,
and all 100 missions in fast mode.

## Voices (ElevenLabs, « Guillaume – Narrator ») — required before a child plays

Robin's own ElevenLabs voice is not available, so the new lines use « Guillaume – Narrator » (French, standard accent,
male, made for educational voice-overs), the voice already auditioned in `tools/voice/ELEVENLABS.md`. Existing
recordings of single words and phonemes are reused. `--voice robin` switches back if that voice returns.

```sh
python3 tools/parcours/voice_build.py                         # dry run: clips and characters per mission range
python3 tools/parcours/voice_build.py --generate --missions 1-10   # starter pack: about 5,700 characters
python3 tools/parcours/voice_build.py --generate              # everything: 2,007 clips, about 50,000 characters
```

Status (29 Nov): 1,171 of 2,007 clips are generated, which covers every mission from 1 to 56 (and the shared lines).
The monthly ElevenLabs quota (Starter, about 40,000 characters) ran out at mission 59; the remaining 836 clips
(about 21,000 characters) can be generated after the reset on 4 December with the same command. Missions without
their voices do not start for the child (the adult sees how many lines are missing).

`python3 tools/parcours/voice_check.py` listens to every clip with offline speech recognition (Whisper small) and
lists the suspects in `tools/parcours/voice-check.json`: 49 of 1,171, mostly single words and numbers that the
recognizer itself mishears (« deux » heard as « 2 »); invented words are not judged by it and need a human ear.
`voice_build.py --redo KEY,KEY` makes a new take of a clip; a clip whose text changes is regenerated automatically.

Clips are written to `audio/parcours/` with `manifest.json`, in mission order, so an interrupted run is playable up to
where it stopped. Listen to `audio/parcours/review.html` before the pilot. The picture sheet
`tools/parcours/pictures.html` lists the 184 pictured words once, for a parent to tick ambiguous emoji.

## What is built

- **Content**: 100 missions, 709 child-read words, 175 sentences, 256 invented words, 7 worlds; never edited by hand.
- **Engine** (`js/parcours/`): `session.js` (six stops, formats F1–F9, F8P sentence→picture, look-alike foils,
  retrieval warm-up, full instruction only the first time per mission, placement with letters *and* words, remedial
  training, mission 99 review + adult check), `mastery.js` (Leitner boxes, gate ≥ 75 % over 10, status), `store.js`
  (profiles, evidence, response times, minutes, resume), `estimate.js` (duration from clip texts; test fails above 11
  minutes), `steps.js` (renderers), `voice.js` (recorded clips only, never device speech), `parent.js`, `app.js`.
- **Child journey**: painted habitat per world, stop card during each walk, icon HUD with crystals, answers on the
  crossroads doors, pointing hand on the very first choice, help bulb explained once, welcome from Paillette.
- **Rewards**: sticker strip, chest every five missions (plush + costume, shown on shelves in the bedroom), tomorrow's
  sound teased by its voice, optional family wheel (one spin per day, `licorne.rewards.v1`, lands on the drawn prize).
  No streaks, no losses, no timers.
- **Parents**: arithmetic gate; week, sounds (status, accuracy, typical response time), home activities, settings,
  export, delete.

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
- A mission whose voices are missing does not start unless test mode (captions) is on.
- Another tab saving pauses this one, which then takes that progress instead of overwriting it.
- Saved half-missions carry `v: 5`; older ones restart. Errors are kept in `licorne.parcours.diag` (parents' area).

## To check on real devices (cannot be automated here)

- iPad, Safari and home-screen app: sound after locking and unlocking, rotation mid-question, touch on door signs.
- Android phone: the Back gesture during a mission (should pause), sideways layout.
- Real minutes per mission against the 6–7 minute estimate.

## Still to do before merging into the main game

- [ ] Generate the starter pack, listen, and play missions 1–10 with the child (Test H1 before mission 1).
- [ ] Add `parcours.html`, `js/parcours/*`, `css/parcours.css` and `content/parcours/*` to the PWA file list
      (`npm run pwa`) once the uncommitted PWA work on `main` is settled.
- [ ] `npm run check` runs `tools/parcours/validate.py` and the parcours node tests (package.json has uncommitted edits).
- [ ] Specialist listening pass on the invented words; painted pictures if the emoji sheet shows ambiguities.
- [ ] Link from the main menu or the parents' help once the pilot is positive.
