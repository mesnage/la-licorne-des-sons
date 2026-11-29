# tools/parcours — contenu du parcours v3 (100 missions)

Source of truth for the 100-mission reading path agreed in the doc *Paillette 100 jours — Committee review and agreed plan* (tab **Final plan v3**).

| File | Role |
| --- | --- |
| `content_w1_w2.py`, `content_w3_w4.py`, `content_w5_w7.py` | Authored missions (child-read words and sentences, models, oral games, narrated scenes, questions, word of the day, home activity) |
| `segment.py` | French grapheme segmenter; `SKILL_DAY` = the mission where each correspondence is taught |
| `validate.py` | Checks every child-read word against `SKILL_DAY`, function words, repeated sentences, -ent verbs, invented words (wordfreq), builds the dictation distractor tiles, writes the JSON |
| `pseudo_frozen.json` | Invented words, frozen (pending specialist listening pass) |
| `heldout.json` | Tests H1/H7, never shown in the game |
| `render.py` | Regenerates the catalogue tables (markdown) |
| `build_runtime.py` | Validated sources → `content/parcours/parcours-v3.json` (runtime missions), `voice-plan.json`, `pictures.html` |
| `emoji.json` | Word → picture (emoji) |
| `voice_build.py` | Generates the missing clips with Robin (ElevenLabs) on the Mac; `--missions 1-10` = starter pack |
| `parcours.test.mjs` | Node tests of the engine (`node --test tools/parcours/parcours.test.mjs`) |
| `smoke-browser.py`, `smoke-extra.py` | Browser checks at 390×844 with Playwright and Chrome |
| `stress-browser.py` | Interruptions, taps, reloads, failures, five screen sizes, memory, all 100 missions |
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
