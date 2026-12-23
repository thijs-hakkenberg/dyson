#!/usr/bin/env node
/**
 * Which re-assessment rounds applied the decision frameworks, for the methodology pages.
 *
 *   node scripts/build-critique-rounds.js           # write src/lib/data/critique-rounds.json
 *   node scripts/build-critique-rounds.js --check   # exit 1 if it is out of date
 *
 * Reads the frontmatter of reconciliation/<phase>/round-N/reconciliation/*.md in dyson-research. The page
 * compares the recorded framework hash with the current text itself, so an edit there needs no rebuild.
 */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, at } from './lib/research.js';

const OUT = path.join(ROOT, 'src/lib/data/critique-rounds.json');
const ls = (p) => (fs.existsSync(at(p)) ? fs.readdirSync(at(p)).sort() : []);
const files = {};
for (const phase of ls('reconciliation').filter((p) => p.startsWith('phase-')))
	for (const round of ls(`reconciliation/${phase}`).filter((r) => r.startsWith('round-'))) {
		const dir = `reconciliation/${phase}/${round}/reconciliation`;
		for (const f of ls(dir).filter((f) => f.endsWith('.md'))) {
			const head = fs.readFileSync(at(`${dir}/${f}`), 'utf8').match(/^---\n[\s\S]*?\n---/)?.[0];
			if (head && /^framework:/m.test(head)) files[`/${dir}/${f}`] = head;
		}
	}
const text = JSON.stringify(files, null, 1) + '\n';
if (process.argv.includes('--check')) {
	if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== text) {
		console.error('src/lib/data/critique-rounds.json is out of date: run node scripts/build-critique-rounds.js');
		process.exit(1);
	}
} else {
	fs.writeFileSync(OUT, text);
	console.log(`${Object.keys(files).length} reconciliations`);
}
