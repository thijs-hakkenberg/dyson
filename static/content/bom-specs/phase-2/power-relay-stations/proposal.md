---
bomId: "bom-2-4"
itemName: "Power Relay Stations"
itemSlug: "power-relay-stations"
type: "proposal"
status: "provisional"
accepted: "2026-12-23"
generatedBy: "claude-opus-5-6"
generated: "2026-12-23"
phase: "phase-2"
---

## What they do

Take laser light from the swarm, turn it into electricity, and send it to the ground as a 5.8 GHz microwave beam.

## Why they are missing

Phase 2 promises power on Earth. Direct microwave from 0.7 AU would need antennas 75–180 km across at both ends. rq-1-11 concluded that relays are required, and no parts list has them (CI-33).

## Working size, per station (10 GW to the grid)

> **Note, 2026-12-29.** With areal masses from published designs a station weighs about 120 kt (82–173), and a swarm at 0.81 AU needs a light receiver of 6.9 km. The cost below rests on a price per kilogram without a source; made on Earth the relays would cost $14–29T (rq-2-37). The plan no longer proposes this route for power to Earth.

From `publications/scripts/power_link_model.py`. The areal masses are assumed. Updated 2026-12-23 for the smaller emitter found in rq-2-36; the first sizing had a 3.8 km receiver, ~60 kt per station and $2T for the fleet.

| Part | Size | What sets it |
|---|---|---|
| Orbit | geostationary | from Sun–Earth L1 the microwave antennas would be ~14 km |
| Light receiver | 6.5 km across | spread of the beam from a 120 m emitter at 1.7 AU, 1 nanoradian of jitter |
| Transmitters | 10 discs, 1 km each | one per ground station; diffraction at 5.8 GHz |
| Waste heat | ~20 GW | 55% light to electricity, 75% electricity to microwaves |
| Radiators | ~12 km² (two-sided, 360 K) | the receiver itself is large enough (33 km²) |
| Mass | ~80 kt | 1 / 3 / 6 kg/m² for receiver / radiator / transmitter |
| Number | 100 for 1 TW | 1 GW per station would need 1,000 relays and nearly 5 times the mass; 20–30 GW per station would save 20–25% |
| Cost | $2.7T ($0.8–8T) for 100 | ~8 Mt at $100–1,000 per kg in orbit, middle ~$340 as before |

## Consequences

- At ~8 Mt the relay fleet is heavier than the 200,000 collectors it serves (0.9–5 Mt at 85–500 g/m²). Their emitter sheets add about 3.5 Mt. It can only be built mostly from material already in space.
- It gives the lunar mass drivers the customer they lack in Phase 1 (rq-1-53). *25 December 2026: power for Earth from the swarm is no longer the proposed route, so the drivers now wait for a demand trigger instead.*

## Open questions

- Orbit, size and count (rq-2-33).
- Can the collectors send a beam this tight? The first model says yes, with stiff tiles on a separate turning sheet; its inputs are mostly assumed. If not, this design fails (rq-2-36).
- Safe behaviour when a beam loses its target.
