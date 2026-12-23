# Roles

Agents are who does the work, each with a fresh view. Skills are how it is done; they also work without the agent, in
any session. The skills load by themselves when a request fits.

| Agent | Skills | Ask for |
|---|---|---|
| `project-manager` | project-manager | status, next steps, findings, plan and register |
| `literature-researcher` | literature-research | what is known, whether something is new, a source for an assumed value |
| `simulation-engineer` | simulation-study | an open question answered with a model: design, run and analysis |
| `systems-engineer` | design-spec, model-panel | sizes, budgets, interfaces and gaps in the BOM; 3D models; panel rounds |
| `paper-writer` | paper-writing | a paper drafted, revised or judged for readiness |
| `reviewer` | claim-review, content-coherence | a result reproduced or attacked; the whole site checked for consistency |
| `web-editor` | weblog, content-coherence | posts, corrections, planning the weblog |
| `film-maker` | film | films, scenes, stills |

Examples: "use the simulation-engineer agent on rq-1-20", "have the reviewer check Paper 01", or just "check whether the
site still agrees with itself".

## How work moves

```
question → literature-researcher → simulation-engineer → reviewer → project-manager → web-editor, paper-writer, film-maker
              (sourced inputs)        (range, limits)      (verdict)   (plan, register)        (only what held)
```

1. **The maker never approves.** The reviewer cannot edit files, so it reports instead of repairing.
2. **A result travels with its range, its assumed inputs and the command that makes it.**
3. **The project manager owns the register.** Other roles report findings; the project manager gives them an action.
4. **Only the owner** decides about money, authors and partners, accepts BOM changes, merges, publishes and sends.
5. **The model panel is a method, not a role.** It proposes; it does not prove.

Research goes to the dyson-research repository, everything the site shows stays here.

## Considered, and left out for now

| Role | Why not yet | When it makes sense |
|---|---|---|
| Outreach and partnerships | No legal entity, no funds, and the papers are not ready to show | After one paper has passed the reviewer |
| Experiment planner | Nobody to run a test. The simulation engineer names the measurement that matters most | A lab or partner shows interest |
| Legal, funding and governance | Owner's decisions; a wrong answer costs more than no answer | An entity is being founded |
| Community manager | No outside contributors yet | The first ones arrive |
| Site developer and release manager | Ordinary work in this repository, covered by `CLAUDE.md`, tests and the commit hook | The site gets a back end or more developers |
| Data archivist | Part of the simulation and paper skills | First DOI |
