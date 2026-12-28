---
questionId: "rq-2-23"
slug: "gw-scale-power-transmission-efficiency"
title: "GW-Scale Space-to-Earth Power Transmission Efficiency"
questionType: "analysis"
priority: "critical"
status: "investigating"
sourcePhase: "phase-2"
sourceBOMItemId: "bom-2-4"
sourceBOMItemSlug: "power-relay-stations"
sourceBOMItemName: "Power Relay Stations"
relatedBOMItems:
  - "bom-2-4"
  - "bom-2-1"
tags:
  - "power-transmission"
  - "microwave"
  - "efficiency"
  - "economics"
  - "magnetron"
  - "rectenna"
category: "power-transmission"
createdDate: "2026-02-09"
arxivSources:
  - "1803.07123"
  - "2601.12386"
  - "2309.14274"
externalReferences:
  - "MDPIEnergies-2025-high-efficiency-magnetron-wpt"
  - "JAXA-2025-retrodirective-beam-steering"
  - "SciDirect-2026-microwave-wpt-efficiency"
  - "SciDirect-2024-thin-film-ssps-wpt-analysis"
---

> **Update, 2026-12-23.** The 8–13% link leaves out two stages, power conversion in space (about 90%) and transmitter losses (about 90%), and the heat in the cells. With them the link is about 8% (6–10%) and 100,000 collectors deliver about 0.3 TW (0.2–0.4). See rq-2-37.

> **Update, 2026-12-24.** With published values for most stages the whole link keeps 3.9% (2.6–5.6), 3.2% after heat in the film. 100,000 collectors deliver 0.16 TW (0.11–0.23) and 1 TW needs 435,000–940,000. The largest losses are electricity to laser light (30–65%) and light back to electricity (40–69%). New in the chain are gaps between the relay cells and weak light on them: the light at the relay, about 0.2 W/cm², is 15 to 160 times weaker than in the laboratory tests. No measurement at that level was found. It would be a cheap test.

## Background

The fundamental value proposition of a Dyson swarm depends on efficiently transmitting collected solar power to Earth or other destinations. Microwave power transmission (MPT) represents the leading technology for space-to-Earth power delivery at scale, but achievable end-to-end efficiency at gigawatt power levels remains uncertain.

Current estimates for space-to-Earth microwave power transmission efficiency range from 52% to 70%, a substantial uncertainty range that significantly affects return-on-investment calculations for the entire project. The efficiency chain includes DC-to-RF conversion, antenna gain and pointing losses, atmospheric absorption, rectenna conversion efficiency, and distribution losses.

Three papers treat parts of the chain at small scale: sending power and data together by radio (arXiv:1803.07123), a rectifier at 5.8 GHz with 68.1% efficiency (arXiv:2601.12386), and a beam that follows its receiver (arXiv:2309.14274). None treats gigawatts. *(Corrected 28 December 2026.)*

## Why This Matters

This question carries **critical priority** because end-to-end transmission efficiency directly determines the economic viability and timeline for return on the project's multi-trillion-dollar investment.

**ROI Calculation Foundation**: Every percentage point of transmission efficiency lost is a percentage point of collected power that never reaches consumers. At petawatt collection scales, efficiency differences translate to terawatt-scale impacts on delivered power.

**Collector Quantity Requirements**: Lower transmission efficiency requires more collectors to deliver the same power, increasing Phase 2 deployment scale, timeline, and cost proportionally.

**Technology Selection**: Different transmission technologies (microwave vs. laser, various frequency bands) have different efficiency characteristics. Technology selection requires accurate efficiency projections.

**Receiver Infrastructure Planning**: Ground-based rectenna farms represent massive infrastructure investments. Efficiency projections determine required receiver area and associated land use, grid integration, and capital costs.

**Thermal Management**: Inefficiency manifests as waste heat at both transmission and reception. GW-scale transmission at 50% efficiency means GW-scale waste heat that must be managed.

**Regulatory and Safety**: Higher power levels at lower efficiency may require larger safety exclusion zones around rectennas or pose greater concerns about beam interactions with aircraft and spacecraft.

## Key Considerations

**DC-to-RF Conversion**: Converting DC power from solar cells to RF power for transmission involves semiconductor devices with efficiency limits. State-of-the-art solid-state amplifiers achieve 60-80% efficiency depending on frequency and power level.

