# tools/parcours — contenu du parcours v3 (100 missions)

Source of truth for the 100-mission reading path agreed in the doc *Paillette 100 jours — Committee review and agreed plan* (tab **Final plan v3**).

| File | Role |
| --- | --- |
| `content_w1_w2.py`, `content_w3_w4.py`, `content_w5_w7.py` | Authored missions (child-read words and sentences, models, oral games, narrated scenes, questions, word of the day, home activity) |
| `stories_v2.py` | The narrated layer of every mission (reviewed by a teacher): hook, narration, story question and its type, options and their pictures (worlds 1–2), word of the day, home activity; `WORLDS` (name, landmark, story spine) and `LINES`. `apply()` replaces `narr`, `q`, `a`, `foils`, `vocab` and `home` of the content files; `python3 tools/parcours/stories_v2.py` prints the author's report |
| `segment.py` | French grapheme segmenter; `SKILL_DAY` = the mission where each correspondence is taught |
| `validate.py` | Checks every child-read word against `SKILL_DAY`, function words, repeated sentences, -ent verbs, invented words (wordfreq), builds the dictation distractor tiles, writes the JSON |
| `pseudo_frozen.json` | Invented words, frozen (pending specialist listening pass) |
| `heldout.json` | Tests H1/H7, never shown in the game |
| `render.py` | Regenerates the catalogue tables (markdown) |
| `build_runtime.py` | Validated sources → `content/parcours/parcours-v3.json` (runtime missions), `voice-plan.json`, `pictures.html` |
| `emoji.json` | Word → picture (emoji) |
| `stretch_sounds.py` | Long copies of Robin's isolated continuous sounds: ≥ 0.6 s of AUDIBLE sound (silences not counted), the voiced release of ch cut first, the steady middle slowed at most 3× (ffmpeg `atempo`, pitch kept) then repeated with raised-cosine crossfades, into `audio/phonemes-robin/long/` with a provenance note (`--check` renders in a temporary folder and prints the table); adds `P:robin:long:*` to `audio/manifest.json` (run on the Mac, then `build_runtime.py` and `offline_files.mjs`; listen to the « loop » clips first) |
| `homophones.py` | Review p3: an invented word or invented voice foil that SOUNDS like a common French word (wordfreq list read with `oral_check.phonemes`, é = è) or an article + word (« lavu » = la vue): refused in missions 1-30 by `validate.py`, counted as a warning after |
| `voice_build.py` | Generates the missing clips with Robin (ElevenLabs) on the Mac; `--missions 1-10` = starter pack |
| `parcours.test.mjs` | Node tests of the engine (`node --test tools/parcours/*.test.mjs` runs all of them) |
| `smoke-browser.py`, `smoke-extra.py` | Browser checks at 390×844 with Playwright and Chrome |
| `stress-browser.py` | Interruptions, taps, reloads, failures, five screen sizes, memory, all 100 missions |
| `flows-browser.py` | State machine and safety paths: voice guard, workshop vs mission, pause clock, final walk, no sound, old browsers, parents' gate and area, reading with a grown-up behind the same gate, backup import |
| `crawl-browser.py` | Child steps at five sizes: target sizes, nothing off-screen or covered, words fit, voice matches the screen, one answer place per format. By default 25 missions spread over the seven worlds and the four workshops (about a quarter of the time); `CRAWL=full` (or `--days 1-100`) crawls all 100 missions |
| `offline-browser.py` | Offline: install, no network (missions 1 and 58), a deployment; starts and stops its own server |
| `voice_gate.py` | Locked missions and the recording queue (characters); optional lines (`content.voiceOptional`) never lock a mission; exit 1 only when the game's voice guard is unsafe |
| `offline_files.mjs` | Generates `js/parcours/offline-files.js` (what the page needs offline); `--check` |
| `*.test.mjs` | Node tests: engine (`parcours`), saved progress (`store`), voice guard and optional lines (`voicecheck`), parents' area (`insights`), offline list (`offline`), stories and words of the day (`stories`), where answers go and the interface lines (`layout`) |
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
