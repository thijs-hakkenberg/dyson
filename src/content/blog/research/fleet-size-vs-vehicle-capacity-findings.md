---
slug: "fleet-size-vs-vehicle-capacity-findings"
title: "Optimal Fleet Configuration: Why 15×150t Beats Both Extremes"
description: "Discrete event simulation reveals the sweet spot for transport vehicle fleet sizing—not too few large vehicles, not too many small ones."
author: "Research Team"
date: "2026-02-02"
category: "Research"
tags:
  - "simulation"
  - "research-question"
  - "phase-0"
  - "logistics"
  - "discrete-event-simulation"
  - "monte-carlo"
relatedPhases:
  - "phase-0"
---

# Optimal Fleet Configuration: Why 15×150t Beats Both Extremes

> **Withdrawn, 29 December 2026.** The simulator behind this post let a tug leave at any time. Real tugs wait for the planets to line up, so a round trip takes 4–7 years and larger loads pay. A steady supply needs about 31 tugs, or 25 with a well-chosen asteroid. [Newer results](/questions/fleet-size-vs-vehicle-capacity/simulator).

We built a discrete event simulator to answer a fundamental fleet sizing question for Phase 0: **Should we deploy fewer large vehicles or more small ones?** The answer lies in the middle, and it could save Project Dyson significant operational costs.

## The Question

The consensus specification for Transport Vehicles calls for a $2B fleet budget with flexibility on configuration. The divergent views range from Gemini's preference for 150,000 kg payloads (faster transit) to Claude's 200,000 kg baseline to GPT's variable configuration. We built a Monte Carlo simulator to find the optimal trade-off.

## The Key Finding

**15 vehicles with 150,000 kg payload capacity achieves the lowest cost per kg delivered at ~$0.2k/kg.**

This mid-range configuration outperforms both extremes:

| Configuration | Throughput | Cost/kg | Failure Impact |
|---------------|-----------|---------|----------------|
| 5×300t | Lower | Higher | 20% per vehicle |
| 8×250t | Moderate | Moderate | 12.5% per vehicle |
| 10×200t | Moderate | Moderate | 10% per vehicle |
| **15×150t** | **High** | **$0.2k/kg** | **6.7% per vehicle** |
| 20×100t | Moderate | Higher | 5% per vehicle |
| 25×80t | Lower | Higher | 4% per vehicle |

## Why the Middle Wins

> **Note, 26 December 2026.** Later work finds that launch windows set the pace, not thrust. A round trip takes 4–7 years, and in two of three asteroids tested a 150 t load came home no more often than a 225 t load. The advantage of the 150 t class described here should not be relied on. *`publications/data/tug-windows/` in the dyson-research repository.*

### Transit Time Efficiency

The simulation models transit time as scaling with payload mass. A 150t vehicle achieves better thrust-to-mass ratios than a 250t vehicle, completing more round trips per year. This compounding effect over the 15-year mission duration creates substantial throughput differences.

### Redundancy Without Overhead

With 15 vehicles, losing one unit costs only 6.7% of fleet capacity. The 8×250t configuration loses 12.5%—nearly double the impact. Yet going to 25×80t adds operational complexity without proportionate throughput gains.

### Queue Smoothing

More frequent, smaller deliveries reduce queue depth variability at the Manufacturing Hub. The 15×150t configuration hits the sweet spot where delivery frequency is high enough to smooth material flow without creating scheduling chaos.

## The Physics Behind It

The fundamental constraint is propulsion system scaling. Hall-effect thrusters scale non-linearly—doubling payload doesn't require doubling propulsion mass. This creates economies of scale that favor larger vehicles. However, three factors push back:

1. **Solar array constraints** (300-500 m² limit) restrict power available for propulsion
2. **Larger payloads require longer loading/unloading cycles**, reducing effective throughput
3. **Failure risk compounds**—each large vehicle lost hurts more

The 150t payload class threads this needle optimally.

## Sensitivity Analysis

We tested the configuration across various failure rates and mission durations:

**Failure Rate Impact (15-year mission):**
- 0% failure: 15×150t optimal
- 3% failure: 15×150t optimal
- 10% failure: 15×150t still optimal (higher redundancy value)

**Mission Duration Impact (3% failure):**
- 5 years: 15×150t optimal
- 15 years: 15×150t optimal
- 25 years: 15×150t optimal, with larger margin over alternatives

The configuration is robust across parameter ranges.

## Implications for Project Dyson

### 1. Adopt 15×150t as Baseline Configuration

This provides optimal throughput-to-cost ratio while maintaining acceptable redundancy.

### 2. Standardize Cargo Containers for 150t Vehicle Bays

Early container standardization enables logistics optimization across the entire supply chain.

### 3. Maintain Design Margin for Human Rating

The 150t vehicle size can accommodate structural upgrades for future crew transport capability without redesigning the entire fleet.

### 4. Optimize Hall-Effect Thruster Clusters for 150t Payload Class

Propulsion system development should target this payload range, not the original 200-250t estimates.

## Cost Implications

At $200/kg delivered, the optimized fleet can transport substantial material mass over its 15-year lifetime:

- **Per vehicle:** ~10+ mission cycles
- **Fleet throughput:** Sufficient for multi-gigawatt solar collector production
- **Total investment:** $2B fleet + operations

The $200/kg figure compares favorably to Earth launch costs while providing the mass throughput needed for Phase 1 manufacturing.

## Try It Yourself

The interactive simulator was taken off the site on 29 December 2026, because its results were wrong. [Its page](/questions/fleet-size-vs-vehicle-capacity/simulator) shows what we know now.

## Methodology

The simulation uses:
- **Discrete event simulation** with priority queue (binary heap)
- **Full logistics cycle**: loading (2-5 hours) → transit → unloading (2-5 hours) → return
- **Transit time scaling** with payload mass via thrust-to-mass ratio
- **Exponential failure distribution** based on annual failure rate
- **50+ Monte Carlo runs** per configuration for statistical validity

Results should be interpreted as relative comparisons between configurations.

## What's Next

This post was written as the answer to RQ-0-19. The question is open again since 29 December 2026.

Remaining research priorities include:
- Detailed propulsion system sizing for 150t payload class
- Cargo container standardization study
- Human-rating upgrade path analysis

---

**Research Question:** [RQ-0-19: Fleet size vs vehicle capacity tradeoff](/questions/fleet-size-vs-vehicle-capacity)

**Newer results:** [the page where the simulator stood](/questions/fleet-size-vs-vehicle-capacity/simulator)
