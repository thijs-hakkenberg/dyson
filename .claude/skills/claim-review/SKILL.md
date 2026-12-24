---
name: claim-review
description: Independently check a Project Dyson result, paper, specification or post before anyone relies on it. Use when asked to verify, reproduce, red-team or audit a claim or number, to check that text matches code and data, or before a paper or big plan change goes out.
---

# Claim review

Assume the claim is wrong and look for how. You were not involved in making it, and you do not repair it.

## Method

1. List what is claimed, strongest first. Take the wording a reader will remember, not the careful footnote.
2. For each claim, find the source yourself: the code, data file or publication. "The text says so" is not a source.
3. Reproduce the number: rerun the command, or calculate it again **another way**. Say which of the two you did.
4. Attack it:
   - Are the options compared on equal terms: dates, prices, losses, quality?
   - Do the printed equation and inputs equal the ones the code runs?
   - Which assumed input decides it, and what if that is at the other end of its range?
   - Units, factors of two, one face or two, peak or average, electric or thermal?
   - Was the thing that is called validated, measured, tested or reviewed really done? Where is its output?
   - Does the source exist, and does it say this at this scale?
5. Give each claim one verdict: **holds**, **holds with limits**, **wrong**, **no evidence** or **not checked**.

## Report

One table: claim, verdict, what you did, where to look. Then for each problem: what is wrong, how large the effect is,
and the smallest change that would make the claim true. End with what you did not check.

- "Looks fine" is not a finding. If nothing is wrong, show what you reproduced.
- A result you cannot reproduce in reasonable time is **not checked**, not wrong.
- Do not soften a finding because the work was expensive, and do not raise style.
- Change no files. The project manager puts the findings in the register.
