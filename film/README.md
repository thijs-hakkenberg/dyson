# Film: from one hillside

A 3 min 54 s film of the swarm's construction, as one continuous camera move with a live scale bar. It starts on a person watching a launch in 2030, follows the material from the ground of an asteroid and the Moon through every step to a finished collector, pulls out to the whole swarm (about 2 AU across the frame), then follows the power back to the same hillside in 2142.

The ending rests on geometry: at 0.7 AU the collectors stay within 44° of the Sun in the sky, like Venus, so they stand in the west after sunset.

| Time | Scene | Plan |
|------|-------|------|
| 0:00 | Hillside, launch, Earth | Phase 0 |
| 0:32 | Asteroid: dig, seal and carry, sort, melt, cast | bom-0 robots, processing plant, tug |
| 1:23 | Moon: dig, press and pack, load, launch | bom-1-5 |
| 1:58 | Workshop built bay by bay; one collector assembled | bom-1-4, bom-1-1 |
| 2:18 | Collector one opens; one thousand in formation | Phase 1 complete |
| 2:40 | One factory, its copy, 320 | bom-2-3 |
| 3:02 | The swarm fills orbit by orbit | bom-2-1 |
| 3:19 | Relay, Earth, receiver field, town | rq-2-20 |
| 3:40 | The hillside again | |

Machines are at true size, built in `src/craft.ts`, `asteroid.ts`, `moon.ts`, `node.ts` and `foundry.ts` from the parts and materials in `kit.ts`. Story, dates, counters and captions are in `src/story.ts`; [PHASING.md](PHASING.md) lists the liberties taken.

```bash
npx svelte-kit sync                                          # once per checkout
film/look.sh sheet.jpg 45 66 98                              # contact sheet of any moments
publications/scripts/.venv/bin/python film/score.py          # soundtrack, film/out/score.wav
film/full.sh                                                 # film/out/dyson-swarm.mp4 (needs Chrome, ffmpeg)
npx vite film --config film/vite.config.mjs                  # preview: space plays, arrows step
```

Leave `src/` alone while `full.sh` runs: the page reloads on every edit.

Credits: Earth and Moon textures by Solar System Scope (CC BY 4.0); Milky Way by ESO/S. Brunier (CC BY 4.0); Sun by `photosphere`; music synthesised by `score.py`.
