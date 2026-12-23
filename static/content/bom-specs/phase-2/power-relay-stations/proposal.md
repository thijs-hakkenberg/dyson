---
bomId: "bom-2-4"
itemName: "Power Relay Stations"
itemSlug: "power-relay-stations"
type: "proposal"
status: "proposed"
generatedBy: "claude-opus-5-6"
generated: "2026-12-23"
phase: "phase-2"
---

## What they do

Take laser light from the swarm, turn it into electricity, and send it to the ground as a 5.8 GHz microwave beam.

## Why they are missing

Phase 2 promises power on Earth. Direct microwave from 0.7 AU would need antennas 75–180 km across at both ends. rq-1-11 concluded that relays are required, and no parts list has them (CI-33).

## Working size, per station (10 GW to the grid)

From `publications/scripts/power_link_model.py`. The areal masses are assumed.

| Part | Size | What sets it |
|---|---|---|
| Orbit | geostationary | from Sun–Earth L1 the microwave antennas would be ~14 km |
| Light receiver | 3–4 km across | spread of the beam from a 240 m emitter at 1.7 AU, 1 nanoradian of jitter |
| Transmitters | 10 discs, 1 km each | one per ground station; diffraction at 5.8 GHz |
| Waste heat | ~20 GW | 55% light to electricity, 75% electricity to microwaves |
| Radiators | ~12 km² (two-sided, 360 K) | mostly the back of the receiver itself |
| Mass | ~60 kt | 1 / 3 / 6 kg/m² for receiver / radiator / transmitter |
| Number | 100 for 1 TW | 1 GW per station would need 1,000 relays and 2.5 times the mass |

## Consequences

- At ~6 Mt the relay fleet is heavier than the collectors it serves. It can only be built mostly from material already in space.
- It gives the lunar mass drivers the customer they lack in Phase 1 (rq-1-53).

## Open questions

- Orbit, size and count (rq-2-33).
- Can the collectors send a beam this tight? If not, this design fails (rq-2-36).
- Safe behaviour when a beam loses its target.
