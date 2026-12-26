---
bomId: "bom-1-8"
itemName: "Lunar Feedstock and Packing Plant"
itemSlug: "lunar-feedstock-plant"
type: "proposal"
status: "provisional"
accepted: "2026-12-23"
generatedBy: "claude-opus-5-6"
generated: "2026-12-23"
phase: "phase-2"
---

> **Moved from Phase 1 to Phase 2 on 26 December 2026**, with the mass drivers. Built only if demand is large enough (rq-1-53). The item number stays.

## What it does

Digs regolith beside the mass driver, presses it into cylinders, sinters them, puts bands round them and loads them into the launcher's carriers.

## Why it is missing

The mass-driver spec (bom-1-5) begins at the breech. It sets a 100 kg payload and 10–30 launches an hour but no item makes the packages. The film had to invent the machines between the soil and the launcher.

## Working size, per plant

| Quantity | Value | Basis |
|---|---|---|
| Output | 2 t/h, ~17,500 t/yr | 100 kg × 20 launches an hour (bom-1-5, GPT range 10–30) |
| Package | 100 kg, 0.66 m across × 0.62 m long | assumed: sintered density ~470 kg/m³ gross, not checked |
| Machines | 2–3 diggers, 4 haulers, press, tunnel furnace, banding ring, loading crane | film design |
| Hall | 42 × 13 × 9 m, soil over the rear roof | film design |
| Landed mass | 80–250 t | estimate |
| Cost | $3–50B for two plants | $20k–100k per landed kg, hardware included |

## Open questions

- Will the package survive launch and capture? (rq-1-54)
- Will demand ever be large enough to build the drivers? Phase 1 needs nothing from the Moon. (rq-1-53)
- Energy per tonne: heating soil to about 1,100 °C takes roughly 0.3 MWh/t before losses, so 2 t/h needs around 1 MW. To be checked in rq-1-54.
