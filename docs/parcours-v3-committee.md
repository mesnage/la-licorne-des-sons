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
