---
questionId: "rq-2-30"
slug: "megaswarm-collisional-cascade-timescales"
title: "Megaswarm collisional cascade timescales and long-term survivability"
questionType: "analysis"
priority: "high"
status: "investigating"
sourcePhase: "phase-2"
sourceBOMItemId: "bom-2-1"
sourceBOMItemSlug: "collector-satellites"
sourceBOMItemName: "Collector Satellites"
relatedBOMItems:
  - "bom-2-1"
  - "bom-1-1"
  - "bom-1-7"
tags:
  - "collision-avoidance"
  - "orbital-mechanics"
  - "swarm-longevity"
  - "Kessler-syndrome"
  - "maintenance"
arxivReferences:
  - "2504.21151"
createdDate: "2026-02-12"
---

## Background

Lacki (2025, arxiv:2504.21151) analyzes the long-term fate of Dyson megaswarms without active maintenance, finding that collisional cascades destroy a minimal swarm at 1 AU around a solar-type star in approximately **41,000 years**. Even with an average inter-element collision time of ~1 million years, the stochastic nature of early collisions triggers cascading fragmentation far sooner. This research directly challenges the implicit assumption in Project Dyson's planning that the swarm, once built, remains structurally viable over indefinite timescales.

While existing questions (rq-1-6, rq-2-3) address collision avoidance during the 10-25 year operational deployment phase, they do not model the **century-to-millennium-scale degradation trajectory** of the full swarm under realistic failure modes: guidance system degradation, propellant depletion, control software obsolescence, and cumulative debris generation from micrometeorite impacts.

## First result (2026-12-24)

**Does one collision set off the next? In our model it does not, as long as the swarm is one flat ring.**

- Neighbours meet at less than 1 m/s. That is hundreds of thousands of times less energy per kilogram than it takes to shatter a satellite.
- What comes loose is a second drifting unit and some film, and sunlight pushes the film out of the ring's sheet.
- At 25 km one loose object makes about 0.001 new ones in a century, even with ten million units.
- A runaway needs units closer than about 1.5 km that cannot react, or a swarm of billions.
- **Dead units left in place** are no danger to 100,000 units for a century. With ten million units, removal starts to matter after a century or more.
- **What we do not know:** how film tears in a slow contact. That is assumed, and we found no test of it. Rings that cross each other were not studied; there units meet at kilometres per second, as in the published 41,000 years.

*Screening model, `publications/data/swarm-debris/` in the dyson-research repository.*


## One ring, a rope, or crossing orbits? (2026-12-26)

- **One flat ring is enough for the whole plan.** 100,000 collectors use 0.3% of a single line of units 25 km apart. The line holds 30 million.
- **Beyond that there is a shape in which paths never cross: a rope.** Every orbit is slightly stretched and slightly tilted by the same amount, and the bundle turns once per orbit. In our runs it holds up to about 1% of the Sun, also after 25 years with the pull of Venus, Earth and Jupiter: neighbouring paths keep at least 97% of their distance.
- **Crossing orbits are no danger at 100,000 units.** If nobody steered at all, one unit would be struck once in trillions of years. The plan's limit is reached near 0.001% of the Sun.
- **Dead units are the real limit of a large swarm.** One that keeps facing the Sun stays on its path. One that tumbles loses the push of sunlight and cuts through the rope at about 64 m/s. At 1% of the Sun it must be gone in about three days, and sooner in a thinner, denser rope or for a lighter collector.

**Bet:** one flat ring up to 30 million units, a rope beyond. **Revisit when** the force to hold a rope turns out larger than sunlight can give, or collectors cannot be made to fail while facing the Sun. Both were looked at the same day, see below.

**Can a dead collector keep facing the Sun?** On paper, yes. Put the heavy part on a 20 m boom on the sunward side of the film, and sunlight turns the unit like a weather vane, for about 0.1% more mass.

- It catches a unit that turned slower than about once in 8 hours when it failed. A working collector turns once in 0.7 years.
- **The swing has to die out.** Left swinging 10 degrees it may stay about 180 days in a swarm of 1% of the Sun, at 30 degrees 20 days. Tumbling or edge-on, a collector without laser sheet has 1.4 days.
- Holding a rope takes about a fifth of the force a collector has.
- **A soft hinge with a damper between boom and film ends the swing in one to two days**, without power, and also catches units that fail while turning.
- **Uneven ageing is then the limit.** If one edge of the film takes 2% more push than the other, the unit hangs about 14 degrees crooked with a soft hinge on a 20 m boom, 4 degrees with a stiffer hinge on 50 m.
- **A small swarm should fly as wide as a large one (2026-12-27).** The time a dead unit has depends on the spacing alone. About 60 km between units, 70 if films age less evenly, gives a unit that hangs still 100 days at every size. At 0.1% of the Sun that is 2.4 times the thickness of our old rule and costs the middle unit about a year of slow travel. A unit that tumbles would need 255 km, so it must still be fetched within days.
- Not worked out: a real hinge and damper, and the frame that keeps the film stiff enough.

