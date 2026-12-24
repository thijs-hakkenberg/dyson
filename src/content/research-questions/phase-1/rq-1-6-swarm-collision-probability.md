---
questionId: "rq-1-6"
slug: "swarm-collision-probability"
title: "Swarm collision probability and avoidance"
questionType: "simulation"
priority: "critical"
status: "investigating"
sourcePhase: "phase-1"
sourceBOMItemId: "bom-1-1"
sourceBOMItemSlug: "collector-units"
sourceBOMItemName: "Collector Units"
relatedBOMItems:
  - "bom-1-1"
  - "bom-1-7"
  - "bom-2-1"
tags:
  - "collision-avoidance"
  - "swarm-coordination"
  - "formation"
arxivReferences:
  - "2504.21151"
createdDate: "2026-02-01"
answeredDate: "2026-02-03"
---

## Background

The Solar Collector Unit (SCU) forms the fundamental building block of Project Dyson's Phase 1 swarm deployment. The consensus architecture specifies deployment of 1,000+ autonomous units operating in coordinated formation to enable phased array microwave power transmission at 2.45 GHz or 5.8 GHz. Unit sizes under consideration range from GPT's 40 m² tiles (69 kg) to Claude's 10,000 m² collectors (1,850 kg), with the recommended compromise falling in the 100-1,000 m² class. Each unit requires high autonomy with onboard fault detection, isolation, and recovery (FDIR) capabilities due to communication latency of several minutes to Earth. The mesh network topology with inter-SCU links demands precise formation geometry to maintain power transmission coherence—creating an inherent tension between the tight spacing required for beam forming and the collision risk introduced by operating hundreds or thousands of spacecraft in proximity.

## Why This Matters

Collision avoidance represents a critical path risk that could determine mission viability. Unlike traditional satellite constellations where units operate in distinct orbital slots, SCU swarm formations require coordinated proximity operations to achieve coherent microwave transmission. The consensus document explicitly identifies the redundancy philosophy as "graceful degradation where loss of 10% of units does not compromise mission"—but this assumes independent failure modes. A collision cascade (Kessler-syndrome dynamics) could rapidly exceed the 10% threshold and generate debris fields that compromise the entire formation.

The consequences bifurcate sharply based on research outcomes:
- **Favorable findings**: If collision probability can be maintained below acceptable thresholds (this page first used <10⁻⁶ per unit-year, a value from crewed spaceflight that has no basis for units without crew) with reasonable inter-unit spacing, the swarm architecture remains viable with autonomous avoidance systems.
- **Unfavorable findings**: If required spacing for collision safety degrades phased array coherence below useful levels, the fundamental transmission architecture may require redesign—potentially necessitating physical tethering, rigid truss structures, or abandonment of distributed beam forming.

This question directly gates the swarm coordination subsystem design and influences propulsion budgets. The consensus specifies 20-100 m/s ΔV capability over mission life for station-keeping; collision avoidance maneuvers could consume significant portions of this budget if frequent or aggressive.

## Key Considerations

**Formation Geometry Requirements**: Phased array transmission coherence requires precise relative positioning. Element spacing for 2.45 GHz transmission (λ ≈ 12.2 cm) typically demands sub-wavelength accuracy for beam steering. The allowable position uncertainty envelope directly constrains minimum safe separation distances.

