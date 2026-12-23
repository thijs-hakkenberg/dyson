---
name: model-panel
description: Prepare or take in a round of the multi-model panel (Claude, Gemini, GPT) for Project Dyson. Use when a specification, question or phase needs a consensus round, when round output has arrived from the other machine, or when divergent views must be extracted.
---

# Model panel

The panel is several models answering on their own, then a synthesis that keeps their disagreements. It gives
proposals and arguments, not measurements. Use it when a specification must change or experts would differ. If a
calculation, a source or an experiment could settle it, do that first.

## Before a round

1. Collect the facts the models need, in `reconciliation/phase-N/findings.yaml` in dyson-research, or in the question.
   Give findings and results with ranges, and never the answer you expect.
2. Ask for something checkable: numbers with units, the strongest objection, what would change their mind.
3. Build and read the prompts without calling a model: `node scripts/run-reassessment.js --phase=phase-N --dry-run`.
4. A question goes through `node scripts/run-discussion.js --question=<slug> --auto --framework --hidden-winner`;
   the framework is `src/content/methodology/decision-frameworks.md`.

Runs cost money and need access that only the owner's other machine has. Hand over the exact commands and stop there.

## After a round

- Outputs, votes and raw exchanges are records: never edit them, also not to fix a mistake. Add a dated note.
- `node scripts/query-bom-specs.js --phase=phase-N --divergent-only` extracts disagreements without a model.
- Check the synthesis against the answers: did it drop a minority view or invent an agreement?
- Agreement between models is weak evidence: they learned from the same texts. Say "the models agree", not "it is so".
- The owner accepts or rejects a change to the BOM; the project manager records it.
