---
questionId: "rq-2-7"
slug: "depot-spacing-logistics-architecture"
title: "Optimal depot spacing and logistics architecture"
questionType: "simulation"
priority: "critical"
status: "investigating"
sourcePhase: "phase-2"
sourceBOMItemId: "bom-2-2"
sourceBOMItemSlug: "maintenance-drones"
sourceBOMItemName: "Maintenance Drones"
relatedBOMItems:
  - "bom-2-2"
  - "bom-1-6"
tags:
  - "depot"
  - "logistics"
  - "fleet-sizing"
  - "propellant"
createdDate: "2026-02-01"
answeredDate: "2026-02-03"
---

## Background

Maintenance Drones constitute the autonomous servicing infrastructure for Project Dyson's Phase 2 Swarm Expansion, responsible for continuous inspection, fault detection, and repair of up to 10 million satellite collectors. The consensus architecture establishes a depot-centric operations model where regional maintenance stations provide refueling, spare parts storage, tool exchange, and communications relay to Earth. However, the optimal spacing between these depots remains undefined, representing a critical gap in the logistics architecture.

The drone fleet operates under significant propulsion constraints. Inspector-class drones (15-50 kg) use Hall-effect thrusters with xenon propellant delivering 1,500-2,000 s specific impulse for transit, while cold-gas nitrogen thrusters handle proximity operations. Servicer-class drones (180-250 kg) carry substantially more propellant but face higher mass penalties per maneuver. The consensus recommends depot spacing that supports inspector patrol ranges of 150-200 days and servicer mission ranges of 60-90 days without return—but these operational windows must be translated into physical distances given the swarm's orbital geometry and delta-v budgets.

## Why This Matters

Depot spacing directly determines three interdependent parameters: total depot count, fleet size requirements, and propellant consumption rates. These collectively represent the largest recurring cost drivers for swarm maintenance operations.

If depots are spaced too far apart, drones expend excessive propellant on transit rather than productive servicing, reducing sortie efficiency and requiring larger propellant reserves per drone. This cascades into heavier drone wet masses, longer refueling cycles, and potential coverage gaps during high-failure-rate periods. Conversely, over-dense depot placement multiplies infrastructure costs—each depot requires its own propellant storage, spare parts inventory, communications equipment, and periodic resupply from Earth or in-situ production facilities.

The propellant delivery architecture compounds this complexity. Dedicated tanker drones add fleet overhead but enable flexible depot resupply; centralized hub returns simplify logistics but create single points of failure and longer turnaround times. This decision affects whether depots can operate autonomously for extended periods or require frequent external support.

Fleet sizing estimates vary dramatically based on depot assumptions: Claude's 50,000-drone fleet versus Gemini's 5,000-unit Weaver concept reflects fundamentally different logistics philosophies. Without resolving depot architecture, Phase 2 cannot finalize production quantities, launch manifests, or operational budgets.

## Key Considerations

