---
questionId: "rq-1-54"
slug: "lunar-package-strength"
title: "Will a pressed lunar package survive launch and capture?"
questionType: "simulation"
status: "open"
priority: "high"
sourcePhase: "phase-1"
sourceBOMItemId: "bom-1-8"
sourceBOMItemSlug: "lunar-feedstock-plant"
sourceBOMItemName: "Lunar Feedstock and Packing Plant"
relatedBOMItems:
  - "bom-1-8"
  - "bom-1-5"
  - "bom-1-9"
relatedResearchQuestions:
  - "rq-1-50"
  - "rq-1-25"
tags:
  - "regolith"
  - "sintering"
  - "packaging"
createdDate: "2026-12-23"
---

## Background

The mass-driver spec says what is launched (100 kg) but not what it is. The film shows regolith pressed, sintered and banded into a cylinder 0.66 m across and 0.62 m long. Nobody has checked that such a package survives 100 g for 2.5 s, a day or more in vacuum and sunlight, and a catch at 150–430 m/s relative speed.

## How this gets answered

- **Simulation** (this machine): stress in a sintered cylinder under 100–500 g with published strengths of sintered simulant; energy and heat per package; plant power and machine count at 10–30 launches an hour.
- **Experiment**: press and sinter simulant; spin or drop tests at 100–500 g.

## Done when

A package design has a stated margin at 100 g and 500 g, and the plant has an energy and mass budget with ranges.

## Results so far (2026-12-28)

- **The package in the film is a foam.** 100 kg at 0.66 × 0.62 m has 84% pores and breaks. A sintered brick of 100 kg is 0.38 m across.
- **A dense brick survives launch, with room to spare, at 100 and at 500 g if it is pushed at the base.** Going into sun or shade probably cracks it: the heat stress is too high in 86% of draws.
- **A bag of loose soil has neither problem** and weighs under 2 kg by a hand calculation. **Proposed reference: the bag.** Revisit when a sintered block survives sun and shade in a vacuum chamber.
- At the catch any package needs 11–94 m to stop at 100 g.

Strengths come from search results, heat flow is assumed. Details: `publications/data/lunar-package/` in the dyson-research repository. The energy budget of the packing plant and a test are still open.