**Antenna Efficiency**: Transmitting antenna efficiency depends on aperture size, surface accuracy, pointing precision, and thermal management. Space-based antennas face additional constraints from deployment, structural dynamics, and thermal distortion.

**Free-Space Path Loss**: Unlike efficiency losses, free-space path loss can be compensated by antenna gain. However, achieving sufficient gain at GEO distances (36,000 km) requires very large apertures with tight pointing requirements.

**Atmospheric Absorption**: Microwave transmission through Earth's atmosphere incurs absorption losses that vary with frequency, weather, and elevation angle. Frequency selection balances absorption against antenna size requirements.

**Rectenna Conversion**: Ground-based rectennas convert microwave power back to DC. Rectenna efficiency depends on power density, frequency, and technology maturity. Large-area rectennas may have efficiency gradients across their aperture.

**Beam Pointing and Tracking**: Maintaining precise beam alignment between transmitter and receiver introduces pointing losses. At GW power levels, even small pointing errors can cause significant efficiency loss or safety concerns.

**Scale Effects**: Efficiency at GW scale may differ from demonstrated efficiencies at kW or MW scale due to thermal effects, component interactions, and atmospheric nonlinearities at high power density.

## Research Directions

1. **Component Efficiency Budget**: Develop detailed efficiency budgets for each element of the transmission chain under GW-scale operating conditions, identifying the largest loss contributors.

2. **Technology Comparison**: Compare microwave transmission at various frequencies (2.45 GHz, 5.8 GHz, 35 GHz) with laser transmission alternatives to identify the highest-efficiency pathway.

3. **Demonstration Mission Planning**: Define demonstration missions that can validate efficiency projections at increasing power scales (kW, MW, GW) and identify scaling effects.

4. **Atmospheric Characterization**: Model and measure atmospheric effects on high-power microwave transmission including absorption, scattering, and thermal blooming under various conditions.

5. **Rectenna Technology Development**: Advance rectenna technology to improve conversion efficiency and understand efficiency behavior at high power densities expected from GW-class beams.

6. **Integrated System Modeling**: Develop end-to-end system models that capture interactions between transmission chain elements and predict efficiency under realistic operational scenarios.


## Results so far

### 2026-12-23: stage-by-stage estimate

Updated the same day: the assumed optics stage (75–95%) is replaced by the emitter model of rq-2-36 (59 / 66 / 73%, P10/50/90, for a separate 120 m emitter sheet and a 6.5 km relay receiver). The last column gives the first estimate.

`publications/scripts/power_link_model.py`; data in `publications/data/phase12-gaps/results.json`. Boundary: DC at the collector to AC on the grid.

| Route | P10 | P50 | P90 | From 100,000 collectors (4.9 TW) | First estimate (P50) |
|---|---|---|---|---|---|
| Laser to a relay, microwave to the ground | 8.2% | 10.1% | 12.3% | 0.49 TW | 13.1% |
| Laser to a mirror relay, light to ground cells | 6.3% | 8.3% | 10.7% | 0.40 TW | 10.8% |
| Laser via a collecting station in the swarm | 2.0% | 2.6% | 3.3% | 0.13 TW | 3.3% |

- The dispute between 2.7–10.6% (rq-1-11) and 15–30% (rq-2-20) is mostly about how many times power is converted. One laser hop and one microwave hop gives 8–13%. The low figures match a chain with an extra conversion.
- 1 TW needs about 160,000–250,000 collectors (median 200,000), not 100,000.
- The largest losses are turning electricity into light (40–65%), light back into electricity (50–69%), and the collector's optics (59–73%).

**How far to trust it.** The light-to-electricity range is sourced: 55% for a [1,070 nm converter](https://library.kab.ac.ug/Record/doaj-art-ad51d24be4fa4970993514cf76afaa83/Description) and a [68.9% record](https://www.ise.fraunhofer.de/content/dam/ise/en/documents/press-releases/2021/1221_ISE_e_PR_68point9-Record-Cell.pdf). Most other stages are judgement, listed in `SOURCE` in the script. EPRI's [2024 report](https://restservice.epri.com/publicdownload/000000003002030628/0/Product) uses 90% and 80% for the microwave stages, which it describes as near theoretical limits.

**Next:** sourced ranges for every stage; feed the result back into rq-2-20's thresholds.
