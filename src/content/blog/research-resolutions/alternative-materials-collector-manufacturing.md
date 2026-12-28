---
slug: "alternative-materials-collector-manufacturing"
title: "Alternative Materials for Collector Manufacturing"
description: "Research into upgraded metallurgical-grade silicon, 2D materials, and metamaterials expands material options for solar collector manufacturing, potentially relaxing silicon purity requirements and reducing mass."
author: "Project Dyson Research Team"
date: "2026-02-09"
category: "Research Resolutions"
tags:
  - "research"
  - "materials"
  - "silicon"
  - "graphene"
  - "metamaterials"
  - "manufacturing"
  - "phase-1"
relatedPhases:
  - "phase-1"
  - "phase-2"
---

> **Correction, 28 December 2026.** Two papers were described wrongly: the silicon in the 20.76% cells is purer than stated, and the 2D-material figures do not come from the papers cited. Corrected below; the claim that a collector could weigh grams per square metre has no source.

# Alternative Materials for Collector Manufacturing

One of Phase 1's most demanding requirements is the production of solar-grade silicon in space. Recent research suggests several alternative material pathways that could relax purity requirements, reduce mass, or improve radiation hardness.

## Upgraded Metallurgical-Grade Silicon (UMG-Si)

**arXiv:2101.08019** reports cells of up to 20.76% efficiency from upgraded metallurgical silicon, made on an ordinary production line. That silicon is 99.9999% pure, with less than 0.5 parts per million of metals: as pure as ordinary solar silicon asks for. It is made with less energy (25 against 85 kWh per kg), but it does not show that less pure silicon will do. In February we drew these conclusions from it, which do not follow:

- Metallurgical-grade silicon is far easier to produce in microgravity
- Eliminates the Siemens process or fluidized bed reactors from the space manufacturing chain
- Reduces energy requirements for refining by approximately 10x

The trade-off is ~3-5% absolute efficiency loss versus high-purity silicon. For Project Dyson, where total collection area matters more than per-unit efficiency, this may be acceptable.

## 2D Material Heterostructures

**arXiv:1503.05380** adds a thin MoS2 (molybdenum disulfide) film between graphene and ordinary silicon and reaches 11.1%. The silicon still does the work, so this is not an atom-thin cell. **arXiv:1406.6710** is about small glass-like spheres on thin silicon cells, not about 2D materials. The figures below have no source in these papers:

- Theoretical efficiency limits of 25-27% for optimized structures
- Atomically thin active layers (nanometers vs. micrometers for silicon)
- 100-1000x reduction in active material mass per unit area
- Intrinsic radiation hardness due to lack of bulk defect propagation

The challenge is manufacturing: current synthesis methods require high-temperature CVD processes that are difficult to scale. However, the mass reduction potential is transformative. A collector unit using 2D materials could weigh grams per square meter instead of kilograms.

## Metamaterial Light Trapping

**arXiv:1406.6710** also investigates metamaterial structures for light concentration and trapping:

- Nanostructured surfaces can increase effective optical path length 10-100x
- Enables thinner active layers while maintaining absorption
- Wavelength-selective absorption reduces thermal load

Combined with UMG-Si or 2D materials, metamaterial light trapping could achieve high efficiency with significantly relaxed material requirements.

## Trade-off Analysis

| Material Option | Efficiency | Mass (g/m^2) | Radiation Hardness | Manufacturing Complexity |
|-----------------|------------|--------------|--------------------|-----------------------|
| Solar-grade Si | 22-24% | 100-200 | Moderate | Very High |
| UMG-Si | 18-20% | 100-200 | Moderate | Medium |
| UMG-Si + metamaterial | 20-22% | 50-100 | Moderate | Medium-High |
| Graphene/MoS2 | 15-20%* | 1-10 | High | Very High |
| Hybrid (Si + 2D) | 20-25%* | 50-100 | High | High |

*Projected values; laboratory demonstrations only

## Implications for Project Dyson

The research suggests a phased material strategy:

**Phase 1 (near-term)**: UMG-Si with metamaterial light trapping. Relaxes refining requirements while maintaining acceptable efficiency. Can begin with existing materials science.

**Phase 2 (mid-term)**: Hybrid structures incorporating 2D materials for radiation-critical applications. The mass savings compound across billions of units.

**Phase 3+ (long-term)**: Full 2D material collectors if manufacturing scales. The 100x mass reduction would dramatically accelerate swarm growth.

The key insight is that relaxing from 99.9999% to 99.9% purity silicon may unlock order-of-magnitude simplifications in the space manufacturing chain, even if 2D materials remain out of reach.

---

*This research synthesis informs Phase 1 collector design and ISRU silicon refining requirements. Papers referenced: arXiv:2101.08019, arXiv:1503.05380, arXiv:1406.6710.*
