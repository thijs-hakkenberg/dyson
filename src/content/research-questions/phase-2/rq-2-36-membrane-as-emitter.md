---
questionId: "rq-2-36"
slug: "membrane-as-emitter"
title: "Can a collector membrane send a laser beam across 1.7 AU?"
questionType: "simulation"
status: "investigating"
priority: "critical"
sourcePhase: "phase-2"
sourceBOMItemId: "bom-2-1"
sourceBOMItemSlug: "collector-satellites"
sourceBOMItemName: "Solar Collector Satellites"
relatedBOMItems:
  - "bom-2-1"
  - "bom-2-4"
relatedResearchQuestions:
  - "rq-2-6"
  - "rq-2-4"
  - "rq-2-28"
  - "rq-1-47"
tags:
  - "laser"
  - "pointing"
  - "phased-array"
  - "membrane"
createdDate: "2026-12-23"
---

> **Update, 2026-12-23.** An outside audit led to four corrections, checked in `earth_power_options.py`. (1) "Stiff tiles work" holds only if every tile steers its own beam: the sheet tilts under a tile by about 4 milliradians (2–12), while a tile's beam is only 0.02 milliradians wide. Without steering no light arrives. (2) Mounted 87 m behind the film, as drawn, the emitter is hidden by the film 49% of the time. The working choice is now **beside** the collector, or at least 500 m behind it (13%). (3) The link below leaves out power conversion and transmitter losses; with them, and with heat, it is 6–10%, not 8–13%. (4) Whether this route should come first is now rq-2-37.

> **Orbit under review, 2026-12-24.** The figures here are for 0.7 AU. At the now proposed 0.81 AU (rq-1-19) the longest distance is 1.81 AU and Earth lies on the shaded side 20% of the time.

## Background

The link only closes if each collector is also a large emitter. A 10 m laser telescope per collector would need relay receivers of about 66 km. Using the full 240 m width brings that to 3.8 km, but then thousands of lasers across a flexing film must act as one, steered to about a nanoradian. Hubble holds its pointing to about 30 nanoradians.

If the answer is no, the relay design falls (rq-2-33) and so does power from a 0.7 AU swarm to Earth in this form.

## First results (2026-12-23)

`publications/scripts/membrane_emitter_model.py`; 20,000 draws, checked against a tile-by-tile sum of the beam. Most input ranges are assumed and marked in the script.

**Short answer: yes, but not as drawn today.** Lasers printed on the flexing film fail. Stiff tiles steered by a pilot beam work, and they probably belong on a separate sheet.

| Build | Beam quality at 1.7 AU (P10 / P50 / P90) |
|---|---|
| Lasers printed on the film | 0 / 0 / 0.03 |
| Stiff 5 cm tiles on three-point mounts | 0.80 / 0.89 / 0.93 |

- **Error allowance.** 50 nanometres of path error costs 8% of the beam, 100 nm costs 29%, 141 nm half.
- **Why film fails.** Wrinkles bend each tile by about 1,600 nm. Only stiff tiles stop that.
- **The pilot beam does the hard work.** Each tile answers a beam from the relay, so slow sagging of a few centimetres cancels out. A 10 W pilot through a 2 m mirror per collector is enough; 1 W through 1 m is weak (median 0.68).
- **Light delay is not the problem; leading the target is.** The relay moves sideways, so the beam must lead it by up to 436 microradians, about 100,000 beam widths. That needs each tile's position known to about 0.1 mm. The aim itself may be off by about 3 nanoradians.
- **Earth is on the wrong side most of the time.** At 0.7 AU Earth lies on the shaded side of a Sun-facing sheet only 25% of the time.

| Where the lasers sit | Share of time sending | Link efficiency (P10 / P50 / P90) | Collectors for 1 TW (median) |
|---|---|---|---|
| Back of the collector, turning up to 60° off | 67% | 3.8 / 4.7 / 5.7% | 440,000 |
| Both faces (cells and lasers would share the sunny side) | 100% | 7.4 / 9.2 / 11.3% | 224,000 |
| Separate sheet that turns on its own | 100% | 8.4 / 10.3 / 12.7% | 199,000 |

The table is for a 240 m emitter and a 3.8 km receiver. The 120 m sheet recommended below, with a 6.5 km receiver, gives 8.1 / 10.0 / 12.3% and 205,000 collectors (167,000–254,000). The plan uses rounded figures that cover both: 8–13%, 160,000–250,000.

With a separate sheet 100,000 collectors deliver about 0.4–0.6 TW, against 0.5–0.8 TW in the earlier estimate, which assumed better optics.

**A smaller emitter is cheaper overall.** At an assumed 1.5 kg/m², a 240 m emitter weighs 68 t, more than the collector. Counting emitters and relay receiver together, the lightest choice is about 120 m: 17 t per collector and a 6.5 km receiver. It would run near 380 K, warm for lasers.

## What this changes

- `power_link_model.py` now uses the 120 m result as its optics stage, so the link is 8–13% there too (rq-2-23), and the factory count rises (rq-2-34).
- The relay fleet goes from about 6 to 8 Mt and from $2T to $2.7T (rq-2-33, bom-2-4).
- At 1 TW the emitter sheets together weigh about 3.5 Mt, as much as the collectors at 340 g/m².
- The collector needs a second, turning part that no specification contains (CI-42).
- The relay receiver grows from 3.8 to about 6.5 km if the emitter shrinks to 120 m (rq-2-33).
- A collector of this kind has about 4 million tiles of 5 cm. Making them is a question for rq-2-34.

## Update, 2026-12-24: the sheet as specified fails

A model of the sheet's movement (rq-1-47) gives these medians, with P10–P90 in brackets:

| Emitter sheet, 120 m, stiff tiles that steer | Path error | Beam that arrives |
|---|---|---|
| As specified: 0.5 N/m, polyimide | 81 nm (48–244) | 5% (0–20) |
| Built for the job: about 10 N/m, springy links, low expansion | 56 nm (39–87) | 88% (59–94) |

- **Wrinkles are the problem.** They lean the tiles by about 24 milliradians, more than a tile can steer back.
- **Vibration is not.** It adds about 8 nm, because each tile answers the pilot beam within 0.1 milliseconds. The light delay of minutes plays no part in that.
- **The better sheet is a list of requirements, not a design:** at least 3 N/m everywhere, expansion of 5 ppm/K or less, tiles that steer by 10 milliradians, soft feet, tile positions known to 0.1 mm. Tile, laser, feet and motors together may weigh about 3.8 g. Its values are assumed.

## What is still open

1. A sheet and tile design that meets the list in the update of 2026-12-24 below, within about 3.8 g per tile.
2. A shared phase reference good to about 15 nm across 120 m.
3. Lasers that run at 380 K with 50% efficiency, or a larger and heavier emitter.
4. Other layouts: a relay ahead of or behind Earth, or a swarm orbit that keeps Earth on the shaded side longer.

## How this gets answered

- **Simulation** (this machine): beam quality at the relay against surface error, phase error, dead elements and pilot-signal delay (light takes 2.5–14 minutes each way; the relay moves in between).
- **Experiment**: phase a small laser array on a flexing panel.

## Done when

There is a curve of power caught against surface and phase error, and a yes or no at the values the flutter work (rq-1-47) predicts.
