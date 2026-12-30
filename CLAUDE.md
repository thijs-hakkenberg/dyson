# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Project Dyson is an independent, unfunded Dyson swarm construction planning platform using a **multi-model consensus approach**: independent LLM proposals (Claude, Gemini, GPT) are synthesized into engineering specifications, with disagreements preserved as machine-readable divergent views.

## Build & Test Commands

```bash
npm run dev          # Dev server (typically localhost:5173 or 5174)
npm run check        # Svelte + TypeScript checking
npm run build        # Production build (Cloudflare Pages static adapter)
npm run test:run     # Run all Vitest tests (about 3,100 tests, a few seconds)

# Python tests: in the dyson-research repository
cd ../dyson-research/publications/scripts && source .venv/bin/activate
pytest -m "not slow" --tb=short -n auto
```

**Pre-commit hook** runs the TypeScript tests here and the fast Python tests in dyson-research; its source is `scripts/hooks/pre-commit`. Commits are blocked on test failure.

## Environment Variables

Stored in `.env` at project root. Required for LLM-calling scripts:
```bash
DATABRICKS_TOKEN=dapi...
DATABRICKS_WORKSPACE=https://adb-XXXX.XX.azuredatabricks.net
```

For background shell commands, use `export $(cat .env | xargs) &&` prefix (not `source .env`, which doesn't propagate to background processes).

## Two repositories

Research lives in [`dyson-research`](https://github.com/thijs-hakkenberg/dyson-research), cloned next to this one (`../dyson-research`, or set `DYSON_RESEARCH_DIR`). This repository holds the site and the content it shows.

| Here | In dyson-research |
|------|-------------------|
| Site, explorer, films, in-browser simulators | `publications/`: papers, Python simulation code, data |
| `src/content/`: questions, answers, deliberations the site renders | `reconciliation/`: findings, model rounds, plan, roadmap, register, decisions |
| `static/content/bom-specs/`: specs the site fetches | `data/raw-exchanges/`: raw model requests and responses |
| Scripts that call models or build site data | `research/`: literature; `scripts/`: paper review, simulator training data |

Paths such as `reconciliation/...` and `publications/...` below mean that repository. Scripts find it through `scripts/lib/research.js`. The site build and CI do not need it; tests that compare generated data with its source are skipped without it. New research goes there on a branch `sync/<yyyy-mm>-<topic>`.

## Architecture

**Framework:** SvelteKit 2 + TypeScript + Tailwind CSS. Static site deployed to Cloudflare Pages.

### Content Split: Bundled vs Runtime

- `src/content/` — Bundled at build time via Vite imports (research questions, blog posts, validations, org registry)
- `static/content/` — Fetched at runtime as static files (BOM specs, consensus docs, blueprint SVGs)

### Key Service Files

| File | Role |
|------|------|
| `src/lib/services/content.ts` | Phase definitions, BOM details, timelines |
| `src/lib/services/bom/bom-data.ts` | BOM item metadata (slug, name, quantity, cost) |
| `src/lib/services/critical-path.ts` | Phase 0 research questions with status, dependencies, thread assignments |
| `src/lib/services/trl-assessment.ts` | 26 TRL assessments with current/target levels and risk ratings |
| `src/lib/services/decision-gates.ts` | Gate milestones and readiness criteria |
| `src/lib/services/bom-specs.ts` | Fetches/parses markdown specs from `static/content/bom-specs/` |

**Keep `bom-data.ts` and `content.ts` in sync** — they contain overlapping BOM data for different purposes. Phase 0 is generated: edit `reconciliation/phase-0/bom-numbers.yaml` (numbers) or `bom-structure.yaml` (items), then `node scripts/build-bom-data.js`; both files map from `src/lib/services/phase-0-bom.ts`.

### Research Questions

191 questions in `src/content/research-questions/<phase>/`. Each RQ has:
- `rq-0-XX-slug.md` — Frontmatter with questionId, slug, questionType, status
- `rq-0-XX-slug/` directory (if literature or discussion exists):
  - `research/arxiv-papers.yaml` + `research/analysis.md` — Literature review
  - `discussion.yaml` — Multi-model discussion metadata
  - `round-N/*.md` — Per-model per-round responses
  - `conclusion.md` — Final synthesis
  - `round-N/votes.yaml` — Voting records

Status values in `critical-path.ts`: `'open'`, `'investigating'`, `'answered'`

### Simulation Modules

`src/lib/services/simulation/` contains the Monte Carlo simulators that run in the browser (TypeScript), most with a `__tests__/` dir. Simulators found wrong are removed, not kept with a warning: their pages show the results that replace them (`src/lib/services/replaced-simulators.ts`), and `publications/scripts/RETIRED-SIMULATORS.md` in dyson-research lists them with the last commit that holds the code.

`publications/scripts/` contains Python simulation code for papers:
- `isru_model.py` + `isru_mc.py` — Paper 01 ISRU economics
- `water_extraction_model.py` + `water_extraction_mc.py` — Paper 05 water source comparison
- Tests in `publications/scripts/tests/`
- Python venv at `publications/scripts/.venv`

### Publications

`publications/drafts/` contains LaTeX papers with versioned drafts (e.g., `03-multi-model-ai-consensus-m.tex`) and `reviews/version-X/` directories with AI peer review markdown per model.

`publications/handover/` contains structured literature handover files for external researchers.

`publications/data/` contains experimental data (controlled baselines, repeated trials, winner-hidden ablation).

## Key Scripts

```bash
# Generate BOM specs from LLMs
node scripts/query-bom-specs.js --phase=phase-0 --item=item-slug
node scripts/query-bom-specs.js --phase=phase-0 --item=item-slug --consensus-only
node scripts/query-bom-specs.js --phase=phase-0 --divergent-only   # rebuild divergent-views.yaml from consensus.md (no API)
node scripts/build-critique-rounds.js [--check]                     # methodology page: which rounds used the frameworks
node scripts/build-bom-data.js [--check]                           # Phase 0 BOM JSON from bom-structure + bom-numbers

node scripts/build-blueprints.js [--only=bom-0-4] [--check]          # Blueprint SVGs from the explorer's 3D designs

# Run multi-model deliberation
node scripts/run-discussion.js --question=<slug> --auto [--hidden-winner]

# Run AI review on a paper (in dyson-research)
node scripts/run-peer-review.js --paper=<NN> --version=<v> --model=<model-id>

# Re-assess a phase's BOM against reconciliation/<phase>/findings.yaml (see reconciliation/README.md)
node scripts/run-reassessment.js --phase=phase-0 --panel=may [--dry-run]
node scripts/run-reassessment.js --phase=phase-0 --synthesize
# Critique round: --round=2 --prior-round=1 applies src/content/methodology/decision-frameworks.md

# TRL re-baseline (reconciliation/phase-0/trl/WORKPACKAGE.md): inventory → assess → gates
node scripts/run-trl-assessment.js --phase=phase-0 --step=inventory --panel=latest [--dry-run]
node scripts/check-stale-narratives.js [--wp=A|B]   # superseded claims on live pages

# Model panels for discussions/specs/re-assessment: --panel=feb|may|oct|latest or --models=a,b,c
# (shared registry: scripts/lib/llm.js; --list-models, --discover)

# Run controlled baselines for Paper 03
node publications/scripts/run_controlled_baselines.cjs [--exp=1] [--exp=2]
```

All LLM-calling scripts require `DATABRICKS_TOKEN` and `DATABRICKS_WORKSPACE` environment variables.

## Project management

`/project-manager` (`.claude/skills/project-manager/SKILL.md`) and the agent of the same name keep findings, plan, roadmap and questions consistent. Every open consensus issue and finding has an entry in `reconciliation/REGISTER.yaml`. `node scripts/pm-status.js` shows the state; `--check` fails on contradictions, and the same audit runs in Vitest on every commit. The public `/status` page is `src/content/status.yaml`: the audit fails when an action that is not done is missing there, or a finished one is still listed. Merge dyson-research first, then the site. What the site still has to change: `SITE-UPDATES.md`. Owner decisions: `reconciliation/DECISIONS.md`. Provisional BOM items: `src/lib/services/provisional-bom.ts`.

## Roles

Agents and skills for the project's recurring work are in `.claude/`; [`.claude/ROLES.md`](.claude/ROLES.md) says who does what
and how work passes between them. One rule holds for all: whoever makes a result does not approve it. `node scripts/check-content.js`
finds broken links, missing references and roles that point at missing files; it also runs in the tests.

## Content Conventions

### BOM Specs (`static/content/bom-specs/`)

Each BOM item has a directory with per-model markdown specs + `consensus.md` + `divergent-views.yaml` + optional `blueprint.svg`.

LLM spec filenames: `claude-opus-4-5.md`, `claude-opus-4-6.md`, `gemini-3-pro.md`, `gpt-5-2.md`

### Blog Posts (`src/content/blog/`)

Three categories: `research/`, `research-resolutions/`, `announcements/`. Auto-discovered from frontmatter. Blog routing uses flat slugs: `/blog/[slug]` (not category-based paths).

### Frontmatter Schema

All markdown content requires YAML frontmatter. BOM specs need `bomId`, `itemSlug`, `phase`, `modelId`. Blog posts need `slug`, `title`, `date`, `category`, `tags`.

### BOM ID Format

`bom-{phase}-{sequence}` — e.g., `bom-0-1` (Phase 0, item 1), `bom-1-3` (Phase 1, item 3).

### Validation Claims (`src/content/validations/index.yaml`)

Tracks empirical validation of LLM predictions. Each claim has status (`validated`, `partially-validated`, `outdated`), confidence score, and linked RQs.

## Multi-Model Consensus Workflow

1. LLM provides free-form technical proposal with specs, diagrams, costs, risks
2. Consensus synthesis identifies agreements, divergent views, open questions
3. Divergent views preserved in structured YAML with model attribution
4. Research questions drive deliberations when deeper analysis needed
5. Deliberation conclusions update `critical-path.ts` status and may create validation claims

**Preserve divergent views** — don't try to "resolve" disagreements between models. They inform future decision-making.

## Peer Review Script Configuration

Papers must be registered in `scripts/run-peer-review.js` (dyson-research) under `PAPER_CONFIGS` with slug, directory, system prompt, expertise, and attention items. Currently configured: papers 01, 02, 03, 04, 05.
