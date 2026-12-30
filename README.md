# Project Dyson

An independent, unfunded open project planning the construction of a Dyson swarm - a megastructure composed of thousands to millions of orbiting solar collectors that would catch part of the Sun's light.

## Overview

Project Dyson is an open-source planning platform that aggregates technical specifications from multiple AI models (Claude, Gemini, GPT) to develop consensus engineering approaches for the construction of a Dyson swarm. The project breaks down this massive undertaking into phased bill-of-materials (BOM) items with detailed specifications, cost estimates, and technical analyses.

### Phases

- **Phase 0: Space Resource Processing** - research, scouts and a test flight (0A); production at an asteroid only if it passes a gate (0B)
- **Phase 1: Initial Swarm Deployment** - the first 1,000 solar collectors
- **Phase 2: Swarm Expansion** - 100,000 collectors, once somebody needs their power
- **Phase 3a and 3b: Matrioshka Brain and Stellar Engine** - concepts, no engineering plan

Where the project stands and what comes next: [project-dyson.pages.dev/status](https://project-dyson.pages.dev/status).

## Directory structure

```
src/
├── routes/                 # pages; /status is written in src/content/status.yaml
├── content/                # bundled at build: questions, posts, publications, validations, status
└── lib/
    ├── services/           # plan, parts lists, gates; simulation/ holds the simulators
    ├── explore/            # the 3D explorer, and CONSENSUS-ISSUES.md
    └── components/
static/content/bom-specs/   # specifications per model and the consensus, per phase and item
scripts/                    # model panel, parts list, checks (pm-status, check-content)
film/                       # the films, see film/README.md
SITE-UPDATES.md             # what the site still has to change
terraform/                  # Cloudflare Pages
```

## Research

Papers, simulation code, data, model rounds, plan and roadmap are in [dyson-research](https://github.com/thijs-hakkenberg/dyson-research). Clone it next to this repository to use the scripts that need it; the site builds without it.

## BOM Specification Workflow

The project uses a multi-model consensus approach for technical specifications:

### 1. Generate LLM Specifications

Each BOM item gets specifications from 3 different LLMs:

```bash
# Set your Databricks API token
export DATABRICKS_TOKEN=your_token_here

# Generate specs for a single item
node scripts/query-bom-specs.js --phase=phase-1 --item=collector-units

# Generate specs for all items in a phase
node scripts/query-bom-specs.js --phase=phase-1

# Generate for a specific model only
node scripts/query-bom-specs.js --phase=phase-1 --model=claude-opus-4-5
```

**Output:** one file per model of the chosen panel (`--panel=feb|may|oct|latest`), for example `claude-opus-4-5.md`, in `static/content/bom-specs/<phase>/<item>/`

### 2. Generate Consensus Documents

After all LLM specs exist, synthesize them into consensus:

```bash
node scripts/query-bom-specs.js --phase=phase-1 --consensus-only
```

**Output:** Creates `consensus.md` and `divergent-views.yaml` for each item

### 3. Update Cost Data

Extract consensus cost estimates and update:
- Phase 0: `reconciliation/phase-0/bom-numbers.yaml` in dyson-research, then `node scripts/build-bom-data.js`
- Other phases: `src/lib/services/bom/bom-data.ts` - Phase BOM metadata
- `src/lib/services/content.ts` - Full phase definitions with costs

## Development

### Prerequisites

- Node.js 22 or later (`.node-version`)
- npm

### Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type checking
npm run check

# Tests, and the same checks as on GitHub
npm run test:run
node scripts/pm-status.js --check

# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Variables

Create a `.env` file:

```
DATABRICKS_TOKEN=your_databricks_api_token
DATABRICKS_WORKSPACE=https://your-workspace.azuredatabricks.net
```

## Deployment

The project deploys to Cloudflare Pages via Terraform:

```bash
cd terraform
terraform init
terraform apply
```

See `terraform/` directory for configuration details.

Builds require **Node 22+** (`.node-version`; `NODE_VERSION=22` in the Pages project).

## Immersive Explorer

`/explore` is a 3D (Threlte/three.js) view of the project: true-scale orrery with
the phase timeline, BOM Workbench, Research Nebula, Gate Tunnel, network,
logistics, risk and deliberation lenses, and narrated tours. Code lives in
`src/lib/explore/`; see `src/lib/explore/TODO.md` for the roadmap and
`src/lib/explore/CONSENSUS-ISSUES.md` for spec inconsistencies found while
building it.

## Content Files

### Specification Files (`static/content/bom-specs/`)

Each BOM item directory contains:

| File | Description |
|------|-------------|
| `<model>.md` | Proposal of one model, for example `gemini-3-pro.md` |
| `proposal.md` | Provisional item that no panel has specified yet |
| `consensus.md` | Synthesized specification with key agreements |
| `divergent-views.yaml` | Structured data on model disagreements |

### Frontmatter Schema

```yaml
---
bomId: "bom-1-1"
itemName: "Solar Collector Units"
itemSlug: "collector-units"
modelId: "claude-opus-4-5"  # or "consensus"
modelName: "Claude Opus 4.5"
generated: "2026-02-01"
phase: "phase-1"
type: "consensus"  # only for consensus.md
---
```

## License

[MIT](LICENSE). The project has no funding and no legal entity yet.

## Contributing

This is a research project exploring the technical feasibility of megastructure construction. Contributions to specifications, cost analysis, and technical review are welcome.
