# Films

| Film | Length | Command | Output in `film/out/` |
|------|--------|---------|--------|
| From one hillside: the swarm | 4:18 | `film/full.sh` | `dyson-swarm.mp4` |
| Swarm expansion (Phase 2, the scale) | 2:34 | `FILM=expansion film/full.sh` | `swarm-expansion.mp4` |
| The Matrioshka brain (Phase 3a, concept) | 2:28 | `FILM=matrioshka film/full.sh` | `matrioshka-brain.mp4` |
| The stellar engine (Phase 3b, concept) | 2:26 | `FILM=engine film/full.sh` | `stellar-engine.mp4` |

## Say this beside "From one hillside"

> The film shows power for Earth coming home from the swarm. Our later work finds that solar and wind on the ground, with storage, bring that power for less, and we have found no buyer for power in space before Phase 3. The film also shows about twice the power that would arrive, and an orbit at 0.7 AU where we now propose about 0.81.

The film itself changes when the orbit is adopted (S-01, S-02, S-16 in `SITE-UPDATES.md`).

Every film ends with the address of the site, kept in `src/site.ts`.

The concept films and the expansion film live in `src/concept/`. Their figures come from `node film/concept-check.mjs`, and [PHASING.md](PHASING.md#concept-films) lists what was invented. `film/look.sh` takes `FILM=` too. Make the sound first: `score.py`, or `score_concept.py expansion|matrioshka|engine`.

## Swarm expansion

What Phase 1 made once, made thousands of times. All counts stand at the top of `src/concept/expansion.ts`; change them there when the plan changes, and check them with `concept-check.mjs`.

| Time | Scene |
|------|-------|
| 0:00 | One workshop, one collector, then all thousand of Phase 1 |
| 0:19 | One factory; nine doublings to 2,560 |
| 0:54 | Low over the factories: a thousand collectors every nine days |
| 1:11 | Tugs with raw material |
| 1:29 | Collectors edge to edge above the Netherlands: 1,000 circled, then 740,000 |
| 1:55 | The same number spread round the Sun |
| 2:20 | Open questions and the address of the site |

## From one hillside

A 4 min 18 s film of the swarm's construction, as one continuous camera move with a live scale bar. It starts on a person watching a launch in 2030, follows the material from the ground of an asteroid and the Moon through every step to a finished collector, pulls out to the whole swarm (about 2 AU across the frame), then follows the power back to the same hillside in 2142.

The ending rests on geometry: at 0.7 AU the collectors stay within 44° of the Sun in the sky, like Venus, so they stand in the west after sunset.

| Time | Scene | Plan |
|------|-------|------|
| 0:00 | Hillside, launch, Earth | Phase 0 |
| 0:32 | Asteroid: dig, seal and carry, sort, melt, cast, haul | bom-0 robots, processing plant, tug |
| 1:23 | Moon: dig, carry and tip, press and pack, load, launch | bom-1-5 |
| 2:07 | Workshop built bay by bay; one collector assembled | bom-1-4, bom-1-1 |
| 2:27 | Collector one opens; one thousand in formation | Phase 1 complete |
| 2:49 | One factory, its first collector, its copy, 320 | bom-2-3 |
| 3:22 | The swarm fills orbit by orbit | bom-2-1 |
| 3:39 | Relay, Earth, receiver field, town | rq-2-20 |
| 4:00 | The hillside again | |

Machines are at true size, built in `src/craft.ts`, `asteroid.ts`, `moon.ts`, `node.ts` and `foundry.ts` from the parts and materials in `kit.ts`. Story, dates, counters and captions are in `src/story.ts`; [PHASING.md](PHASING.md) lists the liberties taken.

```bash
npx svelte-kit sync                                          # once per checkout
film/look.sh sheet.jpg 45 66 98                              # contact sheet of any moments
python3 film/score.py                                        # needs numpy and scipy; soundtrack, film/out/score.wav
film/full.sh                                                 # film/out/dyson-swarm.mp4 (needs Chrome, ffmpeg)
npx vite film --config film/vite.config.mjs                  # preview: space plays, arrows step
```

Leave `src/` alone while `full.sh` runs: the page reloads on every edit.

Earth, its air and the Moon are drawn in `src/planets.ts`: light scattered by air, a sea that glints, clouds that throw shadows, and craters of every size below the detail of the maps.

Credits: Earth textures by Solar System Scope (CC BY 4.0); Moon by NASA's Scientific Visualization Studio ([details](textures/CREDITS.md)); Milky Way by ESO/S. Brunier (CC BY 4.0); Sun by `photosphere`; music synthesised by `score.py`.
