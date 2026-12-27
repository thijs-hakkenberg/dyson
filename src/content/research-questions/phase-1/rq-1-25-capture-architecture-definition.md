---
questionId: "rq-1-25"
slug: "capture-architecture-definition"
title: "Orbital capture architecture definition"
questionType: "engineering-decision"
priority: "critical"
status: "investigating"
sourcePhase: "phase-1"
sourceBOMItemId: "bom-1-5"
sourceBOMItemSlug: "mass-drivers"
sourceBOMItemName: "Mass Drivers"
relatedBOMItems:
  - "bom-1-5"
  - "bom-1-6"
tags:
  - "capture-system"
  - "mass-driver"
  - "rendezvous"
createdDate: "2026-02-01"
---

## Background

Mass drivers represent the primary bulk material transport infrastructure for Phase 1 Dyson swarm deployment, designed to launch payloads at 2.4-3.5 km/s from lunar or Mercurian surfaces toward orbital aggregation points. The consensus document specifies coilgun architecture capable of launching 10-500 kg payloads at rates ranging from 5 launches/hour to 6 launches/minute, yielding annual throughput projections of 8,760-31,536 tonnes per driver. However, all three source models explicitly flag the orbital capture system as "critical but undefined"—the mass driver's utility is entirely contingent on successfully receiving, decelerating, and aggregating these payloads at their destination.

The capture architecture must accommodate payloads arriving at velocities between 2.4-3.5 km/s (depending on trajectory design), with velocity dispersions and positional uncertainties that remain unquantified until the capture system parameters are established. This creates a circular dependency: capture envelope sizing determines acceptable launch tolerances, which in turn constrain mass driver guidance requirements.

## Why This Matters

Without a defined capture architecture, the entire mass driver investment—estimated at 500-2,000 tonnes of imported conductor stock plus substantial in-situ infrastructure—delivers zero functional value. Payloads launched into heliocentric or cislunar trajectories without capture capability become orbital debris rather than construction material.

