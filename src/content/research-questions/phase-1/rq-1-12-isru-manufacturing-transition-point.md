---
questionId: "rq-1-12"
slug: "isru-manufacturing-transition-point"
title: "In-space vs Earth manufacturing transition point"
questionType: "simulation"
priority: "high"
status: "investigating"
sourcePhase: "phase-1"
sourceBOMItemId: "bom-1-2"
sourceBOMItemSlug: "pv-blanket-arrays"
sourceBOMItemName: "PV Blanket Arrays"
relatedBOMItems:
  - "bom-1-2"
  - "bom-2-3"
tags:
  - "ISRU"
  - "manufacturing"
  - "economics"
  - "scaling"
createdDate: "2026-02-01"
answeredDate: "2026-02-03"
---

## Background

PV Blanket Arrays form the fundamental energy-harvesting infrastructure of the Dyson swarm, with Phase 1 targeting deployable thin-film photovoltaic units ranging from 1,000 m² to 1 km² depending on design philosophy. The consensus document reveals a fundamental divergence on manufacturing strategy: Claude and GPT assume Earth-based roll-to-roll production for Phase 1, while Gemini asserts that in-situ manufacturing on Mercury or asteroids is mandatory from the start, arguing that 1 km-scale structures cannot be launched from Earth. This disagreement directly motivates the need to quantify the transition point where in-situ resource utilization (ISRU) becomes economically and logistically superior to terrestrial manufacturing and launch.

The question becomes particularly acute given the extreme mass scales involved. A single 1 km² unit at 45 g/m² areal density represents 45,000 kg of PV blanket material alone—approaching the payload capacity of heavy-lift vehicles for a single unit. Scaling to swarm-level deployment (thousands to millions of units) makes Earth-launch logistics increasingly untenable.

## Why This Matters

The manufacturing location decision cascades through nearly every aspect of Phase 1 architecture:

**Launch Infrastructure Dependencies**: Earth-based manufacturing requires sustained heavy-lift launch capacity. At 45,000 kg per 1 km² unit, deploying even 100 units demands 4,500 metric tons to orbit—equivalent to roughly 45 Starship launches at full capacity, assuming no packaging overhead.

**Capital Investment Timing**: ISRU requires substantial upfront investment in extraction, refining, and fabrication infrastructure before producing the first PV unit. Misestimating the transition point either delays swarm deployment (if ISRU is pursued prematurely) or creates a logistics bottleneck (if Earth manufacturing is extended too long).

**Material Availability**: The consensus document identifies tellurium and indium supply constraints at Dyson-scale production. ISRU potentially bypasses terrestrial supply chains but introduces new constraints based on asteroid or lunar regolith composition.

**Risk Profile**: Earth manufacturing leverages TRL 9 processes with known failure modes. ISRU introduces novel failure modes in low-gravity material handling, vacuum processing, and autonomous quality control—all requiring validation before committing to production dependence.

## Key Considerations

**Mass-to-Orbit Economics**: Current launch costs ($1,000-2,000/kg to LEO for heavy lift) versus projected ISRU capital costs determine the crossover point. The 35-50 g/m² target areal density directly affects total mass requiring launch.

**Minimum Viable Seed Factory**: ISRU requires deploying extraction equipment, refineries, and fabrication lines before producing PV units. This "seed factory" mass and complexity establishes the minimum scale at which ISRU becomes viable.

**Material Processing Requirements**: CdTe thin-film requires cadmium and tellurium; perovskite cells require lead and organic compounds; III-V cells require gallium, arsenic, and indium. Each pathway has different ISRU feasibility based on source body composition.

**Production Rate Scaling**: Earth-based roll-to-roll manufacturing can achieve high throughput immediately. ISRU production rates depend on extraction yields, processing capacity, and autonomous operation reliability—likely starting at lower rates with gradual scaling.

**Quality Control in Autonomous Operations**: The Level 4+ autonomy requirement extends to manufacturing. In-space fabrication must achieve comparable defect rates to terrestrial production without human inspection.

**Orbital Location Coupling**: Gemini's 0.3 AU Mercury-orbit preference aligns with Mercury-based ISRU; Earth-Sun L1 deployment favors Earth or lunar manufacturing. The manufacturing location and operational orbit are interdependent decisions.

> **Checked, 2026-12-24. The answer below does not hold on equal terms.** The script does produce its numbers. But Earth pays about five years earlier than the space plant, and the simple truss is priced as a $50–100M spacecraft module.

## Result (2026-12-24)

| Comparison | Making it in space becomes cheaper within 40,000 units |
|---|---|
| As the paper has it | 85% of draws |
| Both routes deliver on the same dates | 54% |
| Truss at the paper's own price of $15–30M | 26% |
| **Both corrections** | **3.5%** |

