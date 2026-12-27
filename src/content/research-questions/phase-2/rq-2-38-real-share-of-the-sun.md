---
questionId: "rq-2-38"
slug: "real-share-of-the-sun"
title: "What would it take to catch 1% of the Sun's light?"
questionType: "simulation"
status: "investigating"
priority: "high"
sourcePhase: "phase-2"
sourceBOMItemId: "bom-2-1"
sourceBOMItemSlug: "collector-satellites"
sourceBOMItemName: "Solar Collector Satellites"
relatedBOMItems:
  - "bom-2-1"
  - "bom-2-3"
relatedResearchQuestions:
  - "rq-1-49"
  - "rq-2-30"
  - "rq-2-34"
  - "rq-3a-2"
tags:
  - "growth"
  - "self-replication"
  - "Mercury"
  - "bet"
createdDate: "2026-12-26"
---

## Background

The 100,000 collectors of Phase 2 catch about 3 parts in 100 trillion of the Sun's light. The later phases need far more power than that: the stellar engine alone lacks 2.25 PW. No phase says how the swarm grows from here.

## First result (2026-12-26)

**With the collector as planned, 1% is out of reach from any single source within 2,000 years.** Energy is not what stops it, and neither is the speed of copying. Screening model, years counted from the end of Phase 2, ranges are P10–P90.

| Share of the Sun | Collector as planned | Without its laser sheet |
|---|---|---|
| Enough for the stellar engine's missing 2.25 PW (55 million collectors) | 29 years (18–51) | – |
| One millionth | 61 years (37–106) | 60 (36–104) |
| 0.001% | 72 years (46–122) | 69 (44–117) |
| **0.01%** | 135 years from the Moon, never in 20% of draws | **101 years from Mercury (63–280), never in 9%** |
| 0.1% | 358 years from the asteroid belt, never in 46% | 231, never in 32% |
| 1% | never | never |

"Never" means not within 2,000 years. Each row uses the quickest source.

**What stops it:**

1. **Heat.** Lifting a kilogram of product off Mercury leaves about 16 MJ behind. The planet can only radiate so much, so it can give about 5×10¹⁷ kg a year, too little to keep up with wear.
2. **Rock.** The asteroid belt has little trouble with heat, but weighs only 2.4×10²¹ kg.
3. **Elements.** The cells as designed need hundreds of times more indium than Mercury holds. The polymer film needs three times the carbon of the belt.
4. **Slow collectors.** A factory needs 7 to 12 years to make its own weight in collectors.

**What would make 1% possible.** Three improvements at once: launchers that lose 2% and receivers that lose 5%, radiators over the whole planet at 1,000 K, and collectors that last 50 years and are 99% recycled. Without the laser sheet, 1% then takes 94 years from Mercury (62–152) and 108 from the Moon. None of the three does it alone in a century.

**What else we found:**

- **The source stays open.** Up to 0.01% the Moon does as well as Mercury. At 0.1% the belt does better. The belt's result rests on two assumptions about digging and heat.
- **A swarm of 1% cannot lie in one flat ring.** It has to spread out of the plane. *Corrected the same day:* the paths can do that without ever crossing, as a rope (rq-2-30). Dead units stay the hard part: one that tumbles must be gone within about three days.
- **Earth would lose sunlight,** at least 0.6%, unless collectors turn edge-on while they pass in front of the Sun.
- **Nobody needs this power** before something like a brain around the Sun exists. Earth could not take more than about 3 parts in a trillion without warming.

*`publications/data/one-percent/` in the dyson-research repository.*

## How fast can factories double? (2026-12-26)

The years above assume that factories double about every two years. **An outside review found no measurement that supports this**, and none that rules it out.

- **Fast growth lived on supplies from outside.** US aircraft floor space doubled every 1.1 years in wartime and solar module output every 2.2, with money, power, parts and people from a much larger economy.
- **Whole stocks of machines grew slower:** 7 years per doubling for US machine tools from 1940 to 1945, 17 for all machinery in the world. Most of those machines make other things, so a factory that only copies itself could be faster.
- **Energy is not the brake** for solar power: panels that repay their energy in a year allow a doubling in about a year.

