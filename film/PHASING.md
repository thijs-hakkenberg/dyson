# Does the phasing hold up? (2026-12-23)

Checked before making the film, because its order and counters depend on it. Arithmetic: `node film/phasing-check.mjs`.

**Verdict.** The broad order holds: Earth supply first, then a workshop in space, then factories, then the swarm, then power home. Four details do not, and one of them (how power reaches Earth) is a gap in the parts list. Logged as CI-32 to CI-35 in `src/lib/explore/CONSENSUS-ISSUES.md`; nothing in the specs was changed.

| # | Finding | Evidence | In the film |
|---|---------|----------|-------------|
| 1 | **Phase 2 output is overstated about 2×.** 50,000 m² at 0.7 AU and 35% is 48.6 MW per unit, so 100,000 units make 4.9 TW, not 9.5 TW. | rq-2-20, `content.ts` bom-2-1 | Uses 4.9 TW at the collectors and 0.32 TW delivered, 6.5%. **Out of date:** the figure is now 0.16 TW (0.11–0.23), 3.2% (rq-2-37), and 15% less at 0.81 AU. Earlier cuts said 1 TW, then 0.5 TW. The same study finds that arrays in geostationary orbit deliver more per m² of film. |
| 2 | **The link to Earth is missing from the parts list.** At 0.3–1.7 AU, 5.8 GHz needs apertures of about 75–180 km at both ends; units are 0.28 km. Optical links to relays, then microwave to the ground, do close (about 0.3–0.8 km, then about 2 km). No BOM item covers relays, or the ~1,000 ground stations rq-2-20 prices at $2–5T, against $0.375T for all of Phase 2. | rq-1-11, rq-2-20 | Shows a relay. Relays and ground stations joined the parts list provisionally on 2026-12-23 (D-06). |
| 3 | **Two conclusions disagree on when Earth gets power.** rq-1-11 says Phase 3+; rq-2-20 and the Phase 2 objectives say 1 TW by the end of Phase 2. Both put the switch near 10,000 units, which is inside Phase 2. | both conclusions | Follows rq-2-20. |
| 4 | **Phase 1 does not depend on asteroid metal.** The node starts on Earth-made feedstock and the first 1,000–2,000 units are Earth-made, but the timeline starts Phase 1 only when all of Phase 0 ends. 0B is a gated option that makes iron-nickel, not solar cells. Phase 1 could overlap Phase 0; how much is open. | bom-1-4 consensus, D-01 | Asteroid work is shown as a pathfinder and an option. |

Also worth knowing:

- **Factories must come first in Phase 2.** Five that never copy themselves would need about 550–1,370 years for 100,000 units. Doubling every 12–24 months brings it to roughly 9–18 years if every node copies itself throughout. Against a 50–100 year phase, factory growth is probably not the limit; receivers, imported parts and demand may be. **Corrected the same day:** this left out wear. Collectors last 10–25 years, so holding 1 TW takes many factories just for replacements: about 3,800 (1,900–8,700) for 1 TW on Earth, 92 (50–190) for 1 TW used on board (rq-2-34, CI-39). The first estimate was 530.
- **The swarm is small.** All 100,000 collectors would cover a 71 km square, 4×10⁻¹⁴ of the sphere at 0.7 AU (see CI-25).

## Second cut (2026-12-23)

The first cut did not match the specification in three places. Now the plant has three lines and one row of radiators, the mining robot is 3.3 m long, and the asteroid tug has ~4,200 m² of arrays. The workshop is supplied by the smaller Phase 1 tug (bom-1-6).

## Liberties taken in the film

- Light leaves the collectors directly. The emitter model asks for a separate turning sheet of about 120 m on each (CI-42), which nobody has designed yet.

