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
| S-01 | Film "From one hillside" (`film/src/story.ts:115`) | 6.5% of the power arrives, 0.32 TW | 3.2% (2.3–4.5), 0.16 TW (0.11–0.23) | re-render | A-037, so orbit, date and power change in one render |
| S-02 | Same film, orbit and distances (`story.ts:217`, `world.ts:188`, `shaders.ts:86`, `film/README.md:15`, concept film `matrioshka.ts:72`, `space.ts:104`) | collectors at 0.7 AU | the chosen orbit | re-render | A-037 |
| S-03 | Same film, ending (`story.ts:218`) | power for Earth comes home from the swarm | the plan puts arrays in geostationary orbit first and measures them against ground solar; at least say so beside the film | text, later scene | A-023 |
| S-04 | `film/PHASING.md:9` | 0.32 TW, 6.5% | as S-01, together with the render | edit | S-01 |
| S-05 | Depot simulator page | notice: disc instead of ring | show the results of `steering-swarm` in dyson-research, or a ring model | replacement | A-037, A-038 |
| S-06 | Collision and station-keeping simulator, three pages | notice: units do not steer | same | replacement | A-038 |
| S-07 | Coordination simulator, three pages | notice: stops after minutes | show the ns-3 results, or run handovers to the end | replacement | A-034 |
| S-08 | February tables in nine questions (CI-51) | unsupported tables under a notice | remove once a new table stands in their place | edit | S-05 to S-07 |
| S-09 | Explorer: collector ring and depots | 0.7 AU | the chosen orbit | edit | A-037 |
| S-10 | Item text bom-1-3 (`src/lib/services/content.ts:175`) | depots in lunar halo orbit and at L4/L5 | L4/L5 costs about 4 km/s from low Earth orbit, not 0.9; the depot orbit is open | edit | A-037 |

## Done

| Date | Asset | Change | Study |
|---|---|---|---|
| 2026-12-24 | Sixteen question pages, BOM text, issue log | results of the first batch | A-010, 011, 012, 024 |
| 2026-12-24 | Orbit trade simulator, two pages | right speed changes and signal delays, trip from Earth counted once; L4/L5 no longer wins | A-024, A-039 |
| 2026-12-24 | Seven simulator pages | notice that the results must not be used | A-024, A-039 |
| 2026-12-24 | Post and question on thermal warping (rq-2-4) | "solved" holds for heat bowing in a collector, not for a sheet that sends power | A-010 |
| 2026-12-24 | Post on orbital locations | the repaired simulator has no clear winner | A-024 |
