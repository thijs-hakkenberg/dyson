---
slug: "swarm-coordination-scaling-paper"
title: "120 Versions, 3 AI Reviewers: Sizing the Coordination Link for 100,000 Spacecraft"
description: "Our swarm coordination paper derives closed-form design equations for per-cluster TDMA sizing. Two tests -- byte budget and airtime schedulability -- yield a 35 kbps recommended PHY rate. The NS-3 check it first cited did not exist; a real one, run in December 2026, supports 35 kbps but not 30 kbps, if radios lock on within 10 milliseconds."
author: "Thijs Hakkenberg"
date: "2026-03-07"
category: "Research"
tags:
  - "publication"
  - "coordination"
  - "TDMA"
  - "S-band"
  - "peer-review"
  - "phase-1"
relatedPhases:
  - "phase-1"
  - "phase-2"
---

> **Correction, 23 December 2026.** The reviews this post describes were written by AI models. No person outside the project has reviewed the paper, and there is no record of a journal submission. The "NS-3 simulation" is not one: the script computes that curve from a formula plus an assumed spread, and no NS-3 output exists. Read the confirmation "within 3-8%" as withdrawn.
>
> **Update, 24 December 2026.** We have now run the cluster in ns-3 with real frames. See [the ns-3 section](#ns-3-validation).
>
> **Second update, 24 December 2026 (version DS).** 35 kbps holds with one round of retries, but only if a radio locks on within 10 milliseconds. Earlier versions said 19. We assume 5 and have not measured it. The table of alternative slot layouts was wrong up to version DR.

# 120 Versions, 3 AI Reviewers: Sizing the Coordination Link for 100,000 Spacecraft

If you are building a fleet of 100,000 autonomous spacecraft, you need to know how much bandwidth the coordination channel requires before any hardware exists. We set out to derive that number from first principles. After 120 versions of iterative AI peer review, the paper "Design Equations and Parametric Sizing for Hierarchical Coordination in Large Autonomous Space Swarms" lands on a two-test feasibility framework and a 35 kbps S-band coordination link.

## The Problem

Earlier this year we published [preliminary coordination results](/blog/swarm-coordination-architecture-findings) from a discrete event simulator. Those results confirmed that hierarchical coordination scales to 1M+ nodes and identified overhead in the 2-8% range. But the simulator modeled bandwidth as a simple product of message rate, message size, and bit width. It had no concept of TDMA slot structure, no physical-layer overhead accounting, and no way to answer the practical question: what PHY rate does the coordinator link actually need?

The paper addresses this.

## The Two-Test Framework

The paper decomposes feasibility into two independent tests:

**Test A (byte budget):** Does the total protocol overhead fit within the per-node bandwidth allocation? This test operates on information bytes and is independent of the physical layer. The overhead has three components: baseline telemetry (20.5% -- periodic status reports, topology-invariant), architecture-specific overhead (5.6% -- heartbeats, summaries, elections), and command traffic (gated by the campaign duty factor d).

**Test B (TDMA schedulability):** Do all the TDMA time slots fit within the 10-second coordination cycle? Each member node sends a 256-byte ephemeris report in its own time slot. The slot is longer than the raw payload time because of FEC encoding, framing headers, guard intervals, and acquisition preambles. The ratio of payload time to total slot time is the slot efficiency, which we call gamma.

Gamma connects the information layer to the physical layer. At 35 kbps with CCSDS Proximity-1 framing: gamma = 0.732. This means that only 73.2% of each time slot carries actual payload data. The rest is overhead that the information layer never sees but the TDMA scheduler must account for.

Both tests must pass for a configuration to be feasible. Test A is usually non-binding (overhead stays well below 100%); Test B is what drives the PHY rate requirement.

## The 35 kbps Result

The coordinator ingress link is the bottleneck. In a 100-node cluster, 99 members each send 256 bytes per 10-second cycle. The rate ladder traces how the information rate translates to a PHY rate requirement:

| Step | Value | Basis |
|------|-------|-------|
| 1. Information rate requirement | 20.3 kbps | 99 nodes x 256B x 8 / 10s |
| 2. Slot expansion (1/gamma) | 27.2 kbps | 20.3 / 0.745 |
| 3. Lowest rate without retries | 27.7 kbps | everything else in the cycle counted |
| 4. Lowest rate with one round of retries | 32.7 kbps | room for 16 repeats, enough in 99% of cycles |
| 5. Recommended rate | **35 kbps** | 1,874 ms free before retries |

*Corrected on 24 December 2026. The table used to give a minimum of 29.9 kbps, from a formula that returned whatever rate was put in.*

At 35 kbps 1,874 ms are free. Retries take up to 1,280 ms, which leaves 594 ms. At 30 kbps there is room for only seven repeats, and 68% of cycles need more.

At 24 kbps, the ingress phase alone exceeds 10 seconds. The link is physically infeasible.

## Campaign Duty Factor

Not all mission phases generate the same command traffic. A formation-keeping maneuver every 14 days is very different from a continuous debris removal campaign. The paper parameterizes this with the campaign duty factor d, which represents the fraction of operational time spent in active commanding:

| Mission Phase | d | p_cmd | eta_cmd | Rationale |
|---|---|---|---|---|
| Quiescent / cruise | 0.0 | --- | 0% | No commanding |
| Station-keeping | 0.05 | 0.009 | 0.4% | Delta-v every ~14 days |
| Collision avoidance | 10^-5 | 1.0 | ~0% | ~10 events/yr per cluster |
| Reconfiguration campaign | 0.10 | 1.0 | 4.1% | Multi-day batch |
| Active debris removal | 0.50 | 0.5 | 10.3% | Continuous ops |
| Stress bound | 1.00 | 1.0 | 41% | <1% of operational time |

The recommended default is d = 0.10 (reconfiguration campaign). Even at the theoretical stress bound of d = 1.0, total utilization reaches 67% -- high but not infeasible. The stress bound requires continuous commanding every cycle for all nodes, which represents less than 1% of operational time based on known mission profiles: station-keeping maneuvers occur every ~14 days (d = 0.05), and conjunction avoidance averages ~10 events per year per 100-node cluster (d approximately 10^-5).

## NS-3 Validation

*Rewritten on 24 December 2026. The first version of this section reported results that no simulator had produced.*

We ran one cluster of 100 spacecraft in ns-3, a standard network simulator. Members send real frames over simulated links, with travel time, clock errors, random antenna acquisition and random losses.

| Question | Result |
|---|---|
| Does 24 kbps work? | No. Every cycle misses its 10-second deadline |
| Does 35 kbps work with one round of retries? | Yes. No miss in 5,000 cycles |
| Does 30 kbps work with one round of retries? | No. 68% of cycles miss. The earlier paper table said 12% |
| What is the lowest rate with under 1% misses? | 33 kbps, with one round of retries |
| Do two rounds of retries fit at 35 kbps? | No. 8.9% of cycles miss |
| Is slot efficiency as the formula says? | Within 0.1-1.4%. The earlier "3-8% lower" is withdrawn |
| How slowly may a radio lock on at 35 kbps? | 10 ms. At 19 ms, 90% of cycles miss |

This checks our arithmetic. It does not check our inputs: acquisition time, guard time and link losses are still assumptions until someone measures them on hardware.

## What Changed From the Preliminary Results

The [earlier blog post](/blog/swarm-coordination-architecture-findings) reported "2-8% overhead" and confirmed that hierarchical coordination scales. The paper refines these findings:

| Feature | Preliminary | Paper (Version DS) |
|---------|-------------|-------------------|
| Overhead model | Simple bandwidth = messages/s x bytes x 8 / 1000 | Three-component decomposition (baseline + architecture + command) |
| TDMA analysis | None | Slot-level with gamma, superframe timing, ARQ |
| Command traffic | Fixed | Campaign duty factor d parameterizes mission phases |
| Coordinator bottleneck | Not identified | 20.3 kbps info-rate; 35 kbps recommended PHY |
| Validation | DES self-consistency | None beyond that; ns-3 runs were added in version DR |
| Overhead number | "2-8%" | 5.6% architecture-specific; 20.5% baseline telemetry |
| Channel model | None | Gilbert-Elliott with ARQ; inter-cycle recovery |

The "2-8%" figure from the preliminary work aligns with the paper's 5.6% architecture-specific overhead. The 20.5% baseline telemetry was always present but not separated out.

## The Peer Review Process

This paper went through 120 versions of iterative review by three AI models (Claude Opus, Gemini Pro, GPT-5.2). The process added CCSDS framing analysis, the campaign duty factor, NS-3 validation, Gilbert-Elliott channel modeling, the two-test framework formalization, a gamma lookup table for practitioners, fleet-level spatial reuse analysis, and four alternative TDMA slot structures. Each addition was prompted by specific reviewer concerns.

## What This Means for the Roadmap

### Per-Cluster Sizing Holds for the Radio We Assume

The coordinator link needs 35 kbps at S-band with the radio we assume; 40 kbps is safer until the time a radio needs to lock on has been measured. This is a low rate -- well within the capability of small patch antennas. Per-node allocation of 1 kbps provides enough headroom for all known mission phases.

### Fleet-Level Spatial Reuse is the Next Gap

All results in the paper are per-cluster (50-500 nodes per coordinator). Scaling to 100,000 nodes requires 1,000 clusters operating simultaneously. The paper shows that with spatial reuse factor R >= 3, fleet-level coordination is feasible at the 10-second cycle period. (Corrected on 24 December 2026: only if at most 1.2% of clusters use the channel at once; at 10% the cycle grows to 90 seconds.) But R >= 3 requires either directional antennas or frequency planning, and this has not been validated. Fleet-level spatial reuse is the next validation priority.

### Architecture-Specific Overhead is Small

At 5.6%, the hierarchical coordination architecture adds modest overhead. Command traffic dominates (>60% of total) and is topology-invariant -- you pay the same command cost regardless of whether you use centralized, hierarchical, or mesh coordination. The architecture choice matters for scalability and fault tolerance, not for bandwidth.

## Code Availability

The simulation code (Python, MIT license) is open source:
- `packet_level_tdma.py` -- TDMA slot-level model with gamma decomposition
- `tdma_sizing.py` and `run_paper02_checks.py` -- repaired sizing equations and all checks
- `run_ns3_tdma_study.py` and `analyse_ns3_tdma_study.py` -- ns-3 runs and comparison

The ns-3 scenario is in `publications/ns3-validation/packet-level/` of the [dyson-research repository](https://github.com/thijs-hakkenberg/dyson-research). All results use deterministic seeds for reproducibility.

---

**Research Questions:**
- [RQ-1-24: Swarm coordination architecture at scale](/questions/swarm-coordination-architecture-scale)
- [RQ-1-39: Cluster coordinator duty cycle](/questions/cluster-coordinator-duty-cycle)
- [RQ-2-17: Fleet coordination scale constraints](/questions/fleet-coordination-scale-constraints)

**Interactive Tool:** [Swarm Coordination Simulator](/questions/swarm-coordination-architecture-scale/simulator) (updated with TDMA feasibility analysis)
