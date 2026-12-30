---
questionId: "rq-3a-2"
slug: "self-replication-closure-threshold"
title: "Self-replication closure threshold for autonomous manufacturing foundries"
questionType: "simulation"
priority: "critical"
status: "investigating"
sourcePhase: "phase-3a"
sourceBOMItemId: "bom-3a-4"
sourceBOMItemSlug: "self-replicating-manufacturing-foundries"
sourceBOMItemName: "Self-Replicating Manufacturing Foundries"
relatedBOMItems:
  - "bom-3a-4"
  - "bom-3a-6"
  - "bom-3a-1"
relatedResearchQuestions:
  - "rq-1-49"
arxivReferences:
  - "2110.15198"
tags:
  - "self-replication"
  - "manufacturing"
  - "closure-ratio"
  - "von-neumann"
createdDate: "2026-02-08"
---

> **Reopened, 29 December 2026.** The February answer said that every closure ratio of 85% or more reaches 10,000 foundries, in 25.2 years at 99%, and that quality matters more than closure. Its simulator took the copy time as given, and its factories never failed or wore out. It has been replaced.
>
> **What we find now.** How much machinery a factory makes per kilogram of itself, and what share of its time goes to copies, set the pace. A copy takes about 19 months at best effort (10–37) and the fleet doubles in about 30 months (13–134). If factories spend 30% of their time on copies, 57% of runs never double. See [how many factories](/questions/factory-fleet-size) and the [new simulator](/questions/self-replication-closure-threshold/simulator). The share that must come from Earth is still open: about 3 to 6% in our lists, and nobody has shown it.

## Background

The Matrioshka brain construction timeline depends critically on self-replicating manufacturing foundries that can exponentially expand production capacity. The consensus target is >=96% mass closure—meaning 96% of a foundry's mass can be produced by an identical foundry using only in-situ resources. The remaining 4% would be "vitamins" imported from Earth or specialized facilities.

However, achieving high closure ratios for complex manufacturing equipment has never been demonstrated. Semiconductor fabrication alone requires dozens of specialized materials and chemicals. The question is: What is the minimum achievable closure ratio for foundries capable of producing computational substrate tiles, and what does this imply for the "vitamin" supply chain?

## Why This Matters

The difference between 90% and 99% closure ratio has massive implications for construction timelines and logistics:

- At 90% closure: Each doubling of foundry capacity requires importing 10% of total mass from external sources
- At 99% closure: Each doubling requires only 1% external mass
- Over 10 doublings (1000x capacity expansion), the cumulative vitamin import differs by 10x

**Key dependencies:**
- **Feedstock supply chain (bom-3a-6)**: Mining fleet sizing depends on whether materials go primarily to foundries or to vitamin production
- **Computational substrate tiles (bom-3a-1)**: Tile design must account for foundry manufacturing constraints
- **Construction timeline**: Replication cycle time (target: 12 months) determines how quickly the Matrioshka brain can be built

**Risk consequences:**
- If closure ratio is lower than expected, the vitamin supply chain becomes a bottleneck that limits exponential growth
- Certain "vitamin" materials may be rare in asteroid/KBO feedstock, requiring specialized prospecting and processing
- Manufacturing defects compound across replication generations, potentially degrading foundry quality over time

## Key Considerations

**Materials requiring high-purity processing:**
- Semiconductor-grade silicon and germanium for compute substrates
- Rare earth elements for magnets and optical components
- Noble metals for contacts and reflective coatings
- High-purity gases for chemical vapor deposition

**Manufacturing processes difficult to replicate:**
- Extreme ultraviolet (EUV) lithography sources
- High-vacuum chamber fabrication
- Precision optical components for alignment systems
- Ultra-clean environment maintenance

**Closure ratio precedents:**
- RepRap 3D printers: ~50% self-replication (structural parts only)
- NASA advanced manufacturing studies: 80-90% theoretical for simple structures
- No demonstrated closure >95% for complex manufacturing systems

## Research Directions

1. **Component-by-component closure analysis**: Catalog every part of a hypothetical foundry and assess which can be manufactured in-situ vs. which require imported vitamins. Identify the long-pole closure-limiting components.

2. **Vitamin material availability in asteroid/KBO feedstock**: Map the availability of closure-limiting materials (rare earths, noble metals, high-purity gases) in likely feedstock sources. Determine if specialized mining targets are needed.

3. **Alternative manufacturing pathways**: Explore whether non-traditional approaches (molecular beam epitaxy, atomic layer deposition, 3D-printed optics) could achieve higher closure ratios than conventional semiconductor fabs.

4. **Multi-generation replication degradation**: Model how manufacturing tolerances compound across foundry generations. Determine if periodic "refresh" from higher-quality seed foundries is needed.

5. **Minimum viable foundry architecture**: Design the simplest possible foundry that can still produce computational substrate tiles, optimizing for closure ratio rather than production rate.
