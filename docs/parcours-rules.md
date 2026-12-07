# Paillette's 100 missions — content and session rules from the reviews

The rules the reviews of the reading path settled (missions 1-30 first, then the whole path). `validate.py`, `session_check.mjs` (run by `build_runtime.py`) and the node tests enforce them; keep them when you change content or the session builders. Short form of the project rules: CLAUDE.md.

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
  may only bring a listening game. Each opening has its own second line (the fable's `frame`, key `PFF:`), each new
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
  of a new letter's day starts with that letter, every Lumi of world 1 is counted, a real word of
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

## The told layer: Les Fables enchantées (6 Dec 2026: the only stories)

Ten La Fontaine fables, one per ten missions (`tools/parcours/fables/f01…f10`, bible /home/claude/fables/BIBLE.md),
tell every mission: title, opening (hook + second line), narration (the episode's story + the Lumi's coda on a new
sound + La Fontaine's moral on the fable's last mission), question and options, bridges, a word of the day of their
own on some days, a few decoded lines of their own (`read`, at most two a mission). `stories_v2.py` puts them in place
at import (`fables.overlay()`); `build_runtime.py` writes `content.fables` (keys PFT/PFK/PFF/PFN/PFC/PFQ/PFB/PFA/PFM,
options PO:, the optional original PFX) and puts each episode into its mission (`_bake`), so the game plays the
missions as they are. What the child reads, the models, games and riddles are the path's (`content_*.py`); the words of
the day and home activities a fable has none of are in `stories_v2.STORIES`. The narrator speaks of Paillette in the
third person, never as her. `validate.py` enforces 30–55-word narrations, ≥ 30 % inference questions, options that
never sound alike, no held-out word on a card, pictures that are not « always right », and each fable word of the day
back in later episodes; `stories.test.mjs` checks the next-day recall. A fable's own decoded line is a sentence of its
mission marked `fable` (read on its day just after the mission's first sentence, never the sentence put in order, never
in the mission's « Je relis » text: `session_check.mjs fableReadProblems`). Albums in « Ma bibliothèque » (album.js),
the bedtime story and La Fontaine's text (never played by itself) in the parents' « Histoires » tab. Checks:
`fables.test.mjs`, `fables-f1.test.mjs`, `fables-i2.test.mjs`, `fables-browser.py`, `fables-map-browser.py`,
`python3 tools/parcours/fables check`, `bible_check.py`.
