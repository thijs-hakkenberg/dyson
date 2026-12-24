#!/usr/bin/env node
// @ts-nocheck
/**
 * Content check: what a script can say about whether the site agrees with itself.
 *
 *   node scripts/check-content.js            # report; exit 1 on an error
 *   node scripts/check-content.js --quiet    # errors only
 *
 * Errors: broken internal links, duplicate slugs and ids, references to questions, BOM items or posts that do not
 * exist, incomplete blog frontmatter, agents and skills that point at missing files.
 * Warnings: wording that claims outside review or validation, for a person or agent to judge.
 *
 * Superseded numbers are the job of check-stale-narratives.js; register and plan, of pm-status.js.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import yaml from 'js-yaml';
import { RESEARCH_DIR, hasResearch } from './lib/research.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CATEGORIES = ['Announcements', 'Research', 'Research Resolutions', 'Technical'];

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const walk = (dir, ext) =>
	fs.existsSync(path.join(ROOT, dir))
		? fs.readdirSync(path.join(ROOT, dir), { recursive: true }).map(String).filter((f) => ext.some((e) => f.endsWith(e))).map((f) => path.join(dir, f))
		: [];
const front = (text) => {
	const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	return m ? (yaml.load(m[1]) ?? {}) : null;
};

/** Everything a link or reference may point at */
export function load() {
	const docs = (files) => files.map((file) => { const text = read(file); return { file, text, meta: front(text) }; });
	const posts = docs(walk('src/content/blog', ['.md']));
	const questions = docs(walk('src/content/research-questions', ['.md']).filter((f) => /phase-[^/]+\/rq-[^/]+\.md$/.test(f)));
	const bom = Object.fromEntries([...read('src/lib/services/bom/bom-data.ts').matchAll(/'(bom-[0-9ab]+-\d+)':\s*'([a-z0-9-]+)'/g)].map((m) => [m[1], m[2]]));
	for (const m of read('src/lib/services/provisional-bom.ts').matchAll(/id: '(bom-[0-9ab]+-\d+)',\s*name: [^\n]+\s*slug: '([a-z0-9-]+)'/g)) bom[m[1]] = m[2];
	const pages = walk('src/routes', ['+page.svelte']).map((f) => '/' + path.dirname(path.relative('src/routes', f)).replace(/^\.$/, ''));
	const agents = docs(walk('.claude/agents', ['.md']));
	const skills = docs(walk('.claude/skills', ['SKILL.md']));
	const publications = yaml.load(read('src/content/publications/index.yaml')).publications;
	const linked = [
		...posts, ...questions,
		...docs(walk('src/content/research-questions', ['conclusion.md', 'analysis.md'])),
		...docs(walk('static/content', ['.md'])),
		...walk('src/routes', ['.svelte']).concat(walk('src/lib', ['.svelte'])).map((file) => ({ file, text: read(file) }))
	];
	return { posts, questions, bom, pages, agents, skills, publications, linked };
}

