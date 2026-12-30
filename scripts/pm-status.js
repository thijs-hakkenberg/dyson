#!/usr/bin/env node
// @ts-nocheck: plain script; the Vitest test imports it, which would otherwise type-check it
/**
 * Project status and consistency audit, for the project-manager role.
 *
 *   node scripts/pm-status.js            # overview, then errors and warnings
 *   node scripts/pm-status.js --check    # errors only; exit 1 if there are any
 *   node scripts/pm-status.js --json
 *
 * The register, plan and findings are in the dyson-research repository (see lib/research.js).
 * Reads files only. It never calls a model and never changes anything.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import yaml from 'js-yaml';
import { at as locate } from './lib/research.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ROUTES = ['edit', 'simulation', 'literature', 'panel', 'experiment', 'external'];
export const STATES = ['todo', 'doing', 'waiting', 'done'];
const NEEDS_RQ = ['simulation', 'literature', 'experiment'];
const STALE_DAYS = 30;

const day = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? ''));

/** Everything the audit looks at, read once. */
export function load(root = ROOT) {
	const read = (p) => fs.readFileSync(locate(p, root), 'utf8');
	const ls = (p) => (fs.existsSync(locate(p, root)) ? fs.readdirSync(locate(p, root)) : []);
	const R = 'src/content/research-questions';
	const questions = ls(R).flatMap((ph) =>
		ls(`${R}/${ph}`).filter((f) => /^rq-.*\.md$/.test(f)).map((f) => {
			const text = read(`${R}/${ph}/${f}`), end = text.indexOf('\n---', 3);
			const h = yaml.load(text.slice(3, end));
			return { id: h.questionId, status: h.status, type: h.questionType, priority: h.priority, title: h.title, body: text.slice(end + 4) };
		})
	);
	const issues = [...read('src/lib/explore/CONSENSUS-ISSUES.md').matchAll(/^### (CI-\d+) · (.*?) · (\w+)[^·\n]*$/gm)].map((m) => ({ id: m[1], title: m[2], status: m[3] }));
	const panels = ls('reconciliation').filter((p) => fs.existsSync(locate(`reconciliation/${p}/findings.yaml`, root))).map((p) => {
		const dir = `reconciliation/${p}/round-2/reconciliation`, answers = ls(dir).map((f) => read(`${dir}/${f}`)).join('\n');
		const F = yaml.load(read(`reconciliation/${p}/findings.yaml`));
		// settled: the panel's second round names the finding, so ones added later still need an action
		return { phase: p, items: Object.keys(F.items ?? {}), asks: !!F.phase_asks?.length, findings: (F.findings ?? []).map((f) => ({ id: f.id, title: f.title, severity: f.severity, items: f.items ?? [], settled: answers.includes(f.id) })) };
	});
	const findings = panels.flatMap((p) => p.findings);
	const cp = [...read('src/lib/services/critical-path.ts').matchAll(/questionId: '(rq-[\w-]+)'[\s\S]*?status: '(\w+)'/g)].map((m) => ({ id: m[1], status: m[2] }));
	const provisional = [...read('src/lib/services/provisional-bom.ts').matchAll(/id: '(bom-[\w-]+)'/g)].map((m) => m[1]);
	const roadmap = ls('reconciliation').filter((f) => /^ROADMAP-\d{4}-\d{2}\.md$/.test(f)).sort().at(-1);
	return {
		// What the site says comes next (/status); absent in a tree without the page
		statusIds: fs.existsSync(path.join(root, 'src/content/status.yaml')) ? yaml.load(read('src/content/status.yaml')).next.flatMap((g) => g.items.map((i) => i.id)).filter(Boolean) : null,
		root, questions, issues, panels, findings, criticalPath: cp, provisional, roadmap,
		roadmapText: roadmap ? read(`reconciliation/${roadmap}`) : '',
		actions: yaml.load(read('reconciliation/REGISTER.yaml')).actions ?? [],
		decisions: [...(read('reconciliation/DECISIONS.md') + read('reconciliation/phase-0/decisions.md')).matchAll(/^## (D-\d+)/gm)].map((m) => m[1])
	};
}

export function audit(d, today = new Date()) {
	const errors = [], warnings = [];
	const Q = new Map(d.questions.map((q) => [q.id, q])), A = new Map();
	const known = new Set(['DR', 'AUDIT', ...d.issues.map((i) => i.id), ...d.findings.map((f) => f.id), ...d.decisions]);
	for (const a of d.actions) {
		const at = `${a.id}:`;
		if (!/^A-\d{3}$/.test(a.id ?? '')) errors.push(`${a.id}: id must look like A-001`);
		if (A.has(a.id)) errors.push(`${at} id used twice`);
		A.set(a.id, a);
		if (!a.title) errors.push(`${at} no title`);
		if (!ROUTES.includes(a.route)) errors.push(`${at} unknown route "${a.route}"`);
		if (!STATES.includes(a.state)) errors.push(`${at} unknown state "${a.state}"`);
		if (!a.sources?.length) errors.push(`${at} no source finding`);
		for (const s of a.sources ?? []) if (!known.has(s)) errors.push(`${at} source ${s} does not exist`);
		if (NEEDS_RQ.includes(a.route) && !a.rq) errors.push(`${at} a ${a.route} action needs an rq`);
		for (const q of [a.rq ?? []].flat()) if (!Q.has(q)) errors.push(`${at} ${q} does not exist`);
		if (!/^\d{4}-\d{2}-\d{2}$/.test(day(a.updated))) errors.push(`${at} no updated date`);
		if (a.state === 'done') {
			if (!a.evidence?.length) errors.push(`${at} done without evidence`);
			for (const e of a.evidence ?? []) if (!fs.existsSync(locate(e.split('#')[0], d.root))) errors.push(`${at} evidence ${e} not found`);
		} else {
			if (!a.next) errors.push(`${at} no next step`);
			const age = (today - new Date(day(a.updated))) / 864e5;
			if (age > STALE_DAYS) warnings.push(`${at} no change for ${Math.floor(age)} days (${a.title})`);
		}
		if (a.state === 'waiting' && !a.waits_on) errors.push(`${at} waiting for nothing named`);
	}
	for (const a of d.actions) {
		if (!/^A-/.test(a.waits_on ?? '')) continue;
		if (!A.has(a.waits_on)) errors.push(`${a.id}: waits on ${a.waits_on}, which does not exist`);
		else if (a.state === 'waiting' && A.get(a.waits_on).state === 'done') warnings.push(`${a.id}: can start, ${a.waits_on} is done`);
	}
	if (d.statusIds) {
		const shown = new Set(d.statusIds), at = 'src/content/status.yaml:';
		if (shown.size < d.statusIds.length) errors.push(`${at} an action is listed twice`);
		for (const a of d.actions) if (a.state !== 'done' && !shown.has(a.id)) errors.push(`${at} ${a.id} is not done and not on the status page (${a.title})`);
		for (const id of shown) if (!A.has(id)) errors.push(`${at} ${id} does not exist`); else if (A.get(id).state === 'done') errors.push(`${at} ${id} is done, take it off the page`);
	}
	const covered = new Set(d.actions.flatMap((a) => a.sources ?? []));
	for (const i of d.issues) if (i.status === 'open' && !covered.has(i.id)) errors.push(`${i.id} is open and has no action (${i.title})`);
	for (const f of d.findings) if (!f.settled && !covered.has(f.id)) errors.push(`${f.id} has no action (${f.title})`);
	for (const i of d.issues) {
		const mine = d.actions.filter((a) => a.sources?.includes(i.id));
		if (i.status === 'open' && mine.length && mine.every((a) => a.state === 'done')) warnings.push(`${i.id} is open but all its actions are done`);
	}
	for (const b of d.provisional) if (!d.actions.some((a) => a.route === 'panel' && a.state !== 'done' && a.items?.includes(b))) errors.push(`${b} is provisional and has no open panel action`);
	// A phase that waits for the panel must be ready to run: scripts/run-reassessment.js asks about `items` only
	for (const p of d.panels.filter((x) => x.findings.some((f) => !f.settled))) {
		const at = `reconciliation/${p.phase}/findings.yaml:`;
		if (!p.asks) errors.push(`${at} no phase_asks`);
		for (const b of d.provisional) if (b.startsWith(p.phase.replace('phase', 'bom') + '-') && !p.items.includes(b)) errors.push(`${at} provisional ${b} is not in items, so the panel is never asked about it`);
		for (const f of p.findings) for (const b of f.items) if (b !== 'phase' && !p.items.includes(b)) errors.push(`${at} ${f.id} names ${b}, which is not in items`);
	}
	for (const c of d.criticalPath) {
		const q = Q.get(c.id);
		if (!q) errors.push(`critical-path.ts: ${c.id} has no question file`);
		else if (q.status !== c.status) errors.push(`${c.id}: critical-path.ts says ${c.status}, the question says ${q.status}`);
	}
	const list = d.roadmapText.split('## All open questions by group')[1] ?? '', listed = new Set([...list.matchAll(/^- (rq-[\w]+-\d+)/gm)].map((m) => m[1]));
	for (const q of d.questions) {
		if (q.status !== 'answered' && !listed.has(q.id)) errors.push(`${q.id} is ${q.status} but not in ${d.roadmap}`);
		if (q.status === 'answered' && listed.has(q.id)) errors.push(`${q.id} is answered but still in ${d.roadmap}`);
		if (q.type === 'programme-trade' && !(/^## Proposed bet/m.test(q.body) && /^## Revisit when/m.test(q.body))) errors.push(`${q.id}: a programme trade needs "Proposed bet" and "Revisit when"`);
	}
	return { errors, warnings };
}

const count = (xs, f) => xs.reduce((m, x) => ({ ...m, [f(x)]: (m[f(x)] ?? 0) + 1 }), {});
export function overview(d) {
	return {
		questions: count(d.questions, (q) => q.status), issues: count(d.issues, (i) => i.status), actions: count(d.actions, (a) => a.state), provisional: d.provisional,
		ready: d.actions.filter((a) => a.state === 'doing' || a.state === 'todo').map((a) => ({ id: a.id, state: a.state, route: a.route, title: a.title, next: a.next })),
		waiting: d.actions.filter((a) => a.state === 'waiting').map((a) => ({ id: a.id, on: a.waits_on, title: a.title }))
	};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const d = load(), r = audit(d), o = overview(d), has = (f) => process.argv.includes(f);
	if (has('--json')) console.log(JSON.stringify({ ...o, ...r }, null, 1));
	else {
		if (!has('--check')) {
			const line = (m) => Object.entries(m).map(([k, v]) => `${v} ${k}`).join(', ') || 'none';
			console.log(`Questions  ${line(o.questions)}\nIssues     ${line(o.issues)}\nActions    ${line(o.actions)}\nProvisional ${o.provisional.join(', ') || 'none'}`);
			if (o.ready.length) console.log('\nCan be worked on now'); for (const a of o.ready) console.log(`  ${a.id} ${a.state.padEnd(5)} ${a.route.padEnd(10)} ${a.title}\n        next: ${a.next}`);
			if (o.waiting.length) console.log('\nWaiting'); for (const a of o.waiting) console.log(`  ${a.id} on ${a.on}: ${a.title}`);
			for (const w of r.warnings) console.log(`warning  ${w}`);
		}
		for (const e of r.errors) console.log(`ERROR    ${e}`);
		console.log(r.errors.length ? `\n${r.errors.length} errors` : '\nconsistent');
	}
	process.exit(r.errors.length && !has('--json') ? 1 : 0);
}
