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
| S-03 | Same film, ending (`story.ts:242`) | power for Earth comes home from the swarm | the plan proposes ground solar and wind first, and no user in space was found before Phase 3 (A-040). Say so beside the film; a new ending waits for a purpose | text, later scene | A-048 |
| S-04 | `film/PHASING.md:9`, `:16`, `:28` | 0.32 TW, 6.5%; 530 factories for replacements; launcher before the node | 0.16 TW, 3.2%; 1,700 (950–2,900) at 0.81 AU; no launcher in Phase 1 | edit | S-01, pull request #41 |
| S-05 | Depot simulator page | notice: disc instead of ring | show the results of `steering-swarm` in dyson-research, or a ring model | replacement | – |
| S-06 | Collision and station-keeping simulator, three pages | notice: units do not steer; `collision-model.ts` has a cascade function with drag that does not exist there | curves from `swarm-debris` and `steering-swarm` | replacement | – |
| S-07 | Coordination simulator, three pages | notice: stops after minutes. Its timing check is repaired | show the ns-3 results, or run handovers to the end | replacement | – |
| S-08 | February tables in ten questions (CI-51, rq-1-12) | unsupported tables under a notice | remove once a new table stands in their place | edit | S-05 to S-07 |
| S-09 | Explorer: collector ring and depots | 0.7 AU | the chosen orbit and shape | edit | adoption of the orbit bet, A-045 |
| S-11 | Local-production simulator | notice: compares unequal output | same output and dates for both routes, truss price selectable | replacement | A-041 |
| S-12 | Orbit trade simulator | no 0.81 AU, no Venus, no film life | add 0.81 AU (3.3 km/s after leaving Earth), film life 1.5 times that at 0.70 (1.2–2.1), and a warning for 0.68–0.79 | edit | adoption of the orbit bet |
| S-13 | Phase 1 timeline (`content.ts`, node launch) | no node gate, no demonstrator; drivers, plant and catcher from month 0 to 120 | as proposed in rq-1-52; the three lunar items out of Phase 1 (rq-1-53) | edit | adoption of the bets, A-004 |
| S-14 | Consensus texts bom-1-1, bom-1-7, and the relay and ground station proposals | hit limit 10⁻⁶, film at 250–340 K, prices without a source | dated notes with the new values | edit | – |
| S-15 | Parts lists and explorer: `content.ts` and `bom-data.ts` (bom-1-5), `provisional-bom.ts` (bom-1-8, 1-9), `progress.ts`, `placements.ts`, `logistics.ts` | drivers, plant and catcher in Phase 1, $25B | Phase 2, behind the trigger of rq-1-53; totals of both phases together | edit | adoption of the bet |
| S-16 | Film "From one hillside" (`story.ts:227-233`), `film/README.md:21` | the Moon launches before the workshop | after the first thousand collectors, or marked as an option | re-render | with S-01 and S-02 |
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
