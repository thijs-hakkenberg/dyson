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

> **Checked, 2026-12-26: the fleet depends on which asteroid is chosen.** A tug that keeps serving one asteroid waits for windows. A dense search gives one delivery every **5.7 years (4.4–6.7)** for any of the ten best asteroids of the plan, which takes 31 tugs (24–37). For one of three asteroids chosen for their windows it is **4.5 years (4.2–5.0) and 25 tugs**. Only about 7 asteroids keep to five years (a rough estimate), and none of the best is known to hold much metal. *`publications/data/tug-windows/` in the dyson-research repository.*

## Background

At the consensus limits (5 km/s per leg, four-year cycle, one station) only 3–7 asteroids can be served; the target gate wants 20. One of three limits has to move. Registered from section 1.3 of the November plan.

## Options

| Option | Targets | Price |
|---|---|---|
| Five-year cycles, one station | 24–27 with the Moon's gravity in full | 24–25 tugs if the asteroid is chosen on years per delivery, 31 (24–37) otherwise; import ratio 0.44–0.46, 6.0× Earth supply over a 6.25-year run |
| 6.5 km/s legs, four-year cycles | 17–27 | import ratio above the 0.50 gate |
| Four stations | 11–12 | does not reach 20 |

## Proposed bet

Five-year cycles from one station, with the asteroid chosen on years per delivery in regular service.

## Revisit when

The chosen asteroid needs more than five years per delivery on legs solved from the real station, or surveys leave no asteroid with metal under five years. Then 31 tugs or a second mining site. Also when: The full-gravity count at other station places falls below 20, or iodine thrusters are shown to run at 3,000 s or more.

## How this gets answered

- **Simulation** (this machine): remaining rq-0-52 passes, then the chain model of rq-0-61 with 10- to 20-year runs.
