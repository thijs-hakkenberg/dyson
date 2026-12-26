---
questionId: "rq-0-89"
slug: "tug-cycle-station-bet"
title: "Which limit should give way: tug Δv, cycle time or number of stations?"
questionType: "programme-trade"
status: "investigating"
priority: "critical"
sourcePhase: "phase-0"
sourceBOMItemId: "bom-0-4"
sourceBOMItemSlug: "transport-vehicles"
sourceBOMItemName: "Transport Vehicles"
relatedBOMItems:
  - "bom-0-4"
  - "bom-0-13"
  - "bom-0-16"
relatedResearchQuestions:
  - "rq-0-52"
  - "rq-0-61"
tags:
  - "trajectory"
  - "fleet"
  - "bet"
createdDate: "2026-12-23"
---

> **To be checked, 2026-12-25: the fleet may be too small.** The 24–25 tugs below assume that each tug flies its target's best single cycle, 4.3 years (3.5–4.7). A tug that keeps serving one asteroid also waits for the next window. On the windows we have stored that gives one delivery every 6.7 years (5.0–9.0), and only 7 of 49 targets keep to five. The fleet would then be about 1.5 times larger. The stored windows are a thin sample, so a dense search comes first; the bet stands until then. *`publications/data/water-trips/` in the dyson-research repository.*

## Background

At the consensus limits (5 km/s per leg, four-year cycle, one station) only 3–7 asteroids can be served; the target gate wants 20. One of three limits has to move. Registered from section 1.3 of the November plan.

## Options

| Option | Targets | Price |
|---|---|---|
| Five-year cycles, one station | 24–27 with the Moon's gravity in full | 24–25 tugs, import ratio 0.44–0.46, 6.0× Earth supply over a 6.25-year run |
| 6.5 km/s legs, four-year cycles | 17–27 | import ratio above the 0.50 gate |
| Four stations | 11–12 | does not reach 20 |

## Proposed bet

Five-year cycles from one station.

## Revisit when

A dense search for windows confirms that a tug in regular service needs more than about six years per delivery. Also when: The full-gravity count at other station places falls below 20, or iodine thrusters are shown to run at 3,000 s or more.

## How this gets answered

- **Simulation** (this machine): remaining rq-0-52 passes, then the chain model of rq-0-61 with 10- to 20-year runs.
