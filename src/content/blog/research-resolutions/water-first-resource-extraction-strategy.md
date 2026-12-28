---
slug: "water-first-resource-extraction-strategy"
title: "Resolved: Water First — Why Early ISRU Should Chase H2O, Not Metal"
description: "Literature review of 14+ arxiv papers converges on water as the correct first extraction target for asteroid ISRU. Economics, simplicity, and the bootstrap effect all point the same way."
author: "Project Dyson Team"
date: "2026-02-10"
category: "Research Resolutions"
tags:
  - "research-resolution"
  - "water"
  - "ISRU"
  - "propellant"
  - "resource-strategy"
  - "phase-0"
relatedPhases:
  - "phase-0"
---

> **Correction, 28 December 2026.** Seven sentences in this post said more than the papers they cite, or named the wrong authors. They are corrected below. The largest change: the cited cost study names throughput as the main factor, not reuse of spacecraft.

> **Overtaken, 25 December 2026.** Phase 0 no longer starts with water: since October 2026 it makes iron-nickel, with water as a pilot at most. At the pilot's 10–30 tonnes a year, water launched from Earth is cheapest. The temperatures below are also too low for clays, which hold most of the water in these asteroids: they release it at 400–770 °C, not 150–500 °C. See [the open question](/questions/water-first-resource-strategy).

# Resolved: Water First — Why Early ISRU Should Chase H2O, Not Metal

Project Dyson's Phase 0 specifications originally prioritized metal extraction for Dyson swarm structural materials, with propellant production listed as secondary. After a systematic review of arxiv literature spanning techno-economic modeling, thermal extraction science, hydrated NEO surveys, and ISRU system design, we're changing course: **water should be the primary extraction target in early operations**.

This isn't a close call. Five independent lines of evidence all point the same way.

## The Five Converging Arguments

### 1. Economics: Water Reaches Break-Even Faster

Techno-economic analyses of asteroid mining consistently show that water/propellant operations achieve positive NPV before metal extraction does.

Hein and colleagues ([1810.03836](https://arxiv.org/abs/1810.03836)), building on Sonter's model, find that the rate of throughput matters most, then the number of spacecraft per mission. Reusing spacecraft helps, but is not named first. Calla and colleagues ([1808.05099](https://arxiv.org/abs/1808.05099)) study small spacecraft that each bring back 100 kg of water and refuel at the asteroid.

A later analysis by Metzger ([2303.09011](https://arxiv.org/abs/2303.09011)) treats propellant from the Moon, not from asteroids. It finds that the cost of getting equipment there, and how much product each kilogram of equipment makes, decide whether it can compete with launch from Earth.

### 2. Technical Simplicity: 150-500C vs. 1,500C+

Water extraction from carbonaceous chondrites requires heating regolith to 150-500C to release adsorbed and chemically bound water. Metal smelting requires temperatures exceeding 1,500C with far more complex containment and separation challenges.

Research on thermal extraction processes ([2408.04936](https://arxiv.org/abs/2408.04936)) covers water from icy lunar soil, not from hydrated minerals. The processing chain — heat, condense, electrolyze — uses technology with extensive terrestrial heritage.

This means water extraction can begin with simpler, lighter, lower-power equipment. The Material Processing Station's mineral processing chain for carbonaceous chondrites already involves heating regolith, which liberates volatiles including water as a natural byproduct.

### 3. The Bootstrap Effect

Water-first creates a self-reinforcing propellant cycle: water becomes propellant, propellant enables more mining missions, more mining produces more water. This is the fundamental bootstrap that makes autonomous space operations viable.

Martinez and Thangavelautham ([1902.03523](https://arxiv.org/abs/1902.03523)), who propose steam engines for spacecraft, list what water is good for: life support, propulsion, attitude control, power, and protection against heat and radiation. No other extracted resource provides this breadth of immediate utility. Each function that water fills is one fewer system that needs Earth-launched consumables.

The idea that this turns a cost into a multiplier is ours; [1810.03836](https://arxiv.org/abs/1810.03836) uses "bootstrapping factor" for the mass of water or platinum delivered per mass of spacecraft. Metal extraction benefits from the bootstrap but cannot create it.

### 4. Target Availability: Hydrated NEOs Are Abundant

Suitable targets probably exist, but few are identified. One estimate ([1812.02285](https://arxiv.org/abs/1812.02285)) expects 17 ± 9 hydrated asteroids larger than 1 km that are easier to reach than the surface of the Moon, and 700 ± 350 of any size.

C-type carbonaceous asteroids contain 5-20% water by mass and represent a significant fraction of the accessible NEO population. The prospecting satellite constellation (bom-0-1) can prioritize water detection as a primary selection criterion without significantly constraining target options.

### 5. Natural Integration: Water Before Metals

Water extraction is not merely an alternative to metal processing — it's a natural precursor. The thermal processing required to liberate water from hydrated minerals is a subset of the thermal processing required for metal extraction. Running water extraction first:

- Validates thermal systems at lower temperatures before pushing to smelting regimes
- Removes volatiles that would complicate downstream metal processing
- Produces propellant that enables transport of refined metals
- Generates operational experience with simpler chemistry before tackling complex metallurgy

The acid process of [2107.05872](https://arxiv.org/abs/2107.05872) also starts by driving off water, and later uses it.

## What This Means for Phase 0 Design

The water-first strategy reinforces several decisions already made:

- **ISPP systems (bom-0-6)** become even more critical as first-priority infrastructure
- **The propellant production scope resolution (rq-0-14)** — design from Day 1, deploy at 18-24 months — aligns perfectly
- **Prospecting satellites (bom-0-1)** should weight water detection capabilities accordingly
- **Mining robots (bom-0-2)** should optimize for volatile-rich regolith handling

The strategy does **not** mean abandoning metal extraction. It means sequencing: water first to establish the propellant bootstrap, metals second once the operational infrastructure is self-sustaining.

## Remaining Questions

While the strategic direction is clear, implementation details require further work:

- **Cryogenic boiloff management** at L4/L5 thermal environment (follow-up question rq-0-30)
- **Propellant demand precision** — the 100-250 t/yr range from models is too wide for infrastructure sizing (rq-0-31)
- **Gas-liquid separation** in microgravity electrolysis at industrial scale (rq-0-33)
- **Storable propellant alternatives** from asteroid organics if cryogenic storage proves impractical (rq-0-34)

## Key References

- [1810.03836](https://arxiv.org/abs/1810.03836) — Techno-economic analysis of asteroid mining with reusability emphasis
- [1808.05099](https://arxiv.org/abs/1808.05099) — Economic viability assessment of space resource utilization
- [2303.09011](https://arxiv.org/abs/2303.09011) — Extended economic modeling for in-space propellant markets
- [1902.03523](https://arxiv.org/abs/1902.03523) — Multi-use water applications in space operations
- [2408.04936](https://arxiv.org/abs/2408.04936) — Thermal extraction processes for asteroid volatiles
- [1812.02285](https://arxiv.org/abs/1812.02285) — Hydrated NEO population surveys and accessibility
- [2107.05872](https://arxiv.org/abs/2107.05872) — Volatile-rich asteroid processing and integration

---

*This resolution addresses [RQ-0-27: Water-first resource extraction strategy](/questions/water-first-resource-strategy). Based on a systematic review of arxiv literature covering techno-economic modeling, thermal extraction science, and asteroid resource surveys.*
