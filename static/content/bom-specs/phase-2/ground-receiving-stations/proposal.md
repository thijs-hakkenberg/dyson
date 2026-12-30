---
bomId: "bom-2-5"
itemName: "Ground Receiving Stations"
itemSlug: "ground-receiving-stations"
type: "proposal"
status: "provisional"
accepted: "2026-12-23"
generatedBy: "claude-opus-5-6"
generated: "2026-12-23"
phase: "phase-2"
---

## What they do

Rectenna fields that turn the relay's 5.8 GHz beam into power for the grid.

## Why they are missing

rq-2-20 says 1 TW needs about 1,000 stations at $2–5T and calls them "on the critical path". The Phase 2 BOM totals $0.375T and does not mention them (CI-33).

## Working size, per station (1 GW)

| Quantity | Value | Basis |
|---|---|---|
| Diameter | 4.0 km | 230 W/m² beam centre ([NASA reference limit](https://ntrs.nasa.gov/api/citations/19810009968/downloads/19810009968.pdf)), 90% of the beam caught |
| Area | 12.5 km² | from the diameter |
| At 40–45° latitude | ellipse, ~1.4–1.6 times longer north to south | beam arrives at a slant |
| Structure | mesh panels on posts a few metres up; crops or solar panels below | common design in the literature |
| Rectenna efficiency | 75–88% | assumed range |
| Cost | $2–5B | rq-2-20, no source behind it. *2026-12-29: three published designs give $0.4–4.1B, middle $1.7B (rq-2-37)* |

A 5 GW station is 8.9 km across. Going big saves no land per watt, because the beam limit fixes the power per square metre.

## Open questions

- Build-up, siting and consent (rq-2-35).
- Beam limit that regulators would accept.
