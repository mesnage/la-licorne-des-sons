# tools/parcours — contenu du parcours v3 (100 missions)

Source of truth for the 100-mission reading path agreed in the doc *Paillette 100 jours — Committee review and agreed plan* (tab **Final plan v3**).

| File | Role |
| --- | --- |
| `content_w1_w2.py`, `content_w3_w4.py`, `content_w5_w7.py` | Authored missions (child-read words and sentences, models, oral games, narrated scenes, questions, word of the day, home activity) |
| `stories_v2.py` | What stays of the told layer outside the fables: the words of the day and home activities a fable has none of, `WORLDS` (names, landmarks), `LINES` (shared prompts), `DRAWN` (drawn pictures). It puts every fable in place at import (`fables.overlay()`); the Paillette stories were removed on 6 Dec 2026 |
| `segment.py` | French grapheme segmenter; `SKILL_DAY` = the mission where each correspondence is taught. Fables phase 0: spellings not taught yet have a name (`PENDING_SKILLS`: œu, œ, final -et, silent h; « aî » = ai) and stay undecodable; `NOTE_PROPOSAL` / `planned_day()` for planning only |
| `fables/` | Les Fables enchantées, the only told layer: one module per fable (`f01_lievre_tortue.py` … `f10_grenouille_boeuf.py`), `checks.py` (the generic rules, run by validate.py), `overlay()`; `python3 tools/parcours/fables [status\|check N\|show N\|plan N]`, `selftest.py`. build_runtime.py puts each episode into its mission |
| `fable_art/` | The album pictures: `kit.py` (shared characters, witnesses, scenery, painted backgrounds) and one module per fable (`PAGES`, `ART`); `python3 tools/parcours/fable_art N [--thumbs] [--preview]` writes `assets/fables/<slug>/`, the map's thumbnail and screenshots |
| `bible_check.py` | Gate 0 of the fables plan: every line read in `/home/claude/fables/BIBLE.md` is decodable on its mission |
| `validate.py` | Checks every child-read word against `SKILL_DAY`, function words, repeated sentences, -ent verbs, invented words (wordfreq), builds the dictation distractor tiles, writes the JSON |
| `pseudo_frozen.json` | Invented words, frozen (pending specialist listening pass) |
| `heldout.json` | Tests H1/H7, never shown in the game |
| `render.py` | Regenerates the catalogue tables (markdown) |
| `build_runtime.py` | Validated sources → `content/parcours/parcours-v3.json` (runtime missions), `voice-plan.json`, `pictures.html` |
| `emoji.json` | Word → picture (emoji) |
| `stretch_sounds.py` | Long copies of Robin's isolated continuous sounds (≥ 0.6 s of AUDIBLE sound). Review p4: held on one note by pitch-synchronous overlap-add (`held_audio.py`) instead of a slowed, looped middle (whose pitch jumped back at every repeat: i +30 %, u ≈ 40 %; r pulsed); the voiced release of ch cut first; into `audio/phonemes-robin/long/` with a provenance note; `--check [--out DIR]` prints audible length, note, pitch jump, pitch range and level ripple, exit 1 when a sound misses a target (jump ≤ 5 % vowels, ≤ 8 % voiced consonants; ripple ≤ 15 %, hisses ≤ 25 %); adds `P:robin:long:*` to `audio/manifest.json` |
| `held_audio.py` | Review p4: numpy + ffmpeg DSP shared by the two audio tools below: pitch tracking (YIN), the flattest loud stretch of a recording and its note, pitch marks, TD-PSOLA holding on one note (the recorded spectrum, no loop seam, every held grain at one level), random constant-power grains for hisses, measures (audible length, largest pitch jump between two 10 ms frames, level ripple) |
| `glides.py` | Review p4: the held glides of the models and blending items (« l~a », « l~a-m~a », « m~ou~ch ») assembled from the approved isolated sounds (consonant 0.55 s with its onset, vowel 0.6 s with its release, all on the first vowel's note, 50 ms equal-power crossfades, 0.3 s between held syllables) into `audio/phonemes-robin/glides/` with `provenance.json`; adds `P:robin:glide:<spec>` to `audio/manifest.json`. The list comes from `glides-plan.json` (written by `build_runtime.py`); `--check [--out DIR]` renders into a temporary folder and prints notes, joins and pitch jumps |
| `homophones.py` | Review p3: an invented word or invented voice foil that SOUNDS like a common French word (wordfreq list read with `oral_check.phonemes`, é = è) or an article + word (« lavu » = la vue): refused in missions 1-30 by `validate.py`, counted as a warning after |
| `voice_build.py` | Generates the missing clips with Guillaume (ElevenLabs) on the Mac (`--generate`; without it: a dry run with the count and characters); `--missions 1-10`, `--only PE:` |
| `parcours.test.mjs` | Node tests of the engine (`node --test tools/parcours/*.test.mjs` runs all of them) |
| `smoke-browser.py`, `smoke-extra.py` | Browser checks at 390×844 with Playwright and Chrome |
| `stress-browser.py` | Interruptions, taps, reloads, failures, five screen sizes, memory, all 100 missions |
| `flows-browser.py` | State machine and safety paths: voice guard, workshop vs mission, pause clock, final walk, no sound, old browsers, parents' gate and area, reading with a grown-up behind the same gate, backup import |
| `crawl-browser.py` | Child steps at five sizes: target sizes, nothing off-screen or covered, words fit, voice matches the screen, one answer place per format. By default 25 missions spread over the seven worlds and the four workshops (about a quarter of the time); `CRAWL=full` (or `--days 1-100`) crawls all 100 missions |
| `path-browser.py` | UX r2: home → today's world path → the seven worlds → mission → ending → the path (Paillette walks to her new stone), the adults' test mode in its own progress, at 1024×768, 390×844 and 844×390 |
| `revision.test.mjs` | Revisions (2 Dec): two per mission for all 100, 15-20 questions in three groups, no item twice, varied formats, centred and spaced, only taught letters/words/formats, deterministic, every clip recorded and played by a mission up to that day, yellow/green stones, chests on five green stones, the version 2 → 3 save |
| `e1-browser.py` | Review E1: the sentence put in order, « Je relis » (three readings, the previous book) and the accent notes in a real browser at two sizes |
| `map.test.mjs` | UX r2: the seven worlds and their stones (`js/parcours/map.js` worldModel), pictures present |
| `pwa-browser.py` | The installable game: one worker, the old parcours.html bookmark, the manifest, removed games' caches pruned, offline start; starts its own server |
| `offline-browser.py` | Offline: install, no network (missions 1 and 58), a deployment; starts and stops its own server |
| `session_check.mjs` | Review p6: rules only the built sessions of 1-30 show (three real reading items from mission 4, nothing read the day before from 7, no sentence again within three missions, one-sound voices); run by `build_runtime.py` (exit 1) and `review.test.mjs` |
| `voice_gate.py` | Locked missions and the recording queue (characters); optional lines (`content.voiceOptional`) never lock a mission; exit 1 only when the game's voice guard is unsafe |
| `offline_files.mjs` | Generates `js/parcours/offline-files.js` (what the page needs offline); `--check` |
| `*.test.mjs` | Node tests: engine (`parcours`), saved progress (`store`), voice guard and optional lines (`voicecheck`), parents' area (`insights`), offline list (`offline`), stories and words of the day (`stories`), where answers go and the interface lines (`layout`) |
| `fables.test.mjs`, `fables-browser.py` | The fables: every mission carries its fable's told layer, the voice guard asks for its clips, album, bedtime, old saves that chose the Paillette stories; browser at 390×844, 844×390, 1024×768 with silent MP3s |
| `check-all.sh` | Every check above in one command (own local server); exit code 0 = ready |

```sh
pip install wordfreq            # once
python3 tools/parcours/validate.py --json content/parcours/parcours-v3.json   # exit 1 on any error
```

```sh
python3 tools/parcours/build_runtime.py   # what the game reads (runs the validator first)
```

Never edit `content/parcours/parcours-v3.json` by hand: change the sources, re-run the validator.
Child-read words ending in a silent verb `-ent` carry a `+` (`chantent+`).

## Review p3: clips to record again

The texts of these blends changed (`content_blend.BLEND_TEXT`), so `voice_build.py --generate` records them again
(new take, nothing else to pass): `RB:la-pin`, `RB:sa-pin`, `RB:pou-ssin`, `RB:ca-deau`, `RB:l~o`, `RB:r~é`, `RB:f~é`,
`RB:n~é`, `RB:m~é-m~é`, `RB:r~ou` (`content_blend.REDO_P3`). The u and ou models no longer use `RB:l~u` / `RB:l~ou`
(heard « non » and « l'eau »): they use `RB:l~u~n` (« lune ») and `RB:ch~ou` (« chou »), already heard right; the
souris glide is `RB:s~ou~r~i` (heard « souris »). Listen to all of them before the pilot.

## Review p4: audio built from the approved sounds (run on the Mac)

```sh
python3 tools/parcours/stretch_sounds.py --check      # table only (temporary folder); add --out /tmp/long to listen
python3 tools/parcours/glides.py --check              # the same for the glides of glides-plan.json
python3 tools/parcours/stretch_sounds.py              # writes audio/phonemes-robin/long/ + provenance, manifest keys
python3 tools/parcours/glides.py                      # writes audio/phonemes-robin/glides/ + provenance, manifest keys
python3 tools/parcours/build_runtime.py               # the content now plays P:robin:long:* and P:robin:glide:*
node tools/parcours/offline_files.mjs
python3 tools/parcours/voice_build.py --generate --missions 1-30   # the TTS lines that changed (syllables ca-nard,
                                                                    # ba-nane, me-lon, che-val, ro-bot; new texts)
```

Held glides are never sent to the TTS any more: until `glides.py` has run, the missions that need one stay locked for
the child (voice gate). Listen once to `audio/phonemes-robin/long/` (a, i, o, u, r first) and to the glides with é
(`r~é`, `f~é`, `n~é`, `m~é-m~é`) and `l~o` before the pilot.

## Review p5: glide versions (A/B) and blends to record again

Each held glide of `glides-plan.json` has `source`: `assembled` (glides.py, from the approved sounds) or `tts` (the older
Robin take `RB:<spec>`, kept). The owner listens to both and edits `source`; `build_runtime.py` keeps the choice and
plays that version (default: the TTS take where one exists and was heard right, see `content_blend.TTS_HEARD_WRONG`).
`glides.py` assembles every glide whatever its source, so the A/B page always has both. Nothing is deleted.

The eight syllable blends still heard wrongly have new texts with held vowels (`content_blend.REDO_P5`: la-pin, sa-pin,
ba-teau, ca-mion, fu-sée, é-lé-phant, pou-ssin, pa-ra-pluie); `voice_build.py --generate --missions 1-30` records them
with the other new lines (one-sound voices, Lara, or, relu, new sentences). Listen to them before the pilot.

## Review E1 (2 Dec, /home/claude/final/EDU-PLAN.md): education corrections

- Content: M63 says when e reads è (and double letters), M85 without « parfum »/« ours », « ille » on 88 and
  ail/eil/euil/ouil on 89 (one stone each, the same as the card), -ent tested by one cat or several (96), c'est on 55,
  accent notes (`content_w5_w7.NOTES`), golden pages at the end of each book, the queen as the guardian (99-100).
- Scenes (`content_scenes.py`): from mission 31 a sentence read with pictures is always a scene, never single-word pictures.
- New steps (session.js): `REREAD` « Je relis » (listen, read together, read alone; never timed) in the sentence (from
  25), fluency and book missions (a book first rereads the previous one); a sentence put in order (`F6` with `order`)
  in 13, 25, 32, 48, 68 and in the revisions; 22 steps at most from world 3.
- Revisions (revision.js): an opening and an ending in the world's story (`rev_w1-7`, `rev_one/two`, `rev_end1/2`), a
  neutral word recall (`rev_vocab`, one at most), a story question already heard in R2, two read-aloud moments, R1 of
  worlds 3-7 with ≤ 4 letters, ≤ 3 short dictations and words read, R2 spaced over missions d-3..d-10, eleven et/est gap
  sentences (`content_w1_w2.FW_REV`), stops heard with o, i, u from world 3.
- New lines are optional where the game can do without them (`OPTIONAL` in build_runtime.py); the dry run of
  `voice_build.py` lists them all. Notes: /home/claude/final/edu2/DEV-NOTES.md.
