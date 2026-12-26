---
questionId: "rq-2-37"
slug: "earth-power-route"
title: "Which route should bring space power to Earth first: swarm, geostationary arrays or ground solar?"
questionType: "programme-trade"
status: "investigating"
priority: "critical"
sourcePhase: "phase-2"
sourceBOMItemId: "bom-2-1"
sourceBOMItemSlug: "collector-satellites"
sourceBOMItemName: "Solar Collector Satellites"
relatedBOMItems:
  - "bom-2-1"
  - "bom-2-4"
  - "bom-2-5"
relatedResearchQuestions:
  - "rq-2-20"
  - "rq-2-23"
  - "rq-2-33"
  - "rq-2-36"
  - "rq-1-11"
tags:
  - "power-beaming"
  - "geostationary"
  - "economics"
  - "bet"
createdDate: "2026-12-23"
---

## Background

The purpose of the project is, initially, power for Earth (D-09). The plan does that with collectors at 0.7 AU, a laser to a relay in geostationary orbit, and microwaves down. An outside audit in December 2026 pointed out that this was never compared with two obvious rivals: solar arrays placed directly in geostationary orbit, and solar plants on the ground with storage.

Sunlight at 0.7 AU is twice as strong as at Earth. The price is one extra step: electricity to laser light, across space, and back to electricity.

## Prices for every route (2026-12-24, later the same day)

**Arrays in geostationary orbit no longer beat ordinary solar and wind plants on the ground, unless they are made in space at a price nobody has shown.** The swarm stays the dearest route. 20,000 draws, the same for all routes, 5% interest; P10 / **P50** / P90.

| Route | $ per W delivered | $ per MWh |
|---|---|---|
| Arrays, made on Earth, mature prices | 14 / **22** / 35 | 170 / **270** / 428 |
| Arrays, at this project's prices in space | 4.2 / **6.2** / 9.3 | 50 / **75** / 114 |
| Swarm, made on Earth, mature prices | 49 / **80** / 133 | 580 / **969** / 1,630 |
| Swarm, at this project's prices in space | 11 / **18** / 31 | 125 / **213** / 376 |
| Ground in 2035, best desert | 3.8 / **4.3** / 4.8 | 45 / **50** / 56 |
| Ground in 2035, sunny countries | 4.5 / **5.6** / 6.9 | 53 / **66** / 81 |
| Ground in 2035, northern Europe with its winter | 8.1 / **11** / 15 | 94 / **128** / 178 |

- **How often the arrays win.** Made on Earth: never against the desert or sunny countries, 4% against northern Europe. At the project's prices: 11%, 36% and 91%.
- **The price that decides.** Everything in orbit, assembly included, may cost about $178 per kg to tie with the best desert, $286 with sunny countries and $728 with northern Europe. Made on Earth it costs about $1,740 (1,200–2,430). This project assumed about $340, and no source supports that.
- **Launch is not what decides.** At mature hardware prices even free launch does not let the arrays beat sunny ground sites.
- **Mass counts as much as price.** Our arrays weigh 11.6 kg per kW. Published paper designs weigh 1.5–9. At 3 kg per kW, Earth-made arrays would beat about half of the ordinary ground sites. No hardware comes near that yet.
- **Ground stations look cheaper than we assumed:** $1.7 per W in the sources (0.4–4.1), not 3.2.
- Costs of the ground are for 2035, because no array can deliver before then. Radiation, debris, development and land are left out.

Sources: `publications/data/earth-power-prices/` in the dyson-research repository. The sections below are the earlier passes.

## Update with sourced inputs (2026-12-24)

Most assumed link and mass figures are now published ones. **The order of the routes did not change, and the swarm fell further behind.** Medians, P10–P90 in brackets:

| Route | To the grid, W per m² of film | Cost, $ per W delivered round the clock |
|---|---|---|
| Swarm at 0.7 AU, laser, relay | 30 (20–46) | 15 (10–25) |
| Geostationary, following the Sun | 146 (114–181) | 7.3 (5.5–10) |
| Ground solar with storage, best desert | – | 6.1 (5.2–6.8) |
| Ground solar with storage, elsewhere | – | 11 (7.4–16) |

- The swarm is cheaper than the arrays in none of 20,000 draws. It costs 2.0 times as much per watt (1.6–2.8).
- The arrays beat the best desert in 22% of draws and other sites in 83%. In sunny countries such as Brazil, India or Australia the ground is about level or cheaper.
- To match the arrays per m² the laser step must keep 57% after heat. It keeps 12%. Even a perfect laser would only tie on cost, and only with a very light emitter and receiver.
- These figures need an emitter sheet better than the one specified (rq-2-36). With that one the swarm delivers about 3 W per m².
- Still assumed: prices in space and the mass of the emitter sheet. They now decide the cost ratio.

Sources and the comparison of old and new values: `publications/data/earth-power-options/` in the dyson-research repository. The figures below are the first pass.

## First results (2026-12-23)

`publications/scripts/earth_power_options.py` in the dyson-research repository; 20,000 draws. All space routes get the same film, transmitter, ground stations and prices. Many inputs are assumed and marked in the script. Figures are P10 / **P50** / P90.