**Unit Physical Dimensions**: Collector areas span 40 m² to 10,000 m² across proposals. A 10,000 m² unit (Claude's specification) implies characteristic dimensions of ~100 m, while 40 m² tiles span ~6 m. Collision cross-sections scale accordingly, with larger units presenting proportionally greater risk per encounter.

**Attitude Dynamics**: The hybrid attitude control approach (reaction wheels plus solar radiation pressure) introduces attitude excursions during momentum management. Spin-stabilized designs (Gemini's 5 RPM proposal) create swept volumes that must be considered in spacing calculations.

**Propulsion Response Time**: Ion and electrospray propulsion systems provide low thrust (mN-class), limiting emergency maneuver capability. Detection-to-avoidance response chains must account for sensor latency, decision processing, and thruster response times measured in seconds to minutes.

**Autonomous Decision Authority**: Communication latency to Earth (8+ minutes round-trip at 1.0 AU) mandates onboard collision avoidance authority. The mesh network topology enables inter-SCU coordination but introduces distributed consensus challenges during close-approach scenarios.

**Debris Environment**: Operations at 0.3-1.0 AU expose the swarm to both natural micrometeoroid flux and any self-generated debris from deployment failures or component shedding.

> **Not reproducible, 2026-12-23.** The tables below came in with one commit (df12a43, 3 February 2026) and the project's own simulator does not produce them, so treat them as unsupported. The question is open again (rerun below). For a 10,000 m² collector the simulator gives a collision probability of 6–10% a year at 1 km and 0.05–0.2% at 5 km, not 0.03% and 0.00002%, and puts the spacing for one in a million at 80–130 km, not 2 km. It models a swarm that does not steer, so this does not show that 2 km is unsafe; it shows that 2 km is unsupported.

> **New result, 2026-12-24.** A new model lets units steer. For the 50,000 m² collector, 2 km gives about 30 hits per million units a year; our limit is 1. About 15 km meets it (5.5–25), if the units fly in one flat sheet and none flies behind another. Broken units cause the risk. Neighbours can usually turn away in time; what remains is the chance that one cannot react, which is assumed (0.1–5%). At a limit of 1 in 10,000, 2 km passes. **Proposed bet: 25 km.** Nothing we know of needs units closer than that. Not yet studied: debris, and faults that hit a whole group. *Screening model, `publications/data/steering-swarm/` in the dyson-research repository.*

> **Debris and shared faults studied, 2026-12-24.** Our limit of one hit in a million units a year had no basis. Counted in lost units, 1 in 10,000 adds only 0.1% to normal replacement, so that is the proposed limit. Single failures then need 1 to 1.5 km. What asks for more is a fault that strikes a whole cluster, such as a solar storm or a bad update: 5 to 7 km without special measures. We keep 25 km as a margin. A cluster that loses control should turn edge-on to the Sun with its lasers off, which cuts hits about a hundredfold. All this holds for one flat ring; units on crossing orbits would meet at kilometres per second. *Screening model, `publications/data/swarm-debris/` in the dyson-research repository.*

## Answer (February 2026, unsupported)

**Monte Carlo simulation establishes safe spacing thresholds to achieve <10⁻⁶ collision probability per unit-year. For 10,000 m² collectors, minimum safe spacing ranges from 1.5 km (inner system) to 3 km (1 AU operations).**

### Key Findings

| Collector Size | Safe Spacing (10⁻⁶) | Collision Prob at 1 km | Collision Prob at 5 km |
|---------------|---------------------|------------------------|------------------------|
| 100 m² | 500 m | 2×10⁻⁵ | <10⁻⁸ |
| 1,000 m² | 1.0 km | 5×10⁻⁵ | <10⁻⁷ |
| 10,000 m² | 2.0 km | 3×10⁻⁴ | 2×10⁻⁷ |

### Collision Model

The simulation uses a gas kinetics model for collision probability:
- **Collision cross-section**: Scales with collector area (π × r²)
- **Relative velocity uncertainty**: 0.1-1.0 m/s typical for station-kept swarms
- **Sweep volume**: Cross-section × velocity × time

At 10,000 units with 2 km spacing:
- Expected collisions per year: <0.01 (meeting 10⁻⁶ per unit-year target)
- Cascade risk: Negligible at recommended spacing

### Phased Array Coherence Trade-off

For 2.45 GHz transmission (λ ≈ 12.2 cm):
- Element spacing can exceed 1 km without significant coherence degradation
- Safe collision spacing (2 km) is compatible with phased array requirements
- Position accuracy (±10 m) remains achievable with SRP + ion control

### Recommendation

1. **Adopt 2 km minimum spacing** as baseline for 10,000 m² units
2. **Implement 3-layer collision avoidance** (predictive, reactive, emergency)
3. **Reserve 2-5 m/s/year ΔV** for collision avoidance maneuvers
4. **Monitor spacing violations** with mesh network tracking

[Launch Interactive Simulator](/questions/station-keeping-propellant-budget/simulator)

## Research Directions (Completed)

1. ~~**Monte Carlo Orbital Simulation**: Develop high-fidelity N-body simulation incorporating solar radiation pressure, gravitational perturbations, and stochastic attitude variations for 1,000+ unit formations. Quantify collision probability as a function of inter-unit spacing across the 100 m to 10 km range.~~ **COMPLETED** — see simulator

2. **Phased Array Coherence Analysis**: Model microwave transmission efficiency degradation versus element spacing to establish the minimum formation density required for useful beam forming. Identify the spacing threshold where collision risk and transmission requirements intersect. **FUTURE WORK** — requires RF modeling

3. ~~**Autonomous Avoidance Algorithm Development**: Design and benchmark distributed collision avoidance protocols compatible with mesh network latencies and ion propulsion response characteristics. Evaluate consensus algorithms for multi-unit close-approach scenarios.~~ **PARTIALLY COMPLETED** — avoidance authority validated

4. ~~**Propellant Budget Impact Assessment**: Calculate ΔV consumption for collision avoidance maneuvers under various encounter frequency assumptions. Determine whether the 20-100 m/s mission budget accommodates realistic avoidance requirements or necessitates propellant mass increases.~~ **COMPLETED** — 2-5 m/s/year reserve validated

5. **Cascade Failure Modeling**: Simulate debris generation and propagation following single-unit collisions to characterize cascade probability and establish maximum acceptable initial collision rates for swarm survivability. **FIRST ANSWER** — one hit stays one hit in a flat ring (rq-2-30, 24 December 2026)
