# Local French /s/ audition

This separate generator preserves the Piper/eSpeak scripts and the game manifest.
It auditions only the /s/ sound, with no spoken instructions or example word.
The configuration is new: the earlier generator and selected voice were unavailable.

Credentials are read from the Git-ignored `.env.local` in the project root.
Never paste the key in chat or add it to frontend code.

```sh
# Offline preview of the exact request (default; no key or network needed)
python3 tools/voice/elevenlabs_s.py

# Requires approval for the read-only ElevenLabs API request
python3 tools/voice/elevenlabs_s.py --list-voices

# After selecting voice_id/name in elevenlabs_s.json and approving generation:
python3 tools/voice/elevenlabs_s.py --generate
```

Each generation makes exactly one request, with no retry or overwrite. MP3 and
settings metadata are saved under `tools/voice/previews/`, ignored by Git and
excluded from the Cloudflare asset upload via the existing `tools` exclusion.
Open the resulting MP3 in a local player, or use `afplay /absolute/path/to/file.mp3`.
Do not serve the whole project with a generic server that could expose `.env.local`.

Listen for a clear, sustained, unvoiced /s/: no added vowel, letter name “esse”,
word, or instruction. Playback/decoding checks cannot establish phonetic accuracy.
The sample remains unapproved until human review. Generate no other phonemes yet.

The new starting settings use Eleven v4, French language enforcement, stability
0.5, similarity boost 0.75, MP3 44.1 kHz/128 kbps and seed 42 (best effort only).
No SSML, effects, pitch change, or trimming is applied.

Selected voice: Guillaume – Narrator (`ohItIVrXTBI80RrUECOD`), listed in the
ElevenLabs library as French, standard accent, male, and suitable for educational
voiceovers. This is a new selection, not a recovered earlier voice.

The first live attempt on 2026-11-04 returned HTTP 402 (Payment Required).
No MP3 was returned and no retry was made. Account billing/credits or model/voice
access must be resolved before requesting approval for another generation.

After the user upgraded to Starter and approved a retry, generation succeeded on
2026-11-04. The MP3 is `previews/elevenlabs-s-20261104T111606750320Z.mp3`,
with the exact request settings recorded in the adjacent JSON file. It remains
pending human pronunciation review; no other phonemes were generated.

Human review rejected the inline IPA sample: it spoke “slash, s, slash”. After
explicit approval for one further request, the input was changed to `ssssssss`
with all other settings preserved. The untrimmed experiment is
`previews/elevenlabs-s-20261104T113105522834Z.mp3`; it is pending listening review.
This respelling is experimental, not a guaranteed phoneme instruction. The
generator defaults to the saved /s/ experiment, always with French language selection.

## Four additional approved auditions

On 2026-11-04, four requests were explicitly approved and generated with the
same Guillaume voice, model, settings and seed. Use `--phoneme ch`, `j`, `r`,
or `u` to preview the respective request offline; `--generate` makes one request.
The experiment inputs are `chhhhhhh` (/ʃ/), `jjjjjjjj` (/ʒ/), `rrrrrrrr` (/ʁ/),
and `uuuuuuuu` (/y/). These are respelling experiments, not phonetic guarantees.
Each untrimmed MP3 and its settings metadata are in `previews/`, under the matching
`elevenlabs-ch-`, `elevenlabs-j-`, `elevenlabs-r-`, or `elevenlabs-u-` prefix.
All remain pending human listening review; no game audio was changed.

## Complete traditional 36-phoneme audition

After explicit approval for 36 requests, all 36 generated successfully on
2026-11-04. `elevenlabs_36.json` contains the 16 vowels, 17 consonants and 3 glides
with exact experimental input spellings. `elevenlabs_36.py` reuses the credential
loader, request helper and saved voice settings; it is offline by default.
`--generate` starts a fresh batch with up to 36 requests, no retries or overwrites,
and requires renewed approval. No batch auto-resume is implemented.