*Screening models, one author, `publications/data/ring-shape/`, `fail-facing-sun/`, `damped-swing/` and `small-swarm/` in the dyson-research repository.*

## Why This Matters

Project Dyson's Phase 2 swarm represents a civilization-scale investment ($50T+). Understanding how long it survives as a functioning energy collector—and what maintenance cadence keeps it viable—directly determines:

- **Return on investment timescales**: If the swarm degrades to non-functionality in 10,000 years without maintenance, but requires 500 years to build, the economics change fundamentally
- **Maintenance infrastructure sizing**: The station-keeping, repair, and debris cleanup infrastructure must be sized for the actual degradation rate, not just the deployment rate
- **Design for graceful degradation**: Knowing that cascade timescales are ~41,000 years for uncontrolled swarms informs how much margin active control provides and what failure modes trigger cascade onset
- **Governance and institutional requirements**: Multi-century maintenance demands institutional continuity far beyond any existing human organization (connects to rq-0-29)

Lacki's finding that Jupiter's gravitational perturbations alone destroy a 1 AU megaswarm in a few hundred thousand years adds urgency: even partial loss of station-keeping capability on a subset of elements could accelerate cascade onset to within human-relevant timescales.

## Key Considerations

**Lacki's Key Results (arxiv:2504.21151):**
- Minimal occulting swarm at 1 AU around Sun-like star: 340 elements
- Average collision time for randomized velocities: ~1 million years
- Cascade destruction time: ~41,000 years (much sooner due to stochastic early collisions)
- Ring-based architecture (elements in altitude-separated rings): extends intrabelt collision time to tens of thousands of years
- Jupiter perturbation timescale: hundreds of thousands of years
- Red giant hosts (25 R☉): cascade time extends to 5.3 billion years
- M-dwarf hosts (0.1 R☉): cascade time collapses to ~4 months

**Project Dyson's Different Regime:**
- Our swarm is far larger than minimal (billions of elements, not hundreds)
- Elements have active station-keeping (ion/electrospray propulsion, solar sailing)
- 10-50 km minimum separation maintained by autonomous collision avoidance
- But: propellant is finite, control systems degrade, software requires updates

**Key Questions for Modeling:**
- What is the cascade timescale for our specific swarm density and element count?
- How does partial control system failure (e.g., 1% of elements losing station-keeping per year) accelerate cascade onset?
- What is the minimum maintenance cadence to prevent cascade initiation?
- Does the ring/shell architecture (which Lacki finds superior) align with our phased-array power transmission requirements?

## Research Directions

1. **N-body cascade simulation**: Adapt Lacki's analytical framework to Project Dyson's specific swarm parameters (element count, mass, spacing, orbital distribution). Run Monte Carlo simulations of cascade propagation under various partial-failure scenarios.

2. **Maintenance threshold analysis**: Determine the minimum fraction of elements that must maintain active station-keeping to prevent cascade onset. This defines the "maintenance floor" below which the swarm self-destructs.

3. **Debris evolution modeling**: Model the long-term debris environment generated by micrometeorite impacts, element end-of-life events, and rare collisions. Determine whether debris accumulation itself triggers cascade onset within operational timescales.

4. **Institutional maintenance requirements**: Connect cascade timescales to the governance question (rq-0-29) by quantifying what "active maintenance" means in terms of manufacturing capacity, repair fleet size, and organizational continuity.

5. **Architecture optimization for longevity**: Evaluate whether Lacki's ring-based architecture is compatible with phased-array power transmission, and whether orbital geometry choices can extend cascade timescales by orders of magnitude while maintaining energy collection efficiency.

> **Update, 2026-12-26: a much larger swarm.** At 1% of the Sun a flat ring no longer fits. (Corrected the same day: units need not cross, see the rope above.) On freely crossing orbits a unit that cannot steer is then hit after about 12 years, and dead units have to be gone within about nine days to stay below the plan's limit. At 0.01% there are 850 days (rq-2-38).