**Short answer: for power to Earth the swarm loses to arrays in geostationary orbit in every draw.** Nor are those arrays shown to beat a good desert solar plant.

| Route | To the grid, W per m² of film | Mass in space, kg per kW | Cost, $ per W delivered round the clock |
|---|---|---|---|
| Swarm at 0.7 AU, laser, relay | 45 / **61** / 82 | 16 / **21** / 27 | 7.4 / **10.5** / 16 |
| Geostationary, facing Earth | 86 / **106** / 127 | 6.8 / **8.8** / 11 | 5.0 / **6.5** / 8.6 |
| Geostationary, following the Sun | 153 / **188** / 224 | 6.4 / **8.2** / 11 | 4.8 / **6.3** / 8.4 |
| Ground solar with storage, best desert | – | – | 5.2 / **6.1** / 6.8 |
| Ground solar with storage, elsewhere | – | – | 9.2 / **12** / 16 |

- **The laser step is too weak.** It keeps 15 / **19** / 24% of the electricity. To match arrays that follow the Sun it must keep 49% before heat and 56 / **59** / 63% with heat; against fixed arrays 27% and 33%. With every stage at the top of its assumed range it keeps 35%.
- **Heat hurts the swarm more.** The film runs at about 361 K at 0.7 AU and 294 K in geostationary orbit. That costs the swarm 12–23% of its output.
- **100,000 collectors deliver 0.24 / 0.32 / 0.41 TW**, not 0.4–0.6 TW, once heat and two missing stages (power conversion, transmitter losses) are counted. The whole link is 6 / **8** / 10%. 1 TW needs about 245,000–410,000 collectors.
- **The space prices are optimistic.** They are this project's own and assume most of the mass is made in space. At three times those prices, geostationary arrays almost never beat the best desert and beat other sites about half the time. NASA's 2024 study, with launches from Earth, found $610–1,590 per MWh; our prices give about $70.

## What would change the answer

| Change | Effect |
|---|---|
| Closer to the Sun, with today's cells | none: below about 0.5 AU the film gets too hot |
| 0.3 AU with cells that barely mind heat | 1.9 times more power per m² than geostationary arrays, still about 1.35 times the cost, because relays and emitters now set the price |
| Lasers and relay cells at 80%, optics at 85% | level on film area, still dearer |
| Film in geostationary orbit costing 5–15 times more than in the swarm | the swarm wins on cost |
| More power than geostationary orbit can hold | none found: both routes put the same transmitters in the same ring, which could hold tens of TW |

The swarm's sunlight is an advantage where the power is used in space: 1.6–1.8 times more per m² than at 1 AU, with no link at all. An outside check of the radiator mass this needs is open.

> **Update, 2026-12-25.** For computing on board, the extra sunlight saves about 0.6% of the cost, less than the trip there takes away. **26 December:** computing near the Earth also costs more than on the ground (rq-1-11).

## Options

1. **Swarm first**, as in the plan: 0.7 AU, laser, relay, ground.
2. **Geostationary arrays first**, with the same film, factories, transmitters and ground stations and no laser. The swarm follows for power used in space (no user known before Phase 3, rq-1-11), and for Earth if the laser step improves.
3. **Ground solar with storage** for the first terawatt; space only for places it serves badly.
4. **Both space routes at once**, sharing one transmitter design.

## Trade axes

Cost per delivered watt; what is reused later; how much unproven technology comes first; how much each option needs factories in space; who can use the result early.

## Proposed bet

**Since 24 December 2026: option 3.** Solar and wind with storage on the ground bring the first terawatt. Arrays in geostationary orbit become a research line with a pass mark. The swarm's case does not rest on power for Earth. **Update, 25 December:** nor on power for others in space, as far as we can find: before Phase 3 no user is served best by a beam from the swarm (rq-1-11). **26 December:** nor on computing near the Earth.

The pass mark for arrays: below $3.4 per delivered watt in orbit to beat sunny countries, below $8.5 for northern Europe. Northern winter supply is the likeliest first market.

**The bet before that, 23 December:** option 2, with option 3 as the yardstick. The first space power station is an array in geostationary orbit that follows the Sun. It needs no laser across 1.7 AU, which is the least proven part of the plan, and it uses the same transmitters and ground stations. The swarm stays the long-term goal, and its laser link stays a research line with a pass mark: a laser step above 57% after heat and an emitter below about 1 kg/m², or film in geostationary orbit about nine times dearer than in the swarm. (First values: 59%, five times.)

## Revisit when

- a complete array design weighs under 5 kg per delivered kW, with its tile tested in space, at an all-in price below about $650 per kg;
- something made in space is sold below $300 per kg;
- ground costs stop falling near their 2025 level;
- a laser step above 33% after heat is shown in one chain, or solar cells keep their efficiency at 500 K;
- a sourced price in space or emitter mass moves a ratio by more than 1.5 times (the link and mass inputs were sourced on 2026-12-24: 1.54 times for all together per m² of film, against the swarm);
- a power engineer from outside has checked the comparison.

## How this gets answered

- **Simulation and literature**: prices are done, except that nothing made in space has a price. Left: station-keeping and radiation in geostationary orbit, both left out here.
- **People**: an outside review by a power engineer. No model can stand in for that.
