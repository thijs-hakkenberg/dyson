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

> **Update, 2026-12-23.** The collector numbers here use the 8–13% link. With heat and two missing stages 1 TW needs about 245,000–410,000 collectors, not 160,000–250,000, so the factory number rises by about 1.6 times (rq-2-37, A-015).

> **Update, 2026-12-24.** With the link at 3.2% after film heat, 1,280 factories miss 1 TW in 96% of draws, 2,560 in 45% and 5,120 in 2%. 100 GW comes in year 16.5 of Phase 2 with 1,280. The table below uses the older link.

> **Update, 2026-12-25. The bet of 2,600 needs a new look.** With the link at about 3%, replacing worn collectors alone takes about 2,200 factories (1,300–3,600) at 0.70 AU and 1,700 (950–2,900) at 0.81. The 700 below used the older link. *Screening model, `publications/data/film-ageing/` in the dyson-research repository.*

## Background

The BOM lists five self-copying factories and gives no final number. The film shows 320, a number chosen to keep them countable.

## First results (2026-12-23)

`publications/scripts/swarm_buildup_model.py`, 1,500 draws, link of 8–12% (P10–P90, median 10%, rq-2-23), stations started 20 years early. Rerun the same day after rq-2-36 lowered the link from 13%.

| Factories when copying stops | 100 GW reached (median year of Phase 2) | 1 TW reached (median) | Never reaches 1 TW in 150 years |
|---|---|---|---|
| 160 | 20 | – | 100% |
| 320 | 15 | – | 100% |
| 640 | 14 | – | 73% |
| 1,280 | 14 | 34 | 7% |
| 2,560 | 15 | 29 | 0% |
| 5,120 | 16 | 28 | 0% |

**Why a small fleet fails.** Collectors last 10–25 years. Holding 1 TW takes about 200,000 of them, and replacing the worn ones alone keeps about 700 factories busy (470–1,070, P10–P90). At a 13% link this was 530. This corrects `film/PHASING.md`, which said factory growth was probably not the limit; that arithmetic left out wear.

**The emitter sheet is not counted above.** Each collector needs a second sheet of about 11,000 m² (rq-2-36). If factories made it as fast as film, 1,280 factories would reach 1 TW in year 40 (median) and fail in 19% of draws; 2,560 still take 29 years. Laser tiles are probably slower to make than film, so this is the hopeful case.

A larger fleet delays the first 100 GW a little, because factories spend their first years on copies.

## Proposed bet

Plan for about 2,600 factories (nine doublings from five), and decide at the 100 GW milestone whether to stop at 1,300. The ninth doubling delays the first 100 GW by about a year and takes away most of the risk of never reaching 1 TW.

This replaces the first bet of 1,300, made when the link was put at 13%.

## Revisit when

Collector life is measured (rq-2-2), film output per factory is demonstrated, or the link efficiency changes.

## Next

1. Production rate of the emitter sheet: about 4 million laser tiles per collector (rq-2-36).
2. Add imported parts (6–10% of factory mass) and their launch traffic.
3. Copying errors across generations (rq-0-45).
4. Factory life and repair.