- **No unit count for the switch is supported,** neither 3,500 nor 4,300. Do not plan one.
- **Plant capital decides.** For simple structures the plant must cost less than about $13M per tonne it makes each year; for spacecraft-class products about $75M. Our $65B plant is an assumption.
- **A much larger plant can turn it round.** At a hundred times the output 44% of draws favour space even at the truss price, if capital grows slower than output. So the long-term case is open, not lost.

*Data: `publications/data/paper01-recheck/` in the dyson-research repository.*

## Answer (March 2026, does not hold on equal terms)

**A rigorous NPV-based Monte Carlo analysis (10,000 runs, 20 stochastic parameters, copula correlations) finds crossover in 85% of parameter draws at r=5%, with a conditional median of ~4,300 units and Kaplan-Meier median of ~5,350 units. The result is dominated by ISRU capital cost K (63% of variance).**

This answer supersedes the earlier preliminary estimate of ~3,500 units. The full analysis is described in [the publication blog post](/blog/isru-economic-crossover-paper) and in the paper "Economic Inflection Points in Space Manufacturing" (Version AM).

### Headline Results (r = 5%, canonical configuration)

| Metric | Value |
|--------|-------|
| Convergence probability | 85% (95% CI: [84%, 86%]) |
| Conditional median crossover | ~4,300 units |
| Kaplan-Meier median | ~5,350 units |
| Phased-K baseline (deterministic) | 3,749 units |
| Lump-sum baseline (deterministic) | 4,374 units |
| Analytically permanent crossover | 22% of converging runs |
| Functionally permanent (savings window ~196k units) | 78% of converging runs |
| Variance explained by K + LR_E | ~83% |

### K-Conditional Crossover Surface

ISRU capital cost K dominates outcomes. The headline 85% convergence is conditional on K ~ LogNormal(median $65B):

| K median | Crossover probability |
|----------|----------------------|
| $65B (baseline) | 85% |
| $100B | 67% |
| $150B | 46% |

### What Prevents Crossover

Three factors can eliminate the ISRU advantage entirely:
1. **Vitamin costs > ~$50,000/kg** (Earth-sourced components become dominant)
2. **Discount rates > ~20%** (upfront capital penalty too large)
3. **ISRU success probability < ~70%** (program failure risk dominates)

### Revenue Breakeven

For revenue-generating infrastructure, deployment delay offsets cost savings above ~$0.94M/unit/year. The ISRU advantage is strongest for non-revenue infrastructure.

### Recommendation

1. **Begin Earth manufacturing immediately** for first 1,000-2,000 units
2. **Deploy ISRU seed factory** in parallel (phased capital over 5 years)
3. **Transition to hybrid production** around unit 3,700-4,300
4. **Hybrid strategy is value-positive** at program scales >= 20,000 units
5. **K remains the critical unknown** -- investment in reducing K uncertainty has highest decision value

The simulator was taken off the site on 28 December 2026; [its page](/questions/isru-manufacturing-transition-point/simulator) shows the comparison on equal terms.

## Research Directions (Completed)

1. ~~**Parametric Cost Modeling**: Develop a simulation comparing total system cost (manufacturing + launch + operations) across production scales from 100 to 100,000 units, varying launch cost assumptions ($500-$2,000/kg), ISRU capital costs, and production learning curves. Identify crossover points under optimistic, baseline, and pessimistic scenarios.~~ **COMPLETED** — see simulator

2. **Seed Factory Mass Budget Analysis**: Define the minimum equipment manifest for asteroid or lunar ISRU capable of producing PV blankets at the 35-50 g/m² specification. Estimate total seed factory mass and determine how many Earth-manufactured PV units could be deployed for equivalent launch mass. **FUTURE WORK**

3. **Material Availability Assessment**: Map tellurium, cadmium, indium, and silicon availability in candidate ISRU sources (C-type asteroids, lunar regolith, Mercury surface) against Phase 1 production requirements. Quantify extraction yields and processing energy requirements. **FUTURE WORK**

4. ~~**Production Rate Trajectory Modeling**: Simulate ISRU production ramp-up from initial seed factory deployment through steady-state operation, accounting for equipment reliability, maintenance requirements, and autonomous quality control limitations. Compare cumulative PV area deployed versus parallel Earth-manufacturing scenarios.~~ **COMPLETED** — ramp-up modeled

5. ~~**Hybrid Strategy Optimization**: Model a phased transition where Earth manufacturing supplies initial units while ISRU infrastructure is deployed and validated, identifying optimal timing for manufacturing handoff that minimizes total program cost and schedule risk.~~ **OPEN AGAIN** — no unit count is supported (24 December 2026)
