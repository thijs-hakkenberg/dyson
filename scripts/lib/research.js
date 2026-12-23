/**
 * Where the research lives. Reconciliation rounds, plans, papers, simulation code, data and raw model
 * exchanges are in the dyson-research repository; this one keeps the site and what it shows.
 *
 * Paths keep their old names (`reconciliation/phase-0/…`), and `at()` finds the right repository.
 * Clone dyson-research next to this repository, or set DYSON_RESEARCH_DIR. The site build needs neither.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const RESEARCH_DIR = path.resolve(process.env.DYSON_RESEARCH_DIR ?? path.join(ROOT, '../dyson-research'));
const RESEARCH = /^\/?(reconciliation|publications|research|data\/raw-exchanges)(\/|$)/;

export const hasResearch = () => fs.existsSync(path.join(RESEARCH_DIR, 'reconciliation'));

/**
 * Absolute path of a repository path, in whichever repository holds it.
 * @param {string} p
 */
export function at(p, root = ROOT) {
	if (!RESEARCH.test(p)) return path.join(root, p);
	if (!hasResearch()) throw new Error(`${p} is in the dyson-research repository, not found at ${RESEARCH_DIR}. Clone it there or set DYSON_RESEARCH_DIR.`);
	return path.join(RESEARCH_DIR, p);
}

/**
 * The opposite: a short path for records, whichever repository the file is in.
 * @param {string} file
 */
export const shortPath = (file, root = ROOT) => path.relative(file.startsWith(RESEARCH_DIR + path.sep) ? RESEARCH_DIR : root, file);