- Events that overlap for decades are shown one after another. Dates are the explorer's nominal timeline with its assumed 2030 start.
- The lunar launcher appears before the node. The plan now has no launcher in Phase 1: it is a Phase 2 option that waits for firm orders (rq-1-53, D-10).
- Collectors go to 0.7 AU (rq-2-20). The models proposed 0.3, 0.5 and 1.0 AU, and rq-1-11 prefers 0.3 AU early on.
- Factory growth stops at 320 to keep them countable. Since 26 December 2026 that is also the proposed limit (rq-2-34).
- Collector size is the 50,000 m² reference unit from Phase 1 on. The Phase 1 consensus starts at 100–1,000 m².
- Points are enlarged, and beams and swarm glow are made visible. A real collector would be around magnitude 20, far too faint to see.
- Small craters, lunar soil, cloud texture and the grain of city lights are generated; only features of a few km and up come from real maps. The launch site is where the plan puts it, the lunar site is not a chosen place.
- One hillside, one town and one relay stand for many. The coast is California's at 34.7° N; the town is invented.
- Machines are cut open to show the work. Their size follows the specs; their layout, colours and mechanisms are mostly my own design.
- The asteroid tug leaves in seconds. Its real push is far too weak to see, and its plumes would be fainter. The canisters that fly themselves up to it are invented.
- The asteroid plant is shown at full production. In the plan that is a gated option.
- The press, furnace and packing line on the Moon are invented. The specs only give a 100 kg payload and reusable carriers.
- The mass driver fires every 3.2 s. The spec says 10–30 shots an hour. Packages leaving the track are drawn as streaks.
- A factory copies itself in seconds, module by module, and collectors stand closer together than they would fly.
- One collector is shown leaving the factory. It opens in seconds and speeds away far harder than sunlight could push it. The 10 to 25 days per collector follow from 2,000–5,000 m² of film a day.
- The carts on the Moon move and tip faster than they would. The bucket lift that feeds the press is invented.
- Orbits are slowed, and the swarm is drawn as 44 orbits filled one after another. Counters follow actual departures.
- The robot arm that moves the ore canister, and the relay's structure, are my own design. The specs name neither.

## Swarm expansion (2026-12-25)

Counts are medians: 2,560 factories (rq-2-34), 40,650 collectors a year (P10-P90 30,500-54,700), copying in 14.5 years (11.4-16.6), 740,000 collectors at 0.81 AU in about year 45 (33-75) with 2,560 factories. The orbit is a bet that rests on film life, and the number of collectors was worked out for 1 TW on Earth, a purpose the plan has set aside (rq-2-37). So the film names no use for the power and asks about it at the end.

- Factories stand 900 m apart and tugs 250-400 m; real distances would leave one machine in the picture.
- Collectors leave the factories thousands of times faster than one every 23 days per factory.
- The tug traffic is a picture of "many". Load per tug and the source of the material (Moon or asteroid) are open, so neither is named. 3,500 tonnes a day is finished mass; what must be dug is more.
- Edge to edge is a comparison only: the real spacing is 25 km or more. The carpet floats 40 km above the ground at true size.
- In the ring every collector is a dot, enlarged about a million times, and the band is drawn thicker than planned.
- Years run linearly within a scene; wear is counted, repair is not shown.

## Concept films

Phase 3 has early specifications only, so both films carry a "Concept" mark and end on open questions. Contradictions met on the way are CI-54 to CI-60.

**Matrioshka brain**

- Shell distances follow one of the proposals. Temperatures are calculated, because the specified ones are impossible at those distances (CI-54).
- Shells are drawn as closed skins with a visible edge. Real ones would be swarms of separate sheets.
- Shell colours stand for heat; the eye would see nothing. Tiles, sheets, robots and signals are enlarged.
- Growth from a trillion tiles to full shells takes seconds. It needs 32 doublings and half of Mercury (CI-55).
- Tile layers are pulled apart to show them, and thicker than specified.

**Stellar engine**

- Uses the specified thrust of 3×10¹⁸ N for 1.3 million years without a pause. Helium alone would give a quarter of that (CI-57); the footnote says so.
- The mirror cap is drawn as visible points. Each mirror is 100 km across and would be far too small to see.
- Jets, gas streams and lifting rings are enlarged. The Sun's surface is dimmed by a factor of many thousands.
- Gliese 710 passes at 0.0636 pc ([Bailer-Jones 2022](https://arxiv.org/abs/2207.06258)). Its direction in the film is made up.
- Both paths are straight lines: the pull of the galaxy and of the passing star is left out.
