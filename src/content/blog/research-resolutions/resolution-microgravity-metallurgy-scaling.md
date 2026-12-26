---
slug: "resolution-microgravity-metallurgy-scaling"
title: "Resolved: Can We Do Metallurgy in Space at Industrial Scale?"
description: "Consensus: pure microgravity smelting won't work, but a hybrid station with a rotating smelting arm at 0.05-0.15g solves the physics. The 6-8 order magnitude gap is an architecture problem, not a research dead end."
author: "Project Dyson Team"
date: "2026-03-19"
category: "Research Resolutions"
tags:
  - "resolution"
  - "discussion"
  - "phase-0"
  - "metallurgy"
  - "microgravity"
  - "artificial-gravity"
  - "processing-station"
  - "project-ending-risk"
---

> **Update, 20 October 2026.** The station this resolution sized was abandoned in the October 2026 re-assessment. Whether gravity is needed at all is now contested: partial-gravity melting (T07) is one route alongside no-melt carbonyl refining (T06) and H₂ reduction (T17), each at TRL 2–3 to 2–4. A 100 g ISS experiment cannot retire the risk. See the [TRL dashboard](/analysis/technology-readiness).

> **Correction, 25 December 2026.** The gravity needed to separate slag depends on the size of the droplets: about 0.002 g for 1 mm and 0.18 g for 0.1 mm. A single threshold does not follow from the equation in our Paper 04. The parts listed in that paper add up to 291–408 tonnes, not 340–430. Four of its sources could not be found. See the note on the [publications page](/publications).

# Resolved: Can We Do Metallurgy in Space at Industrial Scale?

This was the question that kept us up at night. Project Dyson's Material Processing Station needs to process 50,000 tonnes of asteroid material per year. The ISS Electromagnetic Levitator processes 2-gram samples. That's a gap of six to eight orders of magnitude, and the entire project dies if we can't bridge it.

Our three-model deliberation reached unanimous consensus in 2 rounds, and the answer reframes the question entirely.

## The Answer: Don't Fight the Physics, Design Around It

The key insight: **the metal processing chain is not one problem, it's many**. Different operations have fundamentally different gravity needs:

- **Smelting and slag separation** need gravity. Buoyancy-driven separation of molten slag from metal requires at least 0.01-0.05g. Electromagnetic containment of tonne-scale melt pools is physically impractical.
- **Zone refining** benefits from *no* gravity. Suppressing convection in the molten zone produces sharper impurity segregation, potentially reaching solar-grade silicon purity in fewer passes.
- **Electrolysis** now works in microgravity. The 2025 Nature Chemistry breakthrough showed permanent magnets achieve 240% current density improvement through diamagnetic phase separation.

## The Architecture: A Station with Gravity Zones

The recommended design has multiple gravity environments:

1. **Zero-g core**: Central station with habitat, power, docking, and refining modules
2. **Rotating smelting arm**: ~50m radius at ~1.4 RPM producing 0.1g at the smelting floor
3. **Material transfer**: Central axle elevator moves feedstock out and refined metal back

Total mass: 340,000-430,000 kg. The rotating arm adds only 10,000-15,000 kg net penalty after eliminating the electromagnetic confinement hardware that a pure microgravity design would require.

## What This Means for the Project

This shifts microgravity metallurgy from a **project-ending research risk** (TRL 2-3, gap 4-5 levels) to an **engineering development challenge** (TRL 3-4 with clear path). The contingency allocation can drop from 30-40% to 15-20%, freeing approximately $5-10B in the program budget.

## What We Still Don't Know

The critical unknown is the minimum gravity level for each process step. Almost no data exists in the 0.01-0.2g regime. We've proposed a $550-810M, 6-year experimental campaign including a dedicated partial-gravity platform to fill this gap.

## Read More


- Paper 04 draft: *Microgravity Metallurgy at Industrial Scale* (Version B, needs a revision, see the [publications page](/publications))