**Critical dependencies include:**
- **Guidance system requirements**: A ±50 km capture envelope (as recommended) versus a ±500 m precision rendezvous demands fundamentally different payload tracking and terminal guidance systems
- **Payload design constraints**: Net capture tolerates tumbling payloads; magnetic braking requires specific carrier configurations; autonomous tug rendezvous needs onboard propulsion and navigation
- **Throughput matching**: At 6 launches/minute (Gemini's cadence), the capture system must process one payload every 10 seconds—a rate incompatible with individual tug retrieval but potentially achievable with passive net or foam systems
- **Carrier reuse logistics**: The sabot/carrier strategy divergence (disposable vs. 10,000-cycle reusable) cannot be resolved without knowing whether carriers can be returned from the capture point

**Risk implications**: Selecting an undersized capture envelope forces tighter launch tolerances, increasing mass driver complexity and reducing throughput. Selecting an oversized envelope may require prohibitive capture system mass or energy expenditure.

## Key Considerations

**Velocity regime**: Payloads arrive at 2.4-3.5 km/s relative to the destination. Decelerating a 100 kg payload from 2.5 km/s requires dissipating 312.5 MJ of kinetic energy—equivalent to 87 kWh per payload. At 10 launches/hour, this represents 870 kWh/hour continuous thermal or mechanical load.

**Positional uncertainty**: Launch velocity tolerances of ±0.1% at 2.5 km/s yield ±2.5 m/s velocity dispersion. Over a 3-day cislunar transit, this compounds to positional uncertainty measured in hundreds of kilometers without mid-course correction.

**Payload survivability**: The consensus specifies payloads must survive 500 g qualification testing. Capture deceleration must remain below this threshold—at 500 g, stopping a 2.5 km/s payload requires 127 m of deceleration distance.

**Candidate architectures**:
- **Net capture**: Passive, scalable, tolerates tumbling—but net mass scales with capture envelope and velocity
- **Magnetic braking**: Contactless, potentially regenerative—requires conductive payload carriers and precise alignment
- **Foam deceleration**: High energy absorption—but consumable and generates debris
- **Autonomous tug rendezvous**: Maximum flexibility—but throughput-limited and propellant-intensive

**Mass budget sensitivity**: Capture system mass delivered to L1 or NRHO costs the same per-kilogram as any other payload until mass drivers become operational—a bootstrap problem.

## Research Directions

1. **Model velocity dispersion propagation**: Simulate launch tolerance stack-up (muzzle velocity ±0.1%, timing ±1 ms, pointing ±0.01°) through representative trajectories to quantify arrival uncertainty envelope at candidate aggregation points (EML1, EML2, NRHO).

2. **Conduct capture architecture trade study**: Evaluate net, magnetic braking, foam, and tug options against metrics of mass-per-capture, energy-per-capture, throughput capacity, and payload compatibility. Establish Pareto frontier for capture envelope size versus system mass.

3. **Define payload trim capability requirements**: Determine whether onboard cold-gas or electrospray thrusters on payloads can reduce capture envelope requirements cost-effectively, and specify delta-v budget for terminal guidance.

4. **Prototype magnetic braking at subscale**: Test eddy-current or superconducting magnetic deceleration using representative carrier geometries at 100-500 m/s to validate scaling laws before committing to full-velocity design.

5. **Establish capture-driver interface specification**: Define the contractual boundary between mass driver and capture system—arrival velocity tolerance, positional uncertainty, payload tumble rate limits, and carrier configuration requirements—to enable parallel development.


## Results so far

### 2026-12-23: how accurate a throw has to be

`publications/scripts/lunar_catch_model.py`: Earth, Moon and Sun as point masses, planar, launch from the lunar equator. Polar sites are not covered.

| Catcher at | Flight | Arrives at | Miss per 1 cm/s of launch-speed error | Error allowed for a ±50 km zone |
|---|---|---|---|---|
| Earth–Moon L2 | 2 days | 240–330 m/s | 11 km | 4.5 cm/s |
| Earth–Moon L2 | 3 days | 150–300 m/s | 22–26 km | 2 cm/s |
| Earth–Moon L2 | 8 days | 200–430 m/s | 80–97 km | 0.5–0.6 cm/s |
| Sun–Earth L1 | 30–50 days | 170–450 m/s | 42–1,200 km | 0.04–1.2 cm/s |

- The ±50 km zone in the mass-driver consensus works at Earth–Moon L2 if launch speed is held to about 0.002%. It does not work for a throw straight to Sun–Earth L1, which Claude's 2.4 km/s design aims for.
- A fixed net 100 m across would need speed control to 0.1 mm/s. So either the packages steer or retrieval craft fetch them.
- Stopping 17,500 t a year pushes the catcher with about 86 N on average. Holding station costs propellant worth about 0.8% of the cargo at an Isp of 2,000 s.
- The published L2 catcher concept has packages [arriving at about 200 m/s](https://nss.org/settlement/nasa/spaceres/III-3.html), in line with this.

**Proposed position:** catch at Earth–Moon L2 with short flights, small thrusters on reusable carriers, and tugs from there to Sun–Earth L1.

### 2026-12-28: a launcher at a pole cannot reach this catcher with a level track

| Latitude of the launcher | Rise the track needs, flight of 1 to 3 days |
|---|---|
| 0° | level |
| 20° | 0–12° |
| 45° | 9–24° |
| 85–89° | **32–46°** |

A level throw swings 146–166° round the Moon before it is as far out as L2, and L2 stands 90° from the pole. The parts list puts the launcher at a pole. Ways out: a launcher within some 20–30° of the equator, a track up a steep slope, or a catcher in an orbit that passes high over the poles. Details: `publications/data/polar-throw/` in the dyson-research repository.

**The three ways compared (28 December, A-089).** Only the first passes.

| Way | Open | Slope | Arrival, m/s |
|---|---|---|---|
| **Launcher near the equator, catcher at L2** | all the time | level | 150–240 |
| Pole, up a crater wall, flight of a day | all the time | 34° (Shackleton: 30.5° on average, 35° at most) | 630 |
| Pole, level, catcher in the Gateway's halo orbit | 5%; 34% with 12 tracks | level | about 90–250 |

**Proposed bet: the launcher stands near the equator.** Revisit if a catcher can take 630 m/s, or another orbit is open for half of the time. Details: `publications/data/launcher-catcher/`.

**Next:** the thruster and propellant per package; what happens to packages that miss.
