---
questionId: "rq-0-63"
slug: "integrated-0a-0b-schedule"
title: "Integrated schedule for Phase 0A, the gates and the 0B ramp"
questionType: "analysis"
status: "investigating"
priority: "high"
sourcePhase: "phase-0"
sourceBOMItemId: "bom-0-7"
sourceBOMItemSlug: "organizational-infrastructure"
sourceBOMItemName: "Organizational Infrastructure"
relatedBOMItems:
  - "bom-0-7"
  - "bom-0-3"
  - "bom-0-4"
relatedResearchQuestions:
  - "rq-0-62"
tags:
  - "schedule"
  - "gates"
  - "planning"
createdDate: "2026-10-12"
---

## Background

No panel model produced an integrated schedule; only fragments (Claude: 3–6 yr delay; GPT: deliveries ~3 yr after 0B authorisation). Several critiques cite schedule as a decision criterion, and CI-18 found the existing gates scheduled before their technologies are ready.

Raised by the Phase 0 re-assessment (round 2, 2026-10-12): `reconciliation/phase-0/round-2/reconciliation/phase.md` and `reconciliation/phase-0/decisions.md`.

## Result (2026-12-24)

- **KDP-0B falls in year 13.7 (11.3–15.0)**, later than the middle of the D-02 window. In about a third of the runs it reaches the automatic stop at month 180.
- **The path to it** is scouts, target gate, pathfinder flight. Tug propulsion and robotic mating are ready around year 8 (7–10). A year of delay in the scouts or the pathfinder flight moves the end of Phase 1 by about half a year on average.
- **A smaller 0A**, in which the pathfinder and the 0B-only research wait for the desk studies, saves $7.8B on average. 0B then goes ahead in 10% instead of 16% of runs, because less time is left before month 180.

- **Month 180 leaves little room.** It keeps 68% of the cases in which 0B would pass, and none that need a second pathfinder. Month 216 keeps 85%, month 240 93%. A rule "last pathfinder launched by month 180" keeps 86% (`publications/data/node-launch-evidence/`).

Screening model with several assumed inputs: `publications/data/phase1-start-schedule/` in the dyson-research repository.

## Why This Matters

Gates must be timed to technology readiness, and D-01 accepts a delay whose size is unknown.

## How this gets answered

- **Analysis** — Critical-path schedule from the TRL re-baseline (rq-0-62), test campaigns and launch windows, with cost of delay per gate.

## Research Directions

1. Earliest KDP-0B date by technology.
2. Cost of delay per month.
