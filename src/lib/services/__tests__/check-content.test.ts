import { describe, expect, it } from 'vitest';
import { audit, load, resolves } from '../../../../scripts/check-content.js';

const d = load();
const errorsWith = (change: object) => audit({ ...d, ...change }).errors;

describe('content check', () => {
	it('finds posts, questions, BOM items and roles', () => {
		expect(d.posts.length).toBeGreaterThan(70);
		expect(d.questions.length).toBeGreaterThan(180);
		expect(Object.keys(d.bom).length).toBeGreaterThan(40);
		expect(d.agents.length).toBeGreaterThanOrEqual(8);
	});
	it('links, references, frontmatter, agents and skills are sound', () => {
		expect(audit(d).errors).toEqual([]);
	});
	it('knows which addresses exist', () => {
		for (const p of ['/', '/plan/phase-0', '/questions/earth-power-route#x', '/plan/phase-2/bom/power-relay-stations']) expect(resolves(p, d), p).toBe(true);
		for (const p of ['/nowhere', '/blog/no-such-post', '/plan/phase-9', '/plan/phase-2/bom/service-depots']) expect(resolves(p, d), p).toBe(false);
	});
	it('reports a dead link, a double slug, an unknown question and an unknown skill', () => {
		expect(errorsWith({ linked: [{ file: 'x.md', text: '[a](/blog/no-such-post)' }] })).toHaveLength(1);
		expect(errorsWith({ posts: [...d.posts, d.posts[0]] })).toHaveLength(1);
		const q = d.questions[0];
		expect(errorsWith({ questions: [...d.questions.slice(1), { ...q, meta: { ...q.meta, relatedResearchQuestions: ['rq-9-99'] } }] }).some((e: string) => e.includes('rq-9-99'))).toBe(true);
		expect(errorsWith({ agents: [{ file: '.claude/agents/a.md', text: '', meta: { name: 'a', description: 'b', skills: ['c'] } }] })).toHaveLength(1);
	});
	it('warns about claims of outside review, not in records or corrected posts', () => {
		const w = (file: string, text: string) => audit({ ...d, linked: [{ file, text }] }).warnings.length;
		expect(w('a.md', 'a peer-reviewed paper')).toBe(1);
		expect(w('a.md', '> **Correction, today.** no\n\na peer-reviewed paper')).toBe(0);
		expect(w('static/content/bom-specs/p/i/gpt.md', 'a non-profit')).toBe(0);
	});
});
