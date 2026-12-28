# Site updates

What the site still has to change because a study replaced something: pages, posts, simulators, explorer, films, pictures.
The project manager role keeps it. A new result adds its rows the same day, or makes the change at once and logs it under "Done".

- **Do now**: nothing blocks it. **Waits**: a running study may change the value again, so changing it twice would be waste.
- Model specifications, deliberations and votes are dated records. They are not updated and not listed here.
- Contradictions in the design itself belong in `src/lib/explore/CONSENSUS-ISSUES.md`. Work on a finding belongs in the register in
  dyson-research. This list only holds what a visitor sees.

## Open

| # | Asset | Says now | Should say | Kind | Waits on |
|---|---|---|---|---|---|
| S-01 | Film "From one hillside" (`film/src/story.ts:115`) | 6.5% of the power arrives, 0.32 TW | 3.2% (2.3–4.5), 0.16 TW (0.11–0.23); 15% less at 0.81 AU | re-render | adoption of the orbit bet (rq-1-19), so orbit and power change in one render |
| S-02 | Same film, orbit and distances (`story.ts:217`, `world.ts`, `shaders.ts`, `film/README.md:15`, concept film `matrioshka.ts:72`, `space.ts:104`) | collectors at 0.7 AU, on many crossing orbits | about 0.81 AU, one flat ring (CI-78) | re-render | the same, and A-045 for the shape |
| S-03 | Same film, ending (`story.ts:242`) | power for Earth comes home from the swarm | the plan proposes ground solar and wind first, and no user in space was found before Phase 3 (A-040, A-048). Say so beside the film; a new ending waits for a purpose | text, later scene | – |
| S-04 | `film/PHASING.md:9`, `:16`, `:28` | 0.32 TW, 6.5%; 530 factories for replacements; launcher before the node | 0.16 TW, 3.2%; 3,800 (1,900–8,700) for 1 TW on Earth, 92 (50–190) for 1 TW used on board; no launcher in Phase 1 | edit | S-01, pull request #41 |
| S-09 | Explorer: collector ring and depots | 0.7 AU | the chosen orbit and shape | edit | adoption of the orbit bet, A-045 |
| S-12 | Orbit trade simulator | no 0.81 AU, no Venus, no film life | add 0.81 AU (3.3 km/s after leaving Earth), film life 1.5 times that at 0.70 (1.2–2.1), and a warning for 0.68–0.79 | edit | adoption of the orbit bet |
| S-13 | Phase 1 timeline (`content.ts`, node launch) | no node gate, no demonstrator | as proposed in rq-1-52 | edit | adoption of that bet, A-004 |
| S-14 | Consensus texts bom-1-1, bom-1-7, and the relay and ground station proposals | hit limit 10⁻⁶, film at 250–340 K, prices without a source | dated notes with the new values | edit | – |
| S-16 | Film "From one hillside" (`story.ts:227-233`), `film/README.md:21` | the Moon launches before the workshop | after the first thousand collectors, or marked as an option | re-render | with S-01 and S-02 |
| S-18 | Factory simulator (`simulation/self-replication/`, `sandboxes.ts:157`) | copy time is an input; factories never fail or wear out | output per kilogram, factory life and failures as inputs (A-015) | simulator repair | – |
| S-19 | Depot and fleet simulators (`depot-logistics/monte-carlo.ts:32`, `fleet-logistics/monte-carlo.ts:26`), `reliability-model.ts:171-190` | 2%, 3% and 5% losses, no source | one shared 1% a year, 3% early losses (0.5–15), wear set by film life; rerun the page results (A-049) | simulator repair | S-05 |
| S-20 | Item bom-2-3: quantity | 5 self-replicating facilities | 5 at the start, up to 320 | edit | adoption of the factory bet (rq-2-34) |
| S-17 | T07 in `phase-0-readiness.json` | 0.05–0.15 g | add a droplet size (CI-88) | generated | A-007 |

## Done