| If factories double every | 0.001% of the Sun | 0.01% of the Sun |
|---|---|---|
| 2.2 years | 69 years | 93 years |
| 5 years | 146 | 172 |
| 7.3 years | 210 | 239 |
| 16.6 years | 416 | 476 |

Middle values, from Mercury, without the laser sheet. **So 0.01% takes one to five centuries.** The conclusion on 1% does not change: heat, rock and elements stop it.

*Review by one AI reviewer, main figures checked by us: `research/rq-2-38-doubling-time/` in the dyson-research repository.*

### A yardstick from Earth (added 26 December)

How fast could industry grow if it made nothing but its own machines? A growth rate has no unit, so national statistics can answer this without weighing anything. For the United States, with the tables of 2017:

| What is counted | Doubling |
|---|---|
| Machine makers only, who buy all their parts | 0.9 years (0.7–1.0) |
| The whole chain of suppliers, with people for free | 1.4 (1.2–1.6) |
| **The whole chain, with robots in place of people** | **2.0 (1.7–2.5)** |
| The same with buildings | 2.6 (2.3–3.2) |

- **So about two years is possible for industry on Earth.** It is a calculation, not something anyone has done.
- **Robots decide it, and their number is assumed:** half a dollar to three dollars of robot for each dollar of yearly wages. At five dollars a doubling takes over four years.
- **For space this is a best case.** If everything there takes 2.8 times as many machines, a doubling takes five years. Our own factory model is a little faster than the Earth figure, so it is optimistic.

**Checked against more evidence, the same day:**

- **The calculation is not new.** [An essay of May 2026](https://www.lesswrong.com/posts/rpqGWRoRWvqJ4Hqgn/ai-industrial-takeoff-part-1-maximum-growth-rates-with) did it in more detail and finds a doubling in about a year, with much cheaper robots than ours.
- **Real robot systems** cost about 0.85 dollars per dollar of yearly pay they replace (0.57–1.28), for the jobs robots do now. That makes the yardstick **1.8 years (1.6–2.2)**.
- **History shows the tables are no hard limit.** From 1973 to 2023 fast-growing US industries needed about half as many extra machines as the tables say, partly because idle machines went back to work. In the war, once machines were busy, the two grew nearly in step.
- **But nobody has grown at this speed.** With the state paying, US industry took five to six years to double its machines from 1939 to 1944.
- **One steel mill has been weighed.** The caster and rolling mill of Geneva Steel in Utah, 36,000 tons for about 2.2 million tons of steel a year, were sold to China in 2005. Brought to the size of our factory that fits what our list assumes.
- **One real plant has been counted.** At a Mazak plant in Japan in 1986, 60 machine tools and 30 robots made 250 machine tools a month: about 50 a year from each. Castings and electronics came from outside.

*`publications/data/own-growth/`, `growth-history/`, `robots-per-job/`, `factory-machine-list/`, `refinery-weight/`, `factory-site/` and `plant-counts/` in the dyson-research repository. One author, no outside reader.*


## Proposed bet

If the swarm grows beyond Phase 2, its next goal is **0.01% of the Sun**: about 370 trillion collectors, one to five centuries on. 1% stays an outlook with the conditions above. Collectors for growth carry no laser sheet and use common elements only.

## Revisit when

- The first copies of a factory show how fast they really double.
- A launcher is tested above 95% efficiency, or the heat of digging and loading is measured.
- Somebody names a use for the power.

## Next

A factory on a stony asteroid with much metal would copy about 1.6 times as fast as one at a lunar pole; on the lunar mare, or on a stony asteroid with little metal, about as fast as at the pole (rq-2-34). Most reachable asteroids have no known type yet. A model that adds machines one by one shows that the months between finished parts and a running machine add about a third to the growth time. Real plants suggest about seven months by weight, and a year or more for the refinery: new mineral plants on Earth take 2.5 years on average to reach full output. A first factory belongs at a lunar pole, because parts reach an asteroid only every four to six years (rq-2-34). We also still need more real plants like the ones above; a second machine tool plant was not found. A small workshop that copies its own parts for a year would still measure it directly, for one place.

We plan a paper on what history, real plants and a list of machines say about this. The calculation from national tables is not ours to claim: it was published in May 2026. Our test of it on history may not be new either: a book of 1957 has a chapter on the same question, which a person has to read because the publisher refuses automatic reading. Until then there is no draft (2026-12-28).