/** Does the site serve this path? Dynamic parts are checked where we know the valid values. */
export function resolves(link, d) {
	const p = link.replace(/[?#].*$/, '').replace(/\/$/, '') || '/';
	if (d.pages.includes(p)) return true;
	if (/^\/(content|explore)\//.test(p) && fs.existsSync(path.join(ROOT, 'static', p))) return true;
	const known = {
		'/blog/[slug]': (s) => d.posts.some((x) => x.meta?.slug === s),
		'/questions/[slug]': (s) => d.questions.some((x) => x.meta?.slug === s),
		'/plan/[phase]': (s) => /^phase-(0|1|2|3a|3b)$/.test(s),
		'/plan/[phase]/bom/[item]': (_, s) => Object.values(d.bom).includes(s)
	};
	return d.pages.filter((r) => r.includes('[')).some((r) => {
		const m = p.match(new RegExp('^' + r.replace(/\[[^\]]+\]/g, '([^/]+)') + '$'));
		return m && (known[r]?.(...m.slice(1)) ?? true);
	});
}

const CLAIMS = [
	[/\bpeer[- ]reviewed (?:paper|publication|manuscript)\b/i, 'the papers were reviewed by AI models only'],
	[/\b(?:NS-3[- ]validated|validated (?:with|by|against|via|in) NS-3|(?:independent )?NS-3 validation)\b/i, 'no NS-3 output exists'],
	[/\bexperimentally validated\b|\bflight[- ]proven by\b/i, 'the project has run no experiments'],
	[/\bnon-?profit\b/i, 'there is no legal entity']
];

export function audit(d) {
	const errors = [], warnings = [], err = (file, m) => errors.push(`${file}: ${m}`);
	const unique = (list, key) => { const seen = new Map(); for (const x of list) { const v = x.meta?.[key]; if (v && seen.has(v)) err(x.file, `${key} "${v}" is also used by ${seen.get(v)}`); else if (v) seen.set(v, x.file); } return seen; };

	unique(d.posts, 'slug');
	for (const { file, meta } of d.posts) {
		for (const k of ['slug', 'title', 'description', 'date', 'category', 'tags']) if (!meta?.[k]) err(file, `no ${k} in the frontmatter`);
		if (meta?.category && !CATEGORIES.includes(meta.category)) err(file, `unknown category "${meta.category}"`);
		if (meta?.date && Number.isNaN(Date.parse(meta.date))) err(file, `date "${meta.date}" cannot be read`);
	}

	unique(d.questions, 'slug');
	const ids = unique(d.questions, 'questionId'), items = new Set(Object.keys(d.bom));
	for (const { file, meta } of d.questions) {
		for (const r of meta?.relatedResearchQuestions ?? []) if (/^rq-/.test(r) && !ids.has(r)) err(file, `related question ${r} does not exist`);
		for (const r of [...(meta?.relatedBOMItems ?? []), meta?.sourceBOMItemId]) if (/^bom-/.test(r ?? '') && !items.has(r)) err(file, `BOM item ${r} does not exist`);
		const slug = d.bom[meta?.sourceBOMItemId];
		if (slug && meta.sourceBOMItemSlug !== slug) err(file, `sourceBOMItemSlug "${meta.sourceBOMItemSlug}" should be "${slug}"`);
	}
	for (const p of d.publications) if (p.blogSlug && !resolves(`/blog/${p.blogSlug}`, d)) err('src/content/publications/index.yaml', `paper ${p.number}: post ${p.blogSlug} does not exist`);

	for (const { file, text } of d.linked) {
		const links = [...text.matchAll(/\]\((\/[^)\s]*)|href="(\/[^"{}]*)"/g)].map((m) => m[1] ?? m[2]);
		for (const l of new Set(links)) if (!l.startsWith('//') && !resolves(l, d)) err(file, `link to ${l} goes nowhere`);
		// what a model wrote is a record, and a dated correction has dealt with its old wording
		if (/^static\/content\/bom-specs\/|\/conclusion\.md$/.test(file) || /^> \*\*Correction/m.test(text)) continue;
		text.split('\n').forEach((line, i) => { for (const [re, why] of CLAIMS) if (re.test(line) && !/stale-ok|\bnot? (?:yet )?(?:been )?peer/i.test(line)) warnings.push(`${file}:${i + 1}: "${line.match(re)[0]}": ${why}`); });
	}

	const names = new Set(d.skills.map((s) => s.meta?.name));
	for (const s of d.skills) if (s.meta?.name !== path.basename(path.dirname(s.file))) err(s.file, 'name differs from its folder');
	for (const a of d.agents) {
		if (a.meta?.name !== path.basename(a.file, '.md')) err(a.file, 'name differs from its file');
		for (const s of a.meta?.skills ?? []) if (!names.has(s)) err(a.file, `skill ${s} does not exist`);
	}
	for (const { file, text, meta } of [...d.agents, ...d.skills]) {
		if (!meta?.description) err(file, 'no description');
		for (const [, ref] of text.matchAll(/`(?:node |python3? )?((?:src|static|scripts|film|reconciliation|publications|research|data|\.claude)\/[\w./-]+)[^`]*`/g)) {
			if (/NN|XX|YYYY|phase-N|^film\/out/.test(ref)) continue; // patterns, and output that is not in git
			const found = [ROOT, RESEARCH_DIR].some((r) => fs.existsSync(path.join(r, ref)));
			// film/ and the research folders can only be judged when they are there
			if (!found && (hasResearch() || /^(src|static|\.claude)\//.test(ref))) err(file, `refers to ${ref}, which does not exist`);
		}
	}
	return { errors, warnings };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
	const d = load(), { errors, warnings } = audit(d);
	if (!process.argv.includes('--quiet')) {
		console.log(`${d.posts.length} posts, ${d.questions.length} questions, ${d.linked.length} files with links, ${d.agents.length} agents, ${d.skills.length} skills`);
		for (const w of warnings) console.log(`  look at  ${w}`);
	}
	for (const e of errors) console.error(`  ERROR    ${e}`);
	console.log(errors.length ? `${errors.length} errors` : 'content agrees');
	process.exit(errors.length ? 1 : 0);
}
