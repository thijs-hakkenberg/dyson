---
questionId: "rq-2-34"
slug: "factory-fleet-size"
title: "How many factories should copy themselves, and when should copying stop?"
questionType: "programme-trade"
status: "investigating"
priority: "critical"
sourcePhase: "phase-2"
sourceBOMItemId: "bom-2-3"
sourceBOMItemSlug: "manufacturing-expansion"
sourceBOMItemName: "Additional Manufacturing Capacity"
relatedBOMItems:
  - "bom-2-3"
  - "bom-2-1"
relatedResearchQuestions:
  - "rq-0-45"
  - "rq-2-17"
  - "rq-2-20"
tags:
  - "self-replication"
  - "growth"
  - "bet"
createdDate: "2026-12-23"
---

## Background

The BOM lists five self-copying factories and gives no final number. The film shows 320, a number chosen to keep them countable.

## First results (2026-12-23)

`publications/scripts/swarm_buildup_model.py`, 1,500 draws, 13% link, stations started 20 years early.

| Factories when copying stops | 100 GW reached (median year of Phase 2) | 1 TW reached (median) | Never reaches 1 TW in 150 years |
|---|---|---|---|
| 160 | 16 | – | 100% |
| 320 | 13 | – | 98% |
| 640 | 13 | 59 | 41% |
| 1,280 | 14 | 30 | 1% |
| 2,560 | 15 | 28 | 0% |

**Why a small fleet fails.** Collectors last 10–25 years. At 1 TW some 158,000 must be replaced continuously, which alone keeps about 530 factories busy. This corrects `film/PHASING.md`, which said factory growth was probably not the limit; that arithmetic left out wear.

A larger fleet delays the first 100 GW a little, because factories spend their first years on copies.

## Proposed bet

Plan for about 1,300 factories (eight doublings from five), and decide at the 100 GW milestone whether to stop.

## Revisit when

Collector life is measured (rq-2-2), film output per factory is demonstrated, or the link efficiency changes.

## Next

1. Add imported parts (6–10% of factory mass) and their launch traffic.
2. Copying errors across generations (rq-0-45).
3. Factory life and repair.
