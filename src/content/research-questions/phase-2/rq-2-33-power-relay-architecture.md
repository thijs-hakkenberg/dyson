---
questionId: "rq-2-33"
slug: "power-relay-architecture"
title: "Where should the power relays be, how big, and how many?"
questionType: "simulation"
status: "investigating"
priority: "critical"
sourcePhase: "phase-2"
sourceBOMItemId: "bom-2-4"
sourceBOMItemSlug: "power-relay-stations"
sourceBOMItemName: "Power Relay Stations"
relatedBOMItems:
  - "bom-2-4"
  - "bom-2-1"
  - "bom-2-5"
relatedResearchQuestions:
  - "rq-1-11"
  - "rq-2-6"
  - "rq-2-23"
  - "rq-2-28"
tags:
  - "power-beaming"
  - "relay"
  - "laser"
  - "microwave"
createdDate: "2026-12-23"
---

> **Update, 2026-12-23.** Arrays placed directly in geostationary orbit need the same transmitters but no laser receiver, and deliver about three times more per square metre of film (rq-2-37). The relay is needed only if the swarm route is chosen.

> **Update, 2026-12-24.** The guesses of 1, 3 and 6 kg/m² for receiver, radiator and transmitter are now ranges from published designs: 0.25–2, 2.4–10 and 1.5–17. A 10 GW relay weighs 119 kt (82–173) and rejects about 50 GW of heat. 10 GW is now the lightest size per watt, because larger relays need large radiators. Relays for 1 TW weigh 12 Mt (8–17). The receiver figure comes from solar arrays; no laser receiver of this size has been designed.

> **Update, 2026-12-24 (prices and orbit).** At Earth-made prices neither the swarm nor arrays in geostationary orbit beat solar plants on the ground (rq-2-37). If the swarm moves to 0.81 AU, as now proposed (rq-1-19), it is 0.19–1.81 AU away and the light receiver grows from 6.5 to 6.9 km.

## Background

Phase 2 promises power on Earth but no BOM item carries it there (CI-33). rq-1-11 concluded that relays are needed and left their design open.

## First results (2026-12-23)

`publications/scripts/power_link_model.py`; screening level, areal masses assumed. Rerun the same day with the 120 m emitter of rq-2-36.

- **Orbit.** At 5.8 GHz a 1 GW ground station is 4 km across, set by the 230 W/m² beam limit, and pairs with a 1 km transmitter in geostationary orbit. From Sun–Earth L1 both ends would be about 14 km. Geostationary orbit is the working choice.
- **Light receiver.** The swarm is 0.3–1.7 AU away. Light from a 120 m wide emitter spreads to 5.5 km at 1.7 AU, 6.5 km with 1 nanoradian of pointing jitter. A 240 m emitter would need 3.8 km, the figure used at first, but weighs more in total (rq-2-36). A 10 m one needs about 66 km.
- **Fewer, larger relays.** The receiver has the same size whatever the power, so small relays are wasteful. For 1 TW: 38 Mt with 1 GW relays, 11 Mt with 5 GW, 8.0 Mt with 10 GW, 6.3 Mt with 20 GW, 6.0 Mt with 30 GW. With the 3.8 km receiver 10 GW was the lightest (6 Mt); now 20–30 GW is. The plan keeps 100 of 10 GW until the mass figures are sourced, because losing one costs less.
- **Mass.** At 8 Mt the relays outweigh the 200,000 collectors that feed them (0.9–5 Mt at 85–500 g/m²). The collectors' emitter sheets add about 3.5 Mt. The power link, not the collecting area, may set how much material Phase 2 needs.
- **Heat.** A 10 GW relay rejects about 20 GW: 12 km² of two-sided radiator at 360 K.
- **No middle station in the swarm.** Collecting light at an aggregator and sending it on costs a second conversion and drops the link to about 3%.

## What would change this

The kilograms per square metre of receiver, radiator and transmitter are guesses (1, 3 and 6). Published space-solar designs should replace them first.

## Next

1. Literature values for areal mass and relay temperature.
2. Eclipse and Sun-blocking of the swarm through the year; number of relays each collector can see.
3. Light straight to the ground against relay-and-microwave, with real cloud statistics.
