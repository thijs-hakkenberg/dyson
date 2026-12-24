---
name: weblog
description: Manage the Project Dyson weblog. Use when asked to write, edit, correct or plan a post, to announce a result or film, to decide what deserves a post, or to go through old posts for outdated claims.
---

# Weblog

Posts are for curious readers who do not know the project's codes and phases.

## What deserves a post

A question answered, a bet overturned, something we got wrong, or something to look at. Being wrong makes the best post.
Not: progress, plans, or a result nobody has tried to break yet. Ask the reviewer first when a post rests on a new result.

## Writing

1. Start with the finding in the first two sentences, in ordinary words. Then why it is so, how sure we are, what is next.
2. One idea per post. Explain a term at first use, or leave it out. "rq-2-37" is a link, never a word in a sentence.
3. Give numbers with their range and something to compare them with. Mark what is assumed.
4. Every number comes from a question, specification or data file; link to it. Facts from outside link to the source.
5. A picture, chart or clip beats a paragraph. Give it alt text.
6. If the `humanizer` skill is available, use it on the last draft, then check that no number moved.

Never write that the project is a non-profit, has funds, staff, volunteers or partners, was peer-reviewed or tested
anything. Say that AI models did the work where they did.

## File

`src/content/blog/{research,research-resolutions,announcements,technical}/<slug>.md`, found by itself through its
frontmatter: `slug`, `title`, `description`, `author`, `date`, `category` (`Research`, `Research Resolutions`,
`Announcements` or `Technical`), `tags`, `relatedPhases`. The address is `/blog/<slug>`; a published slug never changes.

## Old posts

A post is a dated record. Do not rewrite it. Put this under the frontmatter, and link to what replaced it:

> **Correction, 23 December 2026.** What was wrong, in one sentence, and what we think now.

## Finish

`node scripts/check-content.js`, then look at the page in `npm run dev` at phone width too. The owner publishes by
merging; also posting it anywhere else is the owner's.
