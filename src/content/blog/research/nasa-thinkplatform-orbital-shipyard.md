---
slug: "nasa-thinkplatform-orbital-shipyard"
title: "NASA Is Funding a Study of an Orbital Shipyard. Here Is What It Means for Our Plan"
description: "NIAC has selected ThinkPlatform, an autonomous 'Space DryDock', for Phase II. Its first findings match one of ours: building in space only pays above a certain scale. It also asks three questions our assembly node has not answered."
author: "Project Dyson Team"
date: "2026-12-23"
category: "Research"
tags:
  - "nasa"
  - "niac"
  - "in-space-assembly"
  - "phase-1"
  - "assembly-node"
  - "welding"
---

# NASA Is Funding a Study of an Orbital Shipyard. Here Is What It Means for Our Plan

On 18 December NASA announced [eleven Phase II awards](https://www.nasa.gov/directorates/stmd/niac/nasa-announces-new-awards-for-11-innovative-aerospace-concepts/) from its Innovative Advanced Concepts programme (NIAC), worth up to $750,000 each over two years. One of them is [ThinkPlatform](https://www.nasa.gov/directorates/stmd/niac/thinkplatform-an-autonomous-orbital-megastructure-architecture-for-construction-reuse-and-logistics-beyond-launchvehicle-constraints/), led by Dakota Labine at ThinkOrbital. NASA's page calls it "a Space DryDock concept for constructing very large spacecraft and orbital infrastructure in space".

Our Phase 1 depends on something similar. The [assembly node](/explore) is a robotic workshop at Sun–Earth L1 that puts together the first thousand solar collectors. So we read the study closely.

One caution first. NIAC pays for early studies of ambitious ideas. This is not a NASA programme to build a shipyard, and it has nothing to do with Dyson swarms. The numbers below are the study's own summary, and the page does not publish the method behind them.

## What the first study found

ThinkOrbital's Phase I study, [selected in 2025](https://www.nasa.gov/directorates/stmd/niac/construction-assembly-destination/), looked at building a shipyard in low Earth orbit. NASA's page reports four results:

- **Building in space is not automatically better.** Welded construction in orbit is "not always superior to terrestrial manufacturing". It becomes compelling when the mission needs more volume than a rocket can carry.
- **For large-volume missions it was cheaper.** Vehicles welded in space averaged "approximately 20 to 40 percent lower cost per kilogram delivered". The page does not say what they were compared with.
- **Without welding, there is a ceiling.** Other approaches became "economically impractical above roughly 500 metric tonnes of payload delivery to Mars".
- **Reuse helps.** Reused welded vehicles showed "approximately 30 percent savings relative to modular alternatives".

Phase II takes one demanding case, a reusable Mars vehicle of the 2,000-tonne class built in low Earth orbit, and asks how such a ship could be "built, protected, operated, repaired, and reused".

## Where it agrees with us

The first result is the one we recognise. Our [ISRU crossover study](/blog/isru-economic-crossover-paper) asked when making collectors from space materials becomes cheaper than launching them from Earth. The answer was also "not at first": the median crossover came at about 4,300 units, and in 15% of runs it never came at all.

> **Correction, 24 December 2026.** Our own figure does not hold on equal terms: the crossover never comes in 46% of runs with equal delivery dates, and in 96% if a truss is also priced as a truss.

The two studies measure different things. Theirs compares ways of building vehicles, and ours compares sources of material. But they point the same way. **Start on Earth, and move work into space when scale demands it.** That is why the first thousand collectors in our plan are assembled in space from parts made on Earth.

## Three questions we should borrow

**1. Does the workshop need walls?** ThinkPlatform is a *protected* dock, and Phase II will compare it with assembly in the open. Our models disagree here without saying so: GPT's node design has an enclosed clean zone for handling thin film, while Claude's sets aside a large unpressurised assembly volume. Our consensus specification lists contamination as an open question, but it never compares an enclosed workspace with an open one. It should.

**2. A few large robots, or many small ones?** The study will compare "a few high-capability robotic welding systems against distributed autonomous construction agents". Our models split on the robot fleet too, and we have no trade study that settles it. ThinkOrbital's list of scaling variables is a good starting point: panel count, weld length, material thickness, inspection demand, number of agents, power, heat and logistics.

**3. Weld, latch or snap?** This is [an open question of ours](/questions/joining-technology-selection). Claude's design uses electron-beam welding, Gemini's uses snap-fits and thermal welding, and GPT's uses mechanical latches. NASA's page names electron-beam welding for large orbital structures as a technology its roadmap must cover, so evidence may be on the way.

There is a limit to how far this transfers. A Mars ship is a small number of heavy, stiff, pressurised structures. A collector is a thin membrane that has to be made a hundred thousand times. Welding results should inform the node itself, the factories and the tugs. They say much less about the collectors.

## What we will do

- Add enclosed against open assembly, and few against many robots, as trade questions for the Phase 1 assembly node, and try to answer them by simulation first.
- Use ThinkOrbital's scaling variables in that model, so the results can be compared.
- Read the Phase II results against our own assumptions when they are published, including where they prove us wrong.

A project like ours is easy to dismiss as science fiction. It helps that the unglamorous middle step, a yard in orbit where robots build things too big to launch, is now a funded engineering question.

*Sources: NASA's [ThinkPlatform](https://www.nasa.gov/directorates/stmd/niac/thinkplatform-an-autonomous-orbital-megastructure-architecture-for-construction-reuse-and-logistics-beyond-launchvehicle-constraints/) page and [award announcement](https://www.nasa.gov/directorates/stmd/niac/nasa-announces-new-awards-for-11-innovative-aerospace-concepts/), both dated 18 December 2026, and the 2025 [Phase I page](https://www.nasa.gov/directorates/stmd/niac/construction-assembly-destination/). Project Dyson has no affiliation with NASA or ThinkOrbital.*
