---
name: simulation-study
description: Design, run and analyse a simulation for a Project Dyson question. Use when asked to answer an open question or trade-off with a model, extend or rerun a simulator, run a sensitivity or Monte Carlo study, validate a model, or explain what a simulation result does and does not show.
---

# Simulation study

A study ends with an answer that could have gone the other way, and says what would overturn it.

## 1. Design, before any code

Write in the question file, under a dated heading:
- the decision it informs and the result that would change that decision;
- the quantity to compute, and options compared on **equal terms**: same dates, prices, inputs and losses;
- inputs as ranges with a source each. No source: write `assumed`. Ask for literature on those that matter most;
- what is left out, and in which direction that pushes the answer;
- a hand calculation of the expected size of the answer.

Look first for a model to extend: `publications/scripts/` in dyson-research, `src/lib/services/simulation/` for the
ones that run on the site. The open list is the newest ROADMAP file in `reconciliation/`.

## 2. Build

In dyson-research, `publications/scripts/`. `publications/scripts/earth_power_options.py` is the pattern:
- `name_model.py` holds pure functions and one input table with sources; `run_name.py` writes
  `publications/data/<topic>/results.json`; `tests/test_name.py` tests it;
- fixed seeds; the same random draws for every option, so differences are not noise;
- tests against a hand calculation, a published case, a limit (zero, very large) and conservation of mass or energy.

## 3. Run

Start small and time it. Aim for about a minute; split longer studies into independent parts, and leave cores free.
Show that the answer is stable: twice the samples or half the step must not change the conclusion.

## 4. Analyse

- Report medians with P10-P90, never a bare number. Say how often each option wins.
- Rank the inputs by influence. If an `assumed` one decides the outcome, the result is a reason to measure it.
- Try to break the result: change the most doubtful assumption, use a second method, look for the setting where the
  other option wins.
- Compare with the hand calculation and explain a difference.

## Words

"Validated" needs independent data or an independent code that was really run, with its output in the repository. The
same formula programmed twice is "consistent", nothing more. Say "screening model" when it is one.

## Hand over

Save the results file and the command that makes it. Write the short answer, table, limits and what it changes in the
question. Then the project manager follows the number through the plan, and the reviewer tries to reproduce it.
