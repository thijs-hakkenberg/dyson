import { describe, expect, it } from 'vitest';
import { audit, load } from '../../../../scripts/pm-status.js';
import { hasResearch } from '../../../../scripts/lib/research.js';

// The register is in the dyson-research repository; skipped without a checkout
const d = hasResearch() ? load() : ({ actions: [], findings: [] } as unknown as ReturnType<typeof load>);
const base = { id: 'A-900', title: 'x', sources: ['CI-01'], route: 'edit', state: 'todo', next: 'y', updated: '2026-12-23' };
const errorsWith = (extra: object, change: object = {}) =>
	audit({ ...d, statusIds: null, actions: [...d.actions, { ...base, ...extra }], ...change }, new Date('2026-12-24')).errors.filter((e: string) => e.includes('A-900'));

describe.skipIf(!hasResearch())('project status audit', () => {
	it('finds the sources it needs', () => {
		expect(d.questions.length).toBeGreaterThan(180);
		expect(d.issues.length).toBeGreaterThan(40);
		expect(d.criticalPath.length).toBeGreaterThan(80);
		expect(d.findings.some((f: { settled: boolean }) => !f.settled)).toBe(true);
	});
	it('register, questions, critical path and roadmap agree', () => {
		expect(audit(d).errors).toEqual([]);
	});
	it('accepts a sound action and rejects unsound ones', () => {
		expect(errorsWith({})).toEqual([]);
		expect(errorsWith({ state: 'done' })).toHaveLength(1);
		expect(errorsWith({ state: 'done', evidence: ['no/such/file'] })).toHaveLength(1);
		expect(errorsWith({ state: 'waiting' })).toHaveLength(1);
		expect(errorsWith({ route: 'simulation' })).toHaveLength(1);
		expect(errorsWith({ sources: ['CI-999'] })).toHaveLength(1);
		expect(errorsWith({ next: undefined })).toHaveLength(1);
	});
	it('reports a findings file the panel cannot run on', () => {
		const panels = d.panels.map((p: { phase: string }) => (p.phase === 'phase-2' ? { ...p, items: ['bom-2-1'], asks: false } : p));
		const errors = audit({ ...d, panels }).errors.filter((e: string) => e.includes('phase-2/findings.yaml'));
		expect(errors.some((e: string) => e.includes('phase_asks'))).toBe(true);
		expect(errors.some((e: string) => e.includes('bom-2-4'))).toBe(true);
	});
	it('keeps the status page equal to the actions that are not done', () => {
		const about = (change: object) => audit({ ...d, ...change }).errors.filter((e: string) => e.includes('status.yaml'));
		expect(about({})).toEqual([]);
		expect(about({ statusIds: d.statusIds!.slice(1) })).toHaveLength(1);
		expect(about({ statusIds: [...d.statusIds!, 'A-001'] })).toHaveLength(1);
		expect(about({ statusIds: [...d.statusIds!, d.statusIds![0]] })).toHaveLength(1);
	});
	it('reports an open issue without an action', () => {
		expect(audit({ ...d, statusIds: null, actions: [] }).errors.some((e: string) => e.startsWith('CI-42'))).toBe(true);
	});
});
