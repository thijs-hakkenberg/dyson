---
questionId: "rq-2-36"
slug: "membrane-as-emitter"
title: "Can a collector membrane send a laser beam across 1.7 AU?"
questionType: "simulation"
status: "open"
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

## Background

The link only closes if each collector is also a large emitter. A 10 m laser telescope per collector would need relay receivers of about 66 km. Using the full 240 m width brings that to about 3–4 km, but then thousands of lasers across a flexing film must act as one, steered to about a nanoradian. Hubble holds its pointing to about 30 nanoradians.

If the answer is no, the relay design falls (rq-2-33) and so does power from a 0.7 AU swarm to Earth in this form.

## How this gets answered

- **Simulation** (this machine): beam quality at the relay against surface error, phase error, dead elements and pilot-signal delay (light takes 2.5–14 minutes each way; the relay moves in between).
- **Experiment**: phase a small laser array on a flexing panel.

## Done when

There is a curve of power caught against surface and phase error, and a yes or no at the values the flutter work (rq-1-47) predicts.
