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

## Background

Phase 2 promises power on Earth but no BOM item carries it there (CI-33). rq-1-11 concluded that relays are needed and left their design open.

## First results (2026-12-23)

`publications/scripts/power_link_model.py`; screening level, areal masses assumed.

- **Orbit.** At 5.8 GHz a 1 GW ground station is 4 km across, set by the 230 W/m² beam limit, and pairs with a 1 km transmitter in geostationary orbit. From Sun–Earth L1 both ends would be about 14 km. Geostationary orbit is the working choice.
- **Light receiver.** The swarm is 0.3–1.7 AU away. Light from a 240 m wide emitter spreads to 2.8 km at 1.7 AU, 3.8 km with 1 nanoradian of pointing jitter. A 100 m emitter needs 6.6–7.6 km; a 10 m one about 66 km.
- **Fewer, larger relays.** The receiver has the same size whatever the power, so 1 GW relays are wasteful: about 16 Mt for 1 TW, against 6–7 Mt with 5–20 GW relays.
- **Mass.** Even 6 Mt is several times the collectors' own mass (0.4–2.5 Mt for 100,000 units at 85–500 g/m²). The relays, not the swarm, may set how much material Phase 2 needs.
- **Heat.** A 10 GW relay rejects about 20 GW: 12 km² of two-sided radiator at 360 K.
- **No middle station in the swarm.** Collecting light at an aggregator and sending it on costs a second conversion and drops the link to about 3%.

## What would change this

The kilograms per square metre of receiver, radiator and transmitter are guesses (1, 3 and 6). Published space-solar designs should replace them first.

## Next

1. Literature values for areal mass and relay temperature.
2. Eclipse and Sun-blocking of the swarm through the year; number of relays each collector can see.
3. Light straight to the ground against relay-and-microwave, with real cloud statistics.
