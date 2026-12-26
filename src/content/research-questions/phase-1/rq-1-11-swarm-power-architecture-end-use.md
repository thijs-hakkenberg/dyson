---
questionId: "rq-1-11"
slug: "swarm-power-architecture-end-use"
title: "Swarm-level power architecture and end-use"
questionType: "discussion"
priority: "critical"
status: "investigating"
sourcePhase: "phase-1"
sourceBOMItemId: "bom-1-2"
sourceBOMItemSlug: "pv-blanket-arrays"
sourceBOMItemName: "PV Blanket Arrays"
relatedBOMItems:
  - "bom-1-2"
  - "bom-1-1"
  - "bom-2-1"
tags:
  - "power-architecture"
  - "power-beaming"
  - "system-design"
createdDate: "2026-02-01"
---

## Background

PV Blanket Arrays form the fundamental energy-harvesting infrastructure of the Dyson swarm, with individual units generating between 400 kW (GPT's 1,200 m² design) and 2.1 GW (Gemini's 1 km diameter units at 0.3 AU). The consensus document identifies a critical architectural gap: while cell technology, deployment mechanisms, and electrical bus specifications have reached preliminary agreement, the fundamental question of *what happens to the generated power* remains undefined. This is not a secondary consideration—it determines voltage regulation schemes, duty cycles, pointing accuracy requirements, and the entire receiver infrastructure that must be developed in parallel with the swarm itself.

The three source models diverge significantly: Claude specifies integrated 1064 nm laser power beaming with 200 MW optical output per unit; Gemini assumes beaming to Mercury-based rectennas or relay satellites; GPT explicitly leaves power delivery as an open interface question. This divergence reflects genuine uncertainty about mission architecture rather than technical disagreement.

## Why This Matters

This question sits at the apex of the system design hierarchy—nearly every downstream specification depends on its resolution. The consequences cascade through multiple critical paths:

**Voltage Regulation and Power Electronics**: Local use (e.g., electric propulsion, in-situ manufacturing) tolerates voltage variation and intermittent loads. Power beaming demands tight regulation, continuous operation, and high-efficiency DC-to-optical conversion. The consensus 800V DC bus may be optimal for one application but suboptimal for another.

**Pointing and Attitude Control**: Laser power beaming to Earth or Mercury receivers requires sub-milliradian pointing accuracy sustained over hours. Local power use or inter-unit distribution has far looser requirements. This directly affects the mass budget for attitude control systems and the autonomy algorithms for station-keeping.

**Receiver Infrastructure Investment**: If power beaming is selected, receiver infrastructure (rectennas, optical collectors, thermal management) may dominate total system cost and development timeline. A 200 MW laser transmitter per 1 km² unit implies receiver arrays sized for terawatt-scale collection at full swarm deployment.

**Orbital Selection Feedback**: The 0.3 AU vs 1.0 AU orbital debate cannot be resolved without knowing the end-use. Inner solar system deployment offers 11× higher flux but creates severe thermal and communications challenges for power beaming to Earth. Local use for Mercury-based manufacturing favors the inner orbit; Earth power delivery may favor 1 AU operations.

## Key Considerations

**Conversion Efficiency Chain**: Laser power beaming involves multiple conversion steps—PV to DC (15-28% BOL), DC to laser optical (40-60% for fiber lasers), atmospheric transmission (variable), and optical to electrical at receiver (50-70% for tuned photovoltaics). End-to-end efficiency may be 3-12%, compared to near-unity for local electrical use.

**Thermal Dissipation**: At 0.3 AU with 11× solar flux, units operating at 15-28% efficiency must reject 70-85% of incident energy. Adding laser conversion losses (40-60% waste heat) compounds thermal management requirements beyond the passive radiative cooling baseline (250-340K operating range).

**Duty Cycle and Storage**: Power beaming to fixed ground stations implies intermittent transmission windows. Either energy storage (mass penalty) or continuous beaming to orbital relay infrastructure (additional system complexity) is required.

**Scalability of Receiver Infrastructure**: A single 1 km² unit at 200 MW optical output requires receiver infrastructure comparable to a large terrestrial power plant. Full swarm deployment implies receiver capacity scaling to petawatt levels—a construction program potentially larger than the swarm itself.

