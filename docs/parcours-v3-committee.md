# Paillette 100 jours — committee iterations (from 29 Nov 2026)

## Method
- A committee of independent, **simulated** specialists (separate AI agents, none sees another's report) grades the
  whole game in its domain out of 10, lists weaknesses with evidence, and states testable criteria for 10/10:
  developmental psychology, learning sciences (French reading acquisition), pedagogy (French GS/CP teacher), game
  design, child engagement, UX/UI, software engineering. The scale: 10 = a demanding expert finds nothing meaningful
  left to improve in this medium; 8 = very good, a few real issues; 6 = adequate, notable flaws.
- The project manager consolidates, recruits extra specialists where needed, and has developer agents implement the
  changes in separate git worktrees (one per workstream), with competing design proposals for the biggest design
  question. Every workstream adds regression tests; `tools/parcours/check-all.sh` must pass before a merge.
- The improved game then goes to a new, independent evaluation with the same brief and scale (fresh agents, who
  verify claimed fixes in the running game). At most 10 iterations; stop when every domain reaches 10/10 or a genuine
  limitation is identified.
- Evaluator brief: reviews kept outside the repository (agent workspace); summaries below.

## Round 1 — baseline (commit 77e85dc)

| Domain | Grade |
| --- | --- |
| Developmental psychology | 5.5 |
| Learning sciences | 5.5 |
| Pedagogy | 5.5 |
| Game design | 5.5 |
| Child engagement | 5.5 |
| UX/UI | 5.0 |
| Software engineering | 5.5 |

**Shared findings.**
- Answer keys: some voice options sound like the answer (lapins/lapin, tente/tante), some letter tiles play wrong
  sounds (et, les, soleil, parfum), and the real-or-invented game expects syllables to be real words.
- Interaction: tapping a voice option again to re-hear it records an answer; F3 tiles shrink to 12 px; long words
  block a mission on phones; answers jump between doors and cards.
- Learning: many items can be solved from the first and last letters; feedback never shows the correct mapping;
  sentence variants are non-words; yes/no answers always come in the order oui, oui, non; blending is shown, not done.
- Motivation: six praise lines in fixed order (« Bien lu ! » after listening games); a mute Paillette (the male
  narrator says « Je suis Paillette »); the same six-stop template for 86 missions; nothing lasting to see; no finale.
- Engineering: not offline; unrecorded missions can start for the child; silent audio failures; a workshop discards a
  half-finished mission; pause minutes counted; fragile saves; checks failing.

**Genuine limitations named in round 1.** No real child, real iPad/Safari listening or memory recording can be done by
the committee; new or corrected recordings wait for the ElevenLabs reset on 4 Dec (or a plan upgrade).

## Rounds 2–3 — lean and smooth (30 Nov 2026)

The owner asked for a shorter process and a game that is "lean and smooth". Four reviewers (two domains each), any
addition had to name what it removes; two developers, then one fix pass.

| Domain | Round 1 | Round 2 | Round 3 |
| --- | --- | --- | --- |
| Developmental psychology | 5.5 | 6.5 | 7.5 |
| Child engagement | 5.5 | 6 | 7 |
| Learning sciences | 5.5 | 6.5 | 7 |
| Pedagogy | 5.5 | 7 | 7.5 |
| Game design | 5.5 | 6.5 | 7.5 |
| UX/UI | 5.0 | 6.5 | 7 |
| Software engineering | 5.5 | 6 | 7 |
| Performance and smoothness | — | 5 | 6 |

Changes: missions ≤ 22 scored items (p90 ≈ 6.7 min at a child's pace), more reading and fewer listen-to-three items,
blending she does herself, evidence per sound; first tap ≤ 6 s, no stop cards, ≈ 2 s retry, one-button end, two-tap
setup, one-screen parents' area, one mission a day unless a parent grants more; parcours-only offline worker (≈ 5 MB +
voices); the world stands still under panels (frame p95 at 4× CPU 117 → 17 ms); one stylesheet. Voices: Robin reads what
the child reads, Guillaume the rest; unused clips removed. The fix pass after round 3 was not re-graded.
Rejected under the lean principle: the Lumis, picture map, chests and opening/ending rituals (branch wsD1).
Open items: Paillette's own praise, connected text in late missions, a build-time voice map (fewer requests), hashed
module URLs, publishing only the parcours, and a real iPad/Safari check with the child.

## Pedagogy rounds, missions 1–30 (Nov 30 – Dec 1)

Simulated committee: reading researcher (CSEN conformity), CP teacher / speech therapist, children's editor (coherence).
Each round: mission-by-mission review of the dossier (`tools/parcours/dossier.mjs 1 30 <seed>`, seeds 1–3), a consolidated
plan, content changes with a validator for every rule, new lines recorded (Robin for reading material, Guillaume for
instructions) and checked by speech recognition. Reports and plans live outside the repo.

| Round | Science | Teacher | Coherence | Commit |
|---|---|---|---|---|
| p1 | 5.5 | 5 | 5.5 | ff01e98 |
| p2 | 6.5 | 7 | 7 | d432894 |
| p3 | 7 | 7.5 | 8 | d4fb6f4 |
| p4 | 7.5 | 8 | 8.5 | b1b6384 |
| p5 | 8 | 8.5 | 8.5 | 9933b2b |
| p6 | 8.5 | 9 | 9 | 672357b |
| p7 | 9 | 9 | 9.5 | bd60f3a |
| p8 | 9 | 9 | 9.5 | a3bded7 |
| p9 | 9.5 | 9.5 | 9.5 | dacc224 |
| p10 | 9.5 | 10 | 10 | 72144dc |
| p11 | 10 | 10 | 10 | fab4613 |

Not graded, left to the owner: the blend audio (A/B page tools/voice/previews/ecoute-glides/, export choix-glides.json),
then a blind listen and an iPad session. Same listening pass: the short Robin clips that speech recognition heard
imperfectly (tools/parcours/voice-check.json, e.g. « Lulu a relu. », « Papa a loupé ! », « Sami a limé. »).