| Date | Asset | Change | Study |
|---|---|---|---|
| 2026-12-24 | Sixteen question pages, BOM text, issue log | results of the first batch | A-010, 011, 012, 024 |
| 2026-12-24 | Orbit trade simulator, two pages | right speed changes and signal delays, trip from Earth counted once; L4/L5 no longer wins | A-024, A-039 |
| 2026-12-24 | Seven simulator pages | notice that the results must not be used | A-024, A-039 |
| 2026-12-24 | Post and question on thermal warping (rq-2-4) | "solved" holds for heat bowing in a collector, not for a sheet that sends power | A-010 |
| 2026-12-24 | Post on orbital locations | the repaired simulator has no clear winner | A-024 |
| 2026-12-24 | Twenty-six question pages, BOM text, issue log (CI-66 to CI-78) | results of the second batch; rq-1-12 back to investigating | A-023, 029, 033, 034, 036, 037, 038 |
| 2026-12-24 | Fourteen posts | dated corrections: crossover, water source, control link, orbit, collision limit, cost of power | the same |
| 2026-12-24 | Publications page | a note under Papers 01, 02 and 05 | A-029, 033, 034 |
| 2026-12-24 | Coordination simulator | timing check repaired: 35 kbps fits, lowest rate 32.7 | A-034 |
| 2026-12-24 | Item text bom-1-6 (was S-10) | L4/L5 costs about 4 km/s from low Earth orbit | A-037 |
| 2026-12-24 | Film "From one hillside" | realistic Earth and Moon, on its own pull request | – |
| 2026-12-25 | Fifteen question pages, item and objective text, issue log (CI-79 to CI-93) | results of the third batch | A-013, 017, 040, 042 |
| 2026-12-25 | Eight posts | dated corrections: use of the power, lunar material, water, gravity for metal, votes and conclusions | A-013, 031, 032, 040, 042 |
| 2026-12-25 | Publications page, claims val-010 and val-011 | notes under Papers 03 and 04, Earth supply under Paper 05 | A-031, 032, 042 |
| 2026-12-25 | Conclusions of the first 20 discussions; explorer replay | a line that they were written from the winning proposals; ties shown as ties | A-031 |
| 2026-12-25 | Phase 1 timeline | the decision on parts made in space no longer waits for the lunar drivers | A-013 |
| 2026-12-26 | rq-2-38, rq-2-34, homepage headline and energy bars | doubling times from the outside review; "put a star to work" | A-050 |
| 2026-12-26 | Question pages, three posts, item text bom-2-3, issue log (CI-94 to CI-101), new question rq-2-38, homepage headline | results of the fourth batch | A-015, 048, 049, 050 |
| 2026-12-26 | Parts lists, totals, timelines and explorer (was S-15) | mass drivers, feedstock plant and catcher in Phase 2, behind the trigger: Phase 1 $175B to $150B, Phase 2 up by $25B. Item numbers stay, old addresses redirect | A-013, D-10 |
| 2026-12-26 | rq-2-38, rq-2-34, rq-2-30, rq-1-19, rq-1-53, issue log (CI-102, CI-103 new) | results of the fifth batch: Earth yardstick for copying, rope of orbits, collector without laser sheet, launch price per date | A-045, 051, 052, 053 |
| 2026-12-26 | rq-2-38, rq-2-34, rq-2-30, issue log (CI-102, CI-103) | results of the sixth batch: earlier work, history, robots, list of machines, dead collector that faces the Sun | A-054, 055, 056, 057 |
| 2026-12-26 | rq-2-34, rq-2-38, rq-2-30, issue log (CI-102, CI-103, new CI-104) | results of the seventh batch: refinery by ore, weight of a steel mill, damper for a dead collector | A-058, 059, 060 |
| 2026-12-26 | rq-0-89, rq-0-52, rq-0-61, rq-0-19, two blog posts, issue log (CI-89, CI-90 closed; CI-105, CI-106 new) | tugs in regular service wait for windows: 31 tugs, or 25 with a well-chosen asteroid | A-046 |
| 2026-12-27 | rq-2-34, rq-2-38, rq-2-30, rq-0-89, rq-0-52, issue log (CI-102 to CI-106) | results of the eighth batch: site and size of the first factory, spacing of a small swarm, tug legs solved from the station | A-061, 062, 063, 064 |
| 2026-12-27 | rq-2-34, rq-2-38, rq-0-89, rq-0-52, issue log (CI-103 to CI-105) | results of the ninth batch: metal in reachable asteroids, building order, sorting plant | A-065, 066, 067 |
| 2026-12-27 | rq-2-34, rq-2-38, rq-0-89, issue log (CI-103, CI-104, new CI-107) | results of the tenth batch: first factory at a lunar pole, smallest first factory, start-up times | A-068, 069, 070 |
| 2026-12-27 | rq-2-34, rq-0-89, rq-0-45, issue log (CI-104, CI-107) | results of the eleventh batch: room at a lunar pole, list of imports, tugs with a load out | A-071, 072, 073 |
| 2026-12-27 | rq-2-34, rq-0-45, issue log (CI-104, new CI-108) | results of the twelfth batch: lunar night, landers for the pole, extra plants | A-074, 075, 076 |
| 2026-12-27 | rq-2-34, issue log (CI-104, CI-108) | results of the thirteenth batch: cost of the first factory, which test on Earth, furnaces at night | A-077, 078, 079 |
| 2026-12-27 | rq-2-34, issue log (CI-103) | results of the fourteenth batch: weight against real plants, refinery test, shipping order; corrected: the test removes a third of the uncertainty, not half | A-080, 081, 082 |
| 2026-12-27 | rq-2-34, rq-2-38, issue log (CI-103, CI-108) | results of the fifteenth batch; corrected: cost of a small against a full first factory; proposed bet now 500 to 700 t; the test on history may not be new | A-083, 084, 085 |
| 2026-12-28 | rq-2-34, rq-2-38 | results of the sixteenth batch: small starts slower, value of a year, condition for a full first factory | A-086, 087, 088 |
| 2026-12-28 | rq-0-84, rq-1-25, rq-1-54, rq-2-34, issue log (CI-15, 27, 29, new CI-109) | results of the seventeenth batch: cost of 0A, package, throw from a pole | A-009, 014 |
| 2026-12-28 | eight simulator pages, nine question pages, six blog posts | wrong simulators replaced by results (was S-05, 06, 07, 11); unsupported February tables removed (S-08) | A-039, 041 |
| 2026-12-28 | rq-1-25, rq-2-34, issue log (CI-50, 51, 63, 64, 73, 109) | launcher near the equator; reading of D-02 proposed | A-089, 026 |
| 2026-12-28 | 13 blog posts, 15 question pages, 19 literature lists, issue log (new CI-110) | 57 of 153 citations of arXiv papers said something the paper does not; corrected with dated notes | A-028 |
| 2026-12-28 | rq-0-15, rq-1-45, rq-2-14, publications list, issue log (CI-110) | results of the twentieth batch: silicon purity; new versions of papers 01, 03, 04, 05 | A-092, A-043 |
| 2026-12-28 | rq-0-52, rq-0-89, issue log (CI-30, 31, 105) | results of the nineteenth batch: 26 asteroids with the Moon's gravity, 21 not known to be poor in metal | A-008 |
