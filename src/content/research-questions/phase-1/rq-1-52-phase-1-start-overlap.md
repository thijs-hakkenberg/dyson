---
questionId: "rq-1-52"
slug: "phase-1-start-overlap"
title: "How early can Phase 1 start?"
questionType: "programme-trade"
status: "investigating"
priority: "critical"
sourcePhase: "phase-1"
sourceBOMItemId: "bom-1-4"
sourceBOMItemSlug: "assembly-node"
sourceBOMItemName: "Assembly Node Hub"
relatedBOMItems:
  - "bom-1-1"
  - "bom-1-4"
  - "bom-1-5"
relatedResearchQuestions:
  - "rq-0-63"
  - "rq-1-21"
tags:
  - "schedule"
  - "phasing"
  - "bet"
createdDate: "2026-12-23"
---

## Background

The plan starts Phase 1 when all of Phase 0 ends. Phase 1 does not need what Phase 0B makes: the node is built from Earth-made parts, the first 1,000–2,000 collectors are Earth-made, and 0B is a gated option that yields iron-nickel only (D-01). See CI-35.

## Result (2026-12-24)

The gates, 0B and Phase 1 are now in one schedule with costs (`publications/scripts/phase1_start_model.py`, dyson-research repository). Medians, P10–P90 in brackets, programme years:

| Start of design and pilot | Phase 1 ends | Cost per year, years 4–10 | Phase 1 money spent before KDP-0B |
|---|---|---|---|
| After all of Phase 0 (year 14.7) | 38.7 (35–43) | $1.3B | 0 |
| At KDP-0B (year 13.7) | 37.9 (35–41) | $1.3B | 0 |
| Year 8 | 35.0 (32–38) | $2.0B | $11B |
| Year 4 | 35.0 (32–38) | $3.5B | $16B |

- **Year 8 is as good as year 4, for less.** The node waits for KDP-0B in year 13.7 (11.3–15.0), so work from year 4 is ready long before it can be used. The first estimate below, an end in year 29, left out that wait.
- **Year 4 pays in two cases:** the node may fly on tug and mating evidence alone (end in year 30), or all development starts early and the node is built before the gate.
- The shares of cost that go to development are assumed. This is a screening model.

## Options (first estimate, 2026-12-23)

| Start of Phase 1 | Median start (years after Phase 0 starts) | Median end |
|---|---|---|
| After all of Phase 0 (today's plan) | 13 | 38 |
| At the 0B decision (KDP-0B) | 10 | 35 |
| Year 4, in parallel with 0A | 4 | 29 |

From `swarm_buildup_model.py`, with the phase lengths in `content.ts` and the D-02 gate window. It moves dates only; it does not price the overlap.

## What Phase 1 does need from Phase 0

Tug propulsion at TRL 6 (T01), robotic mating and anchoring, funding headroom, and the operations and ground segment. The overlap is safe for work that needs none of these: collector design, blanket development, node design and receiver sites.

## Proposed bet

Start Phase 1 design work and the Earth-made collector pilot five to six years before the expected KDP-0B, which is year 8 today (first bet: year 4). Commit node launch only after KDP-0B.

## Revisit when

The peak yearly spend of 0A plus early Phase 1 exceeds the funding assumption (A4), or T01 slips past KDP-0B. Also when the forecast for KDP-0B moves by more than a year, or the desk studies stop 0B (then start in year 4).

## How this gets answered

- **Simulation** (this machine): schedule network over the Phase 0 gates and the Phase 1 activities, with yearly spend. Extends rq-0-63.