Review page: `previews/french-36-20261104T113826593993Z/index.html`.
The adjacent `manifest.json` records all inputs, shared settings, output hashes
and pending review statuses. A ZIP beside the folder includes all 36 MP3s, the
page and manifest. Open the page directly in a browser; no server is required.
All 36 files were decoded successfully. This does not validate pronunciation.
In particular, letter-name outputs, merged vowel distinctions, and added vowels
on stops or glides must be rejected during listening review.

Inventory references:
- https://vitrinelinguistique.oqlf.gouv.qc.ca/fiche-gdt/fiche/26503704/systeme-phonologique
- https://lettres.dis.ac-guyane.fr/IMG/pdf/continuerdapprendrealireaucollege.docx-1.pdf

## Robin comparison batch

At the user's request, all 36 were regenerated with their Robin voice
`ZLsOpArVEayz7qulwa9E`, using identical inputs and generation settings:

```sh
python3 tools/voice/elevenlabs_36.py --voice-id ZLsOpArVEayz7qulwa9E --voice-name Robin
# Add --generate only after approval for the 36 API requests.
```

The separate output is `previews/french-36-20261104T114527238476Z/index.html`
and its adjacent ZIP. All 36 MP3s decoded successfully; all remain pending
pronunciation review. Guillaume's configuration and previous files are preserved.

## Revised IPA workflow (awaiting dictionary permission)

`elevenlabs_revised.py` prepares 36 explicit IPA dictionary rules for Robin,
replacing the ambiguous repeated-letter inputs. Offline by default; `--generate`
requires approval for one dictionary creation and up to 36 TTS requests.
The first dictionary request returned HTTP 401; no TTS calls were made.
The official CLI subsequently confirmed the key works. Missing dictionary
permissions are suspected, not proven. A permission fix and renewed retry
approval are pending; no automatic retry was made.

The script preserves raw audio, removes outer silence, and takes a 550-ms central
excerpt from sustained sounds longer than 600 ms. Stops and glides receive no
arbitrary duration cap. Decode/duration/RMS/clipping/periodicity checks and
explicit concerns are recorded. They never mark phonetic identity as correct.
The review page includes raw playback, verdicts/notes, and JSON curation export.
The earlier batch's input/duration audit is
`previews/robin-first-batch-audit.json`.

After the permission fix, the revised batch succeeded:
`previews/robin-revised-20261104T125414657835Z/index.html` and adjacent ZIP.
All 36 raw and 36 edited MP3s decode, hashes match, and median edited duration
is 0.55 s. `ASSESSMENT.md` records the limitations and high-priority concerns:
all six stops have active spans above 350 ms; /j/ and /w/ exceed 600 ms.
Those clips were not arbitrarily capped. No clip is phonetically validated.
Use the listening page to assign verdicts and export the manual curation JSON.

## User-curated targeted word extraction

Imported `/Users/robin/Downloads/robin-curation.json` into the ignored preview
folder. It identifies 22 rejected/annotated samples, 12 approvals and two unmarked
sounds. The approved clips were preserved byte-for-byte, and the unmarked pair
was left alone. After approval, exactly 22 new TTS-with-timestamps requests used
ordinary French source words, without dictionaries or inline IPA notation.

Output: `previews/robin-targeted-20261104T152457217171Z/index.html` and ZIP.
`elevenlabs_targeted.py` and `elevenlabs_targeted.json` record the workflow/inputs.
Sources, timing JSON, aligned/wide/tight local cuts and previous curation are
preserved. Additional local silence removal shortened some default candidates;
the original aligned cuts remain available. `targeted-assessment.json` records
the checks and concerns. Prioritize /e l j/ for short/truncated cuts and /p b d ɡ/
for periodicity suggesting possible vowel contamination (not a phonetic finding).
No revised candidate is automatically approved. The curation page seeds the 12
prior approvals, resets revised candidates to pending, and supports export.

Official references:
- https://elevenlabs.io/docs/api-reference/text-to-speech/convert
- https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices
- https://github.com/elevenlabs/skills/blob/main/text-to-speech/references/voice-settings.md
