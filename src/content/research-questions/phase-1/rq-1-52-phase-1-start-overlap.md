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

## Does the node have to wait for KDP-0B? (2026-12-24)

**No, but releasing only the node saves no time.** Robots, the control system and tugs hold the date as well. The gain comes from a package. Medians, P10–P90 in brackets:

| Plan | Phase 1 ends | Cost per year, years 4–10 | Phase 1 money spent at KDP-0B |
|---|---|---|---|
| Today: design and pilot from year 8, the rest after KDP-0B | 35.0 (32–38) | $1.8B | $8.5B (4–18) |
| All development from year 4, node still waits | 32.0 (29–35) | $6.3B | $35B (17–82) |
| The same, node and tugs fly once their own evidence is in | 29.5 (27–32) | $6.8B | $46B (23–100) |
| From year 6, no lunar work before KDP-0B, first 1,000 collectors from Earth | 30.5 (28–33) | $2.7B | $22B (10–44) |

- **What KDP-0B tells the node:** 9 of its 26 technologies bear on it, most in part. It does not test robotic assembly of collectors, which the node needs most.
- **The weak spot is the evidence date.** Releasing node and tugs saves 2.3 years if the evidence comes in year 8.5, but 0.9 if it comes in year 11.4, as the readiness panel expects.
- **What can be lost:** if all of Phase 1 stopped at KDP-0B, the money spent by then. No source gives the chance of that.
- Development shares are now sourced, except for the control system. They lower the cost of a start in year 8 from $2.0B to $1.8B a year, and in year 4 from $3.5B to $3.0B; the dates in the table above do not move.

*Screening model, `publications/data/node-launch-evidence/` in the dyson-research repository.*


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

**Since the second result of 24 December 2026:** give the node its own gate in place of KDP-0B. It asks for a tug thruster wear test, docking and cargo transfer, navigation at the node, and a demonstration of robotic assembly. Node, tugs, robots and control system start about two and a half years before that gate, which is year 6 today. No lunar design before KDP-0B, provided the first 1,000 collectors are made on Earth.

**The bet before that:** start Phase 1 design work and the Earth-made collector pilot five to six years before the expected KDP-0B, which is year 8 today (first bet: year 4). Commit node launch only after KDP-0B.

## Revisit when

The peak yearly spend of 0A plus early Phase 1 exceeds the funding assumption (A4), or T01 slips past KDP-0B. Also when the forecast for KDP-0B moves by more than a year, or the desk studies stop 0B (then start in year 4).

For the node gate: the evidence is forecast within two years of KDP-0B, the assembly demonstration fails, lunar material turns out to be needed before collector 1,000 (checked on 25 December 2026: it is not, rq-1-53), or a funder sees more than about a 30% chance that Phase 1 stops at KDP-0B.

## How this gets answered

- **Simulation** (this machine): schedule network over the Phase 0 gates and the Phase 1 activities, with yearly spend. Extends rq-0-63.
