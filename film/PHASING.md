# Does the phasing hold up? (2026-12-23)

Checked before making the film, because its order and counters depend on it. Arithmetic: `node film/phasing-check.mjs`.

**Verdict.** The broad order holds: Earth supply first, then a workshop in space, then factories, then the swarm, then power home. Four details do not, and one of them (how power reaches Earth) is a gap in the parts list. Logged as CI-32 to CI-35 in `src/lib/explore/CONSENSUS-ISSUES.md`; nothing in the specs was changed.

| # | Finding | Evidence | In the film |
|---|---------|----------|-------------|
| 1 | **Phase 2 output is overstated about 2×.** 50,000 m² at 0.7 AU and 35% is 48.6 MW per unit, so 100,000 units make 4.9 TW, not 9.5 TW. | rq-2-20, `content.ts` bom-2-1 | Uses 4.9 TW and, since the second cut, 0.5 TW delivered: 10.3% end to end, the median of the emitter model (rq-2-36). The first cut said 1 TW. |
| 2 | **The link to Earth is missing from the parts list.** At 0.3–1.7 AU, 5.8 GHz needs apertures of about 75–180 km at both ends; units are 0.28 km. Optical links to relays, then microwave to the ground, do close (about 0.3–0.8 km, then about 2 km). No BOM item covers relays, or the ~1,000 ground stations rq-2-20 prices at $2–5T, against $0.375T for all of Phase 2. | rq-1-11, rq-2-20 | Shows a relay. Relays and ground stations joined the parts list provisionally on 2026-12-23 (D-06). |
| 3 | **Two conclusions disagree on when Earth gets power.** rq-1-11 says Phase 3+; rq-2-20 and the Phase 2 objectives say 1 TW by the end of Phase 2. Both put the switch near 10,000 units, which is inside Phase 2. | both conclusions | Follows rq-2-20. |
| 4 | **Phase 1 does not depend on asteroid metal.** The node starts on Earth-made feedstock and the first 1,000–2,000 units are Earth-made, but the timeline starts Phase 1 only when all of Phase 0 ends. 0B is a gated option that makes iron-nickel, not solar cells. Phase 1 could overlap Phase 0; how much is open. | bom-1-4 consensus, D-01 | Asteroid work is shown as a pathfinder and an option. |

Also worth knowing:

- **Factories must come first in Phase 2.** Five that never copy themselves would need about 550–1,370 years for 100,000 units. Doubling every 12–24 months brings it to roughly 9–18 years if every node copies itself throughout. Against a 50–100 year phase, factory growth is probably not the limit; receivers, imported parts and demand may be. **Corrected the same day:** this left out wear. Collectors last 10–25 years, so holding 1 TW takes about 530 factories just for replacements (rq-2-34, CI-39).
- **The swarm is small.** All 100,000 collectors would cover a 71 km square, 4×10⁻¹⁴ of the sphere at 0.7 AU (see CI-25).

## Second cut (2026-12-23)

The first cut did not match the specification in three places. Now the plant has three lines and one row of radiators, the mining robot is 3.3 m long, and the asteroid tug has ~4,200 m² of arrays. The workshop is supplied by the smaller Phase 1 tug (bom-1-6).

## Liberties taken in the film

- Light leaves the collectors directly. The emitter model asks for a separate turning sheet of about 120 m on each (CI-42), which nobody has designed yet.

- Events that overlap for decades are shown one after another. Dates are the explorer's nominal timeline with its assumed 2030 start.
- The lunar launcher appears before the node. The specs defer catching its cargo to Phase 2.
- Collectors go to 0.7 AU (rq-2-20). The models proposed 0.3, 0.5 and 1.0 AU, and rq-1-11 prefers 0.3 AU early on.
- Factory growth stops at 320 to keep them countable. The plan gives no number.
- Collector size is the 50,000 m² reference unit from Phase 1 on. The Phase 1 consensus starts at 100–1,000 m².
- Points are enlarged, and beams and swarm glow are made visible. A real collector would be around magnitude 20, far too faint to see.
- One hillside, one town and one relay stand for many. The coast is California's at 34.7° N; the town is invented.
- Machines are cut open to show the work. Their size follows the specs; their layout, colours and mechanisms are mostly my own design.
- The asteroid plant is shown at full production. In the plan that is a gated option.
- The press, furnace and packing line on the Moon are invented. The specs only give a 100 kg payload and reusable carriers.
- The mass driver fires every 3.2 s. The spec says 10–30 shots an hour. Packages leaving the track are drawn as streaks.
- A factory copies itself in seconds, module by module, and collectors stand closer together than they would fly.
- Orbits are slowed, and the swarm is drawn as 44 orbits filled one after another. Counters follow actual departures.