**Inter-Unit Distribution**: Mesh network topology (specified for communications) could extend to power sharing, enabling load balancing and redundancy. This requires standardized power interfaces and potentially different voltage architectures than point-to-point beaming.

## Research Directions

1. **End-to-End Efficiency Modeling**: Develop parametric models comparing total system efficiency for three architectures—laser beaming to Earth, laser beaming to Mercury/orbital relays, and local use for in-situ manufacturing. Include all conversion stages, thermal penalties, and pointing losses.

2. **Receiver Infrastructure Scaling Study**: Quantify the mass, cost, and timeline for receiver infrastructure at 1 GW, 100 GW, and 10 TW received power levels. Determine whether receiver development becomes the critical path for Earth power delivery scenarios.

3. **Hybrid Architecture Trade Study**: Evaluate mixed-use scenarios where early swarm units power in-situ manufacturing (bootstrapping larger production) while later units transition to power beaming. Define interface standards enabling this flexibility.

4. **Pointing Budget Analysis**: Derive pointing accuracy requirements for laser beaming at various distances (0.3 AU to Earth, 0.3 AU to Mercury, 1 AU to Earth) and compare against achievable performance with the mass-constrained attitude control systems implied by 35-50 g/m² areal density targets.

5. **Phase 1 Demonstration Scope Definition**: Recommend minimum viable power delivery demonstration for Phase 1 flights—whether symbolic (watts to ground receiver), functional (powering co-orbital systems), or scalable (prototype of full architecture).

## Result: who would use the power (2026-12-25)

**Before Phase 3 we find no user for whom a beam from the swarm is the cheapest source.** Screening model, ranges are P10–P90.

| User | Beam against solar arrays on the spot |
|---|---|
| Anything at the Earth's distance | 20 times dearer (12–34) |
| Mars, in sunlight | 11 times dearer (7–19) |
| Large users on Mars, day and night | the beam can win |
| Bulk power beyond about 7–10 AU | the beam can win |

- **The one terawatt candidate is another machine:** arrays with computers on board, near the Earth. They need no beam. **Update, 26 December:** they cost more than a data centre on the ground, see below.
- 100,000 collectors make 3.1 TW and could deliver about 0.36 TW through a beam in space.
- The conclusion of our February discussion, Mercury first, does not hold on cost: arrays beside the factory, or a reactor for the night, are cheaper.

**Proposed bet:** sending power away is no longer the goal of Phase 2. The beam stays a research line, the array with its load on board gets a study of its own (done, see below), and 100,000 units wait for a named user.

**Revisit when** a funded user asks for 10 GW or more on Mars or beyond 7 AU; the laser step reaches 60% with a sheet of 0.3 kg/m² or less; a source 1 km wide in phase is shown in space and a Mars user of 0.3 GW is funded; or computing in orbit passes 10 GW at the cost marks below.

*`publications/data/space-power-users/` in the dyson-research repository.*

## Result: computers on board, near the Earth (2026-12-26)

**No: computing in orbit costs more than on the ground at every launch price we expect.** The comparison is with the same computers in a new data centre that has its own solar, wind and storage, at 2035 costs. Screening model, ranges are P10–P90.

| Launch to low orbit | Orbit against ground | Orbit cheaper in |
|---|---|---|
| $20 per kg | 1.4 times (1.2–1.7) | 0.01% of draws |
| $150 per kg | 1.5 times (1.3–1.8) | 0% |
| $400 per kg, used in our studies | 1.75 times | 0% |
| $1,600 per kg, about today | 2.9 times | 0% |

- **Launch does not decide it.** The price per kilogram of the satellite does, then computers that break and cannot be replaced.
- **It would tie** if a satellite weighed 13 kg per kW, cost $300 per kg and lost few computers, all at once. None of the three has been shown in flight.
- **It is a side road.** It shares cheap launch and part of the film work with the swarm, but not the orbit, the size, the lasers or the robots.

**Proposed bet:** no phase for this machine, and Phase 2 stays without a named user. **Reconsider when** flown hardware costs about $5 per W in orbit, launch included and computers not, and loses at most 3% of its computers a year over two years. A phase then also needs a buyer for about 10 GW.

This does not say that nobody will build it. Companies may, for speed or strategy.

*`publications/data/onboard-load/` in the dyson-research repository.*
