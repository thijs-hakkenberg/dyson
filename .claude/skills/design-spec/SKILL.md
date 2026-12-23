---
name: design-spec
description: Work on the engineering of a Project Dyson BOM item. Use when asked to size or design an item, check mass, power, heat or interface budgets between items, find gaps in the bill of materials, prepare a specification for the model panel, or make the 3D model and blueprint match the specification.
---

# Design and specification

An item is designed when its function, budgets and interfaces fit those of its neighbours, not when it has a document.

## Where things live

| What | Where |
|---|---|
| Specifications, blueprints | `static/content/bom-specs/`, one folder per phase and item |
| Quantities and costs | `src/lib/services/bom/bom-data.ts` and `src/lib/services/content.ts`; Phase 0 is generated |
| Proposed items | `src/lib/services/provisional-bom.ts` |
| 3D models | `src/lib/explore/scene/models/designs.ts`, with `kit.ts` and `craft.ts` |
| Machines in the films | `film/src/` |

## Checking a design

1. **Flow**: what comes in and goes out per year, from which item to which? Everything needs a source and a sink.
2. **Budgets**: mass, power, heat, pointing, data, crew-free maintenance. Heat is most often forgotten: every watt
   lost has to be radiated somewhere, at a temperature.
3. **Interfaces**: do both sides agree on size, rate, orbit and date?
4. **Rates**: units per year times lifetime against the number in service.
5. **Failure**: what stops when this item stops, and what notices it?
6. Compare with the closest thing ever built or flown. Give the factor between them.

Write the arithmetic down so it can be repeated. A question that needs a range or a trade goes to the simulation
engineer.

## Limits

Consensus text, quantities and costs change only through a panel round and the owner's acceptance. Put a contradiction
in `src/lib/explore/CONSENSUS-ISSUES.md`, a missing item in the provisional list marked as such.

## Models and blueprints

Dimensions come from the specification; what you invent goes in the callouts or a note. After a change run
`node scripts/build-blueprints.js` and look at the picture, then `npx vitest run src/lib/explore`.
