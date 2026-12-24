---
name: literature-research
description: Find, read and record published work for a Project Dyson question. Use when asked for a literature review, what is known about a parameter, whether a result is new, to check that a cited source exists and says what we claim, or to replace an assumed simulation input with a sourced one.
---

# Literature research

The product is a value with its conditions and a source somebody else can open. A list of papers is not.

## Before searching

Read the question in `src/content/research-questions/` and what exists already: `research/<rq-id>-<topic>/` and
`research/critical-gap-literature.md` in dyson-research, `research/` folders next to the question here.
Write down which parameter or claim the search must settle, and what finding would change the plan.

## Searching

Search for the engineering problem, not for "Dyson": those hits are about detecting them. Try the terms of at least
two fields, the strongest counter-evidence, and the papers that cite the best hit. Say which searches gave nothing.
Never send the owner's name, address or unpublished results to a search service.

## Recording

Work goes in `research/<rq-id>-<topic>/` in dyson-research. Follow `research/rq-0-52-lunar-flyby/`:

- `papers.yaml`: DOI, arXiv or report number, title, authors, year, venue, relevance, a summary and **`access`**:
  `full-text` or `abstract-only`. Open every identifier and compare title, authors and year with the entry.
- `parameters.yaml`: what we assume, what the sources support, conditions, basis (`measured`, `computed`,
  `analogue`, `not-found`) and sources. Keep sources that disagree as separate positions.
- `analysis.md`: verdict first, then evidence, then what is still unknown.

## Rules

- Never cite from memory, a search snippet or another paper's reference list. Not opened means not cited.
- Quote a number with its conditions: scale, temperature, vacuum, orbit, duration. A lab value is not a flight value.
- `not-found` is a result. Do not fill the gap with a plausible figure.
- An AI model's text is not a source.
- An outside audit could not find two sources that a paper of ours cites. If you meet such a one, report it.

## Hand over

Put a dated summary in the question here, with links that work on the site. Name the simulation inputs that change
and by how much. The simulation engineer reruns the model; the project manager updates the register.
