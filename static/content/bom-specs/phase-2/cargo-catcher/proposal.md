---
bomId: "bom-1-9"
itemName: "Cargo Catcher"
itemSlug: "cargo-catcher"
type: "proposal"
status: "provisional"
accepted: "2026-12-23"
generatedBy: "claude-opus-5-6"
generated: "2026-12-23"
phase: "phase-2"
---

> **Moved from Phase 1 to Phase 2 on 26 December 2026**, with the mass drivers. Built only if demand is large enough (rq-1-53). The item number stays.

## What it does

Collects the packages thrown from the Moon near Earth–Moon L2, holds them, and hands them to tugs for the trip to the assembly node.

## Why it is missing

The mass-driver consensus says launch "is meaningless without reliable payload aggregation" and lists the catcher as an open question (rq-1-25). It is in no parts list.

## What the simulation says

`publications/scripts/lunar_catch_model.py`, planar, equatorial launch site.

| Quantity | Value |
|---|---|
| Arrival speed at Earth–Moon L2 | 150–430 m/s |
| Miss distance per 1 cm/s of launch-speed error | 11 km after 2 days, ~80–100 km after 8 |
| Launch-speed error allowed for a ±50 km zone, 2-day flight | 4.5 cm/s (0.002%) |
| Push on the catcher at 20 packages an hour | ~86 N on average |
| Propellant to hold station | ~0.8% of the cargo caught, at Isp 2,000 s |

A single net cannot do this: 100 m of accuracy would need the launcher to hold its speed to 0.1 mm/s.

## Working design

A ring 100 m across with a braked net for the packages that steer themselves in, six retrieval craft for the ones that do not, and a rack holding a week of cargo (3,400 packages). All sizes are working assumptions.

## Open questions

- Steering on the carrier or retrieval by craft; how carriers get back to the Moon. (rq-1-25, rq-1-29)
- What happens to packages that miss. (rq-1-25)
