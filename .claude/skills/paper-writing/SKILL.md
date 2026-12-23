---
name: paper-writing
description: Write or revise a Project Dyson paper. Use when asked to draft, restructure, revise or prepare a manuscript for submission, respond to a review, update a paper after a simulation changed, or judge whether a paper is ready.
---

# Paper writing

Papers live in dyson-research, `publications/drafts/<NN-slug>/`. Read `publications/drafts/STATUS.md` first: it says
what is wrong with each one today.

## Is there a paper?

One claim that is new, matters to somebody outside this project and has survived the literature researcher's search
for prior work. If not, a question page or a post is the right form.

## Writing

1. Write the claim in one sentence, then the table or figure that proves it, then the paper around that.
2. Keep `claims.md` beside the manuscript: every number in the text, the file and field it comes from, and the command
   that makes it. A number without a row does not go in.
3. Printed equations, inputs and options are the ones the code runs. Read the code while writing the method.
4. Limits go in the abstract if they change how the result is read.
5. Every reference comes from a `papers.yaml` entry that was opened.
6. New version: copy to the next letter, leave the old file, add a line to the changelog of that paper.

Build with `tectonic` or `latexmk -pdf` and look at the pages, not only at the log.

## AI review

`scripts/run-peer-review.js` in dyson-research asks a model panel, on the owner's other machine. It finds unclear
text and missing arguments. **Its score is not evidence.** For Paper 02 one model praised the NS-3 validation while another
saw placeholder results in it; there was no output, and it stayed in. So follow up every factual objection, also a
lone one, before looking at any score. Call it "AI review", never "peer review".

The owner's own `/revise` command automates such rounds. It commits and calls outside models, so only the owner starts it.

## Ready means

- the reviewer reproduced every row of `claims.md` from a clean checkout;
- all references were opened and match;
- nothing is called validated without independent output in the repository;
- AI use, funding (none) and the absence of outside review are stated;
- `STATUS.md` and `src/content/publications/index.yaml` agree with all that.

Submitting, posting a preprint, making a DOI and naming authors are the owner's to do.
