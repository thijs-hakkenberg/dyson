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

## Options

| Start of Phase 1 | Median start (years after Phase 0 starts) | Median end |
|---|---|---|
| After all of Phase 0 (today's plan) | 13 | 38 |
| At the 0B decision (KDP-0B) | 10 | 35 |
| Year 4, in parallel with 0A | 4 | 29 |

From `swarm_buildup_model.py`, with the phase lengths in `content.ts` and the D-02 gate window. It moves dates only; it does not price the overlap.

## What Phase 1 does need from Phase 0

Tug propulsion at TRL 6 (T01), robotic mating and anchoring, funding headroom, and the operations and ground segment. The overlap is safe for work that needs none of these: collector design, blanket development, node design and receiver sites.

## Proposed bet

Start Phase 1 design work and the Earth-made collector pilot at mission year 4. Commit node launch only after KDP-0B.

## Revisit when

The peak yearly spend of 0A plus early Phase 1 exceeds the funding assumption (A4), or T01 slips past KDP-0B.

## How this gets answered

- **Simulation** (this machine): schedule network over the Phase 0 gates and the Phase 1 activities, with yearly spend. Extends rq-0-63.
