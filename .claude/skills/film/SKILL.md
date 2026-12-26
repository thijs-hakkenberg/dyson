---
name: film
description: Make or change a Project Dyson film. Use when asked for a video, animation, clip, still or new scene, to fix something in an existing film, change captions, camera or sound, or render at another size.
---

# Films

Films are drawn frame by frame from code: three.js in `film/src/`, sound by Python, joined by ffmpeg. `film/README.md`
has the commands, `film/PHASING.md` every liberty taken. Read both first.

## Before drawing

Check the story against the plan: order, dates, sizes, counts, power. Contradictions go in
`src/lib/explore/CONSENSUS-ISSUES.md`. Work out numbers in a small script, as `film/concept-check.mjs` does.

## Making it believable

- Everything at true size, with the scale bar. Put a known object in the frame.
- Machines move the way their physics asks: a rocket points along its thrust, a load hangs from something that can hold
  it, weight is a sixth on the Moon and nearly nothing at an asteroid, plumes and dust have no air to billow in.
- No cabins, windows, ladders or railings on machines without people.
- A machine shows how it works: joints, grippers, cables, radiators, sensors. A plain cable or box is a placeholder.
- Every link in the chain gets a shot long enough to read (about three seconds) and a label. Ask: which machine did
  the viewer not see?
- Every film ends with the address of the site (`film/src/site.ts`), readable for at least four seconds: films get shared
  without their page.
- Captions: a short title and at most two lines. Phase 3 is marked "Concept".

## Working

1. `film/look.sh sheet.jpg 45 66 98` for stills (`FILM=expansion`, `matrioshka` or `engine` for the others). **Look at them**:
   overlapping text, things that float or pass through each other, empty frames.
2. Render only what changed: `PARTS="2 3" film/full.sh`; pieces are 26 seconds.
3. Never more than two browsers at a time, and leave `film/src/` alone during a render: pages reload on every edit.
4. Afterwards check the number of frames, that sound and picture are equally long, and a contact sheet of the whole film.
5. Write new liberties in `film/PHASING.md` and changed scenes in `film/README.md`.

Videos stay out of git, in `film/out/`. Credit textures. Publishing them is the owner's.
