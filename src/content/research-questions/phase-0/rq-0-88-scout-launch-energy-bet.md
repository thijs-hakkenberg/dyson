---
questionId: "rq-0-88"
slug: "scout-launch-energy-bet"
title: "What launch energy should the scouts be designed for?"
questionType: "programme-trade"
status: "investigating"
priority: "high"
sourcePhase: "phase-0"
sourceBOMItemId: "bom-0-1"
sourceBOMItemSlug: "prospecting-satellites"
sourceBOMItemName: "Prospecting Satellites"
relatedBOMItems:
  - "bom-0-1"
  - "bom-0-8"
relatedResearchQuestions:
  - "rq-0-52"
  - "rq-0-4"
tags:
  - "launch"
  - "trajectory"
  - "bet"
createdDate: "2026-12-23"
---

## Background

The scouts' launch energy decides how many targets the programme can reach. The consensus assumes C3 ≈ 0 with 3.5 km/s of onboard propulsion; rq-0-52 shows that this leaves too few targets. Registered from section 1.2 of the November plan.

## Options

| Option | Targets kept (of the 26 a tug can also reach) | Cost |
|---|---|---|
| C3 ≈ 0 plus a lunar swingby, 3.5 km/s onboard | 8–16 | cheapest launch, fails the target count |
| C3 ≈ 0 plus a lunar swingby, 4.5 km/s onboard | 25–26 | heavier scout; Gemini's 250 kg design cannot do it |
| C3 = 6 km²/s², 3.5 km/s onboard | 26 | dedicated launch, same price as C3 ≈ 0 when dedicated |

## Trade axes

Target count, launch price, scout mass, freedom over the launch date.

## Proposed bet

Design to C3 = 6 km²/s² on a dedicated launch, two scouts per launch where the pair of targets allows it.

## Revisit when

A ride-along price is known, or the Moon's-gravity check on other node places moves the count below 20.

## How this gets answered

- **Simulation** (this machine): ride-along price as a free variable; Earth-flyby turn limit; arrival dates. Extends `scout_launch_trade.py`.
