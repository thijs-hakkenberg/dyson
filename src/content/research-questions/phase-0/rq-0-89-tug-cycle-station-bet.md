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

> **Checked again, 2026-12-27: the bet holds with every leg solved from the station itself.** Years per delivery, middle of eight places of the station (P10–P90): **Apophis 4.0 (4.0–4.6), 350523 4.4 (4.3–4.7), 401954 4.7 (4.4–5.4), 2025 VD24 4.8 (4.8–5.1)**. That takes 23 to 27 tugs, two of them in reserve. With the Moon's own pull added Apophis needs 4.5 (4.0–4.6), still under five from every place; 401954 goes over five from two of the three places checked. The first delivery comes 3 to 6 years after the start and is not in these figures. **Metal is now the open point:** Apophis resembles meteorites with about 4% metal, so a load of 225 t of its rock would hold about 9 t. The chance that at least one asteroid with much metal can be served within five years per delivery is about 38%, by the shares of kinds in surveys (`metal-asteroids/`). These tugs go out with 10 t of cargo; they cannot supply a factory at the asteroid (`asteroid-supply/`). The same tug can take 100 t out with no delay to three of the four, 0.8 years for 2025 VD24, if it carries more propellant (`loaded-tug/`). *`publications/data/tug-station-legs/` in the dyson-research repository. One author, no outside reader.*

> **Checked once more, 2026-12-28: the mark of 20 is met, by one asteroid.** With the Moon's pull on every trip **26 asteroids close with one station, 5 km/s and five years, against a mark of 20**. Five of them are known to be poor in metal. Of the 21 left, 18 have never been measured, so two bad measurements would end this bet. These are single best trips; in regular service about 7 stay within five years.

## Background

At the consensus limits (5 km/s per leg, four-year cycle, one station) only 3–7 asteroids can be served; the target gate wants 20. One of three limits has to move. Registered from section 1.3 of the November plan.

## Options

| Option | Targets | Price |
|---|---|---|
| Five-year cycles, one station | 26 with the Moon's gravity in full, 21 of them not known to be poor in metal | 23–27 tugs if the asteroid is chosen on years per delivery, 31 (24–37) otherwise; import ratio 0.44–0.46, 6.0× Earth supply over a 6.25-year run |
| 6.5 km/s legs, four-year cycles | 17–27 | import ratio above the 0.50 gate |
| Four stations | 11–12 | does not reach 20 |

## Proposed bet

Five-year cycles from one station, with the asteroid chosen on years per delivery in regular service.

## Revisit when

Surveys leave no asteroid with metal under five years per delivery, or the pull of the Moon, solved in full, takes the best ones over it. Then 31 tugs or a second mining site. Also when: The full-gravity count at other station places falls below 20, or iodine thrusters are shown to run at 3,000 s or more.

## How this gets answered

- **Simulation** (this machine): remaining rq-0-52 passes, then the chain model of rq-0-61 with 10- to 20-year runs.