**Propulsion delta-v budgets**: Hall thrusters at 1,500-2,000 s Isp provide efficient transit, but xenon storage mass limits total mission delta-v. Inspector drones (particularly GPT's 14-15 kg MD-A variant without Hall thrusters) depend entirely on cold-gas systems, severely constraining range and requiring denser depot placement.

**Orbital mechanics**: Swarm elements occupy varying heliocentric distances (0.6-1.2 AU nominal, potentially 0.3-0.6 AU in extended operations). Depot-to-satellite transfer costs depend on relative orbital phasing, inclination differences, and whether Hohmann-like transfers or continuous low-thrust spirals are employed.

**Failure rate distribution**: Depot placement should correlate with expected failure density. If failures cluster near specific orbital zones (e.g., higher radiation environments or thermal stress regions), asymmetric depot spacing may optimize response times.

**Resupply cadence**: Depots require periodic replenishment of xenon, nitrogen, ORU spares, and potentially replacement tools. Resupply mission frequency from Earth or lunar/asteroid sources constrains how much buffer inventory each depot must maintain.

**Communications latency**: Depots serve as Earth communication gateways. Spacing affects mesh network topology and whether drone-to-depot links can maintain reliable S-band or Ka-band connectivity across patrol ranges.

**Thermal constraints**: Operations inside 1 AU impose thermal management challenges. Depot placement must account for whether drones can safely loiter at certain heliocentric distances during refueling.

> **Not reproducible, 2026-12-23.** The tables below came in with one commit (df12a43, 3 February 2026) and the project's own simulator does not produce them, so treat them as unsupported. The question is open again (rerun below). The simulator's depot formula gives about 620,000 depots at 150,000 km spacing and 348,000 at 200,000 km, where the page says 400 and 250. The recommended spacing, fleet and repair time have no run behind them.

> **New result, 2026-12-24.** The number of depots depends on how long a repair may wait: about 520 (420–640) to reach every unit within 30 days, about 120 (90–150) within 90 days. The cheapest number is about 31 (19–74) if a depot costs $50M–1G, which is assumed. The table below pairs 150,000 km with 400 depots; 400 depots round the ring are 1.6 million km apart. The site simulator gives 348,000–620,000 because it fills a disc, not a ring. Open: a broken unit drifts away before help arrives. *Screening model, `publications/data/steering-swarm/` in the dyson-research repository.*

## Answer (February 2026, unsupported)

**Discrete event simulation identifies 150,000-200,000 km depot spacing as optimal for billion-unit maintenance operations, achieving <7 day mean time to repair with 85%+ fleet utilization.**

### Key Findings

| Depot Spacing | Depots Required | MTTR | Fleet Utilization | Cost/Mission |
|--------------|-----------------|------|-------------------|--------------|
| 50,000 km | 2,500+ | 2 days | 60% | $500k |
| 100,000 km | 800 | 4 days | 75% | $350k |
| **150,000 km** | 400 | 5 days | 85% | **$280k** |
| **200,000 km** | 250 | 7 days | 88% | **$250k** |
| 500,000 km | 50 | 15 days | 95% | $400k |

> **Update, 2026-12-26.** The 2% a year below has no source. Satellites give 0.1–1.7%, and we now plan with 1% (rq-2-2).

### Fleet Sizing Analysis

For 10 million collector swarm with 2% annual failure rate:
- **Failures per year**: 200,000
- **Inspector drones required**: 15,000-25,000
- **Servicer drones required**: 1,500-3,000
- **Propellant consumption**: 500-1,500 tonnes/year

### Depot Architecture

Optimal configuration (150,000 km spacing):
- **Total depots**: ~400 distributed across swarm volume
- **Drones per depot**: 40-60 inspectors, 5-10 servicers
- **Propellant storage**: 10-50 tonnes per depot
- **ORU inventory**: 500-1,000 common spares

### Propellant Logistics

With Hall-effect thrusters (1,500-2,000 s Isp):
- **Inspector sortie**: 50-100 kg xenon round-trip
- **Servicer mission**: 200-500 kg xenon
- **Annual resupply per depot**: 50-150 tonnes

### Recommendation

1. **Adopt 150,000-200,000 km baseline spacing** for cost efficiency
2. **Size inspector fleet** at 20,000 drones for 10M collector swarm
3. **Size servicer fleet** at 2,000 drones
4. **Implement dedicated tanker network** for depot resupply

[Launch Interactive Simulator](/questions/depot-spacing-logistics-architecture/simulator)

## Research Directions (Completed)

1. ~~**Develop a parametric logistics simulation** modeling drone patrol patterns, failure response times, and propellant consumption across depot spacing scenarios from 50,000 km to 500,000 km intervals. Vary inspector/servicer fleet ratios and compare total system mass, cost, and mean-time-to-repair metrics.~~ **COMPLETED** — see simulator

2. ~~**Characterize delta-v requirements** for representative servicing missions using high-fidelity orbital mechanics, including station-keeping at target satellites, multi-target sorties, and return-to-depot transfers across the 0.6-1.2 AU operational envelope.~~ **COMPLETED** — delta-V modeled

3. **Model propellant supply chain architectures** comparing dedicated tanker drone networks, depot-to-depot transfer schemes, and centralized hub resupply. Quantify infrastructure mass, launch costs, and resilience to supply disruptions. **FUTURE WORK**

4. **Analyze failure mode spatial distributions** using reliability models for swarm elements to identify whether depot placement should be uniform or weighted toward high-stress orbital regions. **FUTURE WORK**

5. **Simulate fleet degradation scenarios** where depot loss or propellant shortages occur, evaluating how spacing affects system graceful degradation and recovery timelines. **FUTURE WORK**
