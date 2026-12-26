---
questionId: "rq-1-53"
slug: "lunar-driver-purpose"
title: "What are the lunar mass drivers for, and when are they needed?"
questionType: "programme-trade"
status: "open"
priority: "critical"
sourcePhase: "phase-1"
sourceBOMItemId: "bom-1-5"
sourceBOMItemSlug: "mass-drivers"
sourceBOMItemName: "Mass Drivers"
relatedBOMItems:
  - "bom-1-5"
  - "bom-1-8"
  - "bom-1-9"
  - "bom-2-4"
relatedResearchQuestions:
  - "rq-1-25"
  - "rq-1-50"
  - "rq-1-51"
  - "rq-2-33"
tags:
  - "mass-driver"
  - "demand"
  - "bet"
createdDate: "2026-12-23"
---

> **Result, 2026-12-25. Phase 1 needs nothing from the Moon.** It weighs about 33 kt in all (25–46): 1,000 collectors of about 31 t each make up most of that, not the 0.07–1.9 kt given below, which used the models' smaller units. That is about 446 launches from Earth. Lunar supply is cheaper in none of the draws at $400 per kg, and in 4% at $1,600. Refining lunar soil for one driver would take a plant of about 4,600 t (2,700–8,500); the plant in the parts list (80–250 t) only presses soil. *Screening model, `publications/data/material-demand/` in the dyson-research repository.*

## Background

Two drivers at 20 launches an hour throw about 35,000 t a year. The 1,000 Phase 1 collectors weigh 0.07–1.9 kt in total at the models' unit masses, and are made on Earth. The node is 0.12–0.45 kt. So in Phase 1 the drivers have next to nothing to carry. In Phase 2 the picture turns round: 100 relay stations could need about 8 Mt (rq-2-33), some 460 driver-years at 17,500 t a year. The first estimate, with a smaller light receiver, was 6 Mt.

One exception needs checking: the 5,000 PV blankets (bom-1-2) weigh 3.5–4.3 kt at the GPT and Gemini masses but 225 kt at Claude's 1 km² size, about 13 driver-years. That is cargo only if the blankets are made in space from lunar material.

## Options

1. **Keep both in Phase 1** as planned, and accept idle machines for 10–20 years.
2. **Pilot in Phase 1** (the 300–500 m subscale track the consensus already recommends), full drivers in Phase 2.
3. **No drivers**: Phase 2 factories use asteroid material only.

## Trade axes

Early spending, learning time before Phase 2, dependence on one material source, what lunar soil can replace (structure, radiators, shielding, glass) and what it cannot.

## Proposed bet

**Adopted by the owner on 26 December 2026.** The parts lists, the timelines and the explorer now show the three items in Phase 2. The question stays open: the trigger below can bring them forward or take them out.

**Since 25 December 2026: no lunar track in Phase 1 at all.** Both drivers, the feedstock plant and the catcher move to Phase 2 and wait for a trigger. In Phase 1 a test track on Earth and a sample test of glass and silicon from lunar soil answer the open points.

The trigger to build has two parts, and both must hold: firm orders for at least 50 kilotonnes of stock a year for 15 years at a launch price of $400 per kg (350,000 t at $200, 7,000 t at $1,000), and a factory in space shown to make parts for less than they cost from Earth. That is about 42,000 collectors over 35 years. A first review makes sense around year 22.

**The bet before that:** option 2. Move the full-size tracks to the start of Phase 2, sized by the relay demand.

**The trigger depends on the date** (26 December). It is the same rule at the launch prices now used in the plan:

| | 2030 | 2035 | 2040 and later |
|---|---|---|---|
| Launch price, $ per kg to low orbit (middle, range) | 750 (400–1,600) | 200 (100–700) | 150 (24–300) |
| Tonnes a year for 15 years before lunar stock pays (middle) | 11,000 | 350,000 | 890,000 |

These are forecasts, some from sellers of launches. All 100,000 collectors without a laser sheet weigh 1.2 million tonnes together. **So on the middle price path the lunar drivers do not come for cost in Phase 2**, only if prices stall near $400 or the swarm grows further. (`publications/data/plain-collector/`)

## Revisit when

Launch stays above $1,000 per kg when Phase 1 starts, a refining plant is shown at 0.10 t per yearly tonne or less, Phase 1 grows beyond about 10,000 collectors, or launch capacity rather than price limits the build-up.

For the earlier bet: The relay mass estimate (rq-2-33) changes by more than a factor of three from 6 Mt (2026-12-23: now 8 Mt, not triggered), or Phase 1 collectors or blankets turn out to need lunar material.

## How this gets answered

- **Analysis** (this machine): material demand by phase against what regolith can supply.
- **Simulation**: driver count and cadence for the relay build-up.
