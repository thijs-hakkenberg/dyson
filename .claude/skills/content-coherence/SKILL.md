---
name: content-coherence
description: Check that Project Dyson's website, plan, specifications, questions, posts, papers and films tell the same story. Use when asked whether content is consistent, after a number or decision changed, before a release, or to look for stale, contradictory or unsupported statements.
---

# Content coherence

## Scripts first

Run side by side; each covers something else:

| Command | Finds |
|---|---|
| `node scripts/check-content.js` | broken links, missing references, frontmatter, wording that claims outside review |
| `node scripts/check-stale-narratives.js` | statements the Phase 0 re-assessment replaced |
| `node scripts/pm-status.js --check` | register, questions, plan and roadmap that disagree |
| `node scripts/build-bom-data.js --check` | BOM figures that differ from their source |

## Then read

Choose five to ten facts a visitor would repeat: power delivered, number and size of collectors, cost, dates, who runs
this, what is proven. Follow each through the home page, plan, BOM item, question, posts, `static/content/CHANGELOG.md`,
the explorer notes and `film/PHASING.md`. Search for both the number and the words ("half a terawatt", "0.5 TW",
"500 GW") and for values derived from it.

Which text wins, in this order: owner decision, newest dated result in a question, consensus specification, summary
page, post or film.

## What a difference means

- **Stale**: one was replaced. The summary must change; a post gets a dated correction.
- **Different question**: gross and delivered power, one collector and the fleet. Say which it is, in both places.
- **Models disagree**: leave it. That is data, and so are specifications and deliberations.
- **Real contradiction** with no winner: a new CI entry in `src/lib/explore/CONSENSUS-ISSUES.md`.

Report each with both places, both values and the kind. If the same kind keeps coming back, propose a rule for
`scripts/check-content.js` or `scripts/check-stale-narratives.js`, so nobody has to look for it again.
