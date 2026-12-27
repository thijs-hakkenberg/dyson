---
questionId: "rq-0-45"
slug: "autonomous-replication-failure-modes"
title: "Autonomous replication failure modes across generations"
questionType: "engineering-decision"
status: "open"
priority: "high"
sourcePhase: "phase-0"
sourceBOMItemId: "bom-0-3"
sourceBOMItemSlug: "material-processing-station"
sourceBOMItemName: "Material Processing Station"
relatedBOMItems:
  - "bom-0-3"
  - "bom-2-3"
parentQuestionId: "rq-0-28"
tags:
  - "self-replicating"
  - "failure-modes"
  - "quality-control"
  - "autonomous-manufacturing"
  - "generational-drift"
createdDate: "2026-02-10"
---

> **Update, 2026-12-26.** The "25 copies per 12 months" below mixes two things: 4% imported parts limits copies per tonne sent from Earth, not copies per year. From mass flow a copy takes 19 months (10–37) at best effort (rq-2-34).
>
> **2026-12-27.** The imported 4–6% now has a list. About 1% of a factory must come from Earth in any case (electronics, plastics, lubricants), 3% without extra plants for furnace linings, bearings and solar cells, 5.4% if copper and alloying metals are not replaced (`import-list/` in the research repository). Of the extra plants the one for linings is worth building first: 1.3% of a factory's weight, and imports fall to 1.8% (`extra-plants/`).

## Background

The capacity cost model from rq-0-28 assumes self-replicating manufacturing foundries that produce approximately 25 copies per 12-month replication cycle, growing from 1,000 seed foundries to 10^6 in roughly 10 generations. However, each generation of replication introduces potential quality degradation — manufacturing tolerances compound, sensor calibration drifts, and material impurities accumulate. Unlike biological replication, which has error-correction mechanisms refined over billions of years, engineered self-replication must address quality drift explicitly.

## Why This Matters

If quality degrades by even 1% per generation:
- After 10 generations, cumulative degradation could reach 10%
- Later-generation units may fail to meet specifications
- Failure rate escalation could halt exponential growth
- The capacity cost model's assumptions break down
- Remediation requires human intervention at scales that defeat the purpose of autonomy

Understanding and bounding generational failure modes is essential for validating the economic model that justifies Phase 2-3 budgets.

## Key Considerations

- Manufacturing tolerance stack-up across generations (each copy is slightly worse than its parent)
- Sensor and measurement system calibration drift
- Software/firmware integrity across replication (digital is easier than analog)
- Material composition drift as feedstock varies between asteroid bodies
- Quality assurance becomes harder as the number of units exceeds inspection capacity
- Biological analogy: error correction codes (DNA repair) vs. error accumulation (aging)

## Research Directions

1. **Tolerance analysis across generations**: Model how manufacturing tolerances compound over 10+ generations of self-replication, identifying which dimensions and parameters are most sensitive to drift.

2. **Self-calibration architecture**: Design systems that can verify and correct their own calibration using reference standards, without requiring external measurement equipment.

3. **Digital twin verification**: Develop approaches where each manufactured unit is compared against its digital specification to detect degradation before the unit enters service.

4. **Graceful degradation boundaries**: Establish performance thresholds below which a replicated unit should not itself replicate, creating a natural quality firewall.

5. **Biological error correction analogs**: Study DNA replication error correction mechanisms for principles applicable to engineered self-replication (checksums, redundancy, repair cycles).

## First result (2026-12-26)

Each copy is assumed to lose a fixed share of its parent's quality. **No measured value exists**; 1% and 5% are illustrations.

| Lost per copy | Quality after 9 / 25 / 38 copies, uncorrected | Faults to find and repair in each copy to hold 95% |
|---|---|---|
| 1% | 0.91 / 0.78 / 0.68 | 16% |
| 2% | 0.83 / 0.60 / 0.46 | 28% |
| 5% | 0.63 / 0.28 / 0.14 | 49% |

- **For 320 factories (six copies) this is a nuisance.** For a swarm that catches a real share of the Sun it would stop growth.
- **Modest inspection holds it,** because repair resets the start of every copy. Faults that inspection never looks for keep adding up.
- Master gauges and software checks from Earth weigh a few kilograms and remove the doubt.
- The model says nothing about a design fault that all copies share.

*`publications/data/factory-fleet/` in the dyson-research repository.*
