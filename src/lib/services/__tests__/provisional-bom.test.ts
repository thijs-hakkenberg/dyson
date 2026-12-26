import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { PHASES } from '../content';
import { PROVISIONAL_BOM, PROVISIONAL_ITEMS } from '../provisional-bom';
import { getAllBOMItemsForPhase, getBOMItemBySlug, phaseOfItem } from '../bom';

describe('provisional BOM items', () => {
	it('are in the phase BOM and its total', () => {
		for (const p of PHASES.filter((x) => x.id in PROVISIONAL_BOM)) {
			expect(p.bom.filter((b) => b.provisional)).toEqual(PROVISIONAL_BOM[p.id]);
			expect(p.bom.reduce((s, b) => s + b.totalCost, 0)).toBe(p.totalCost);
			for (const b of PROVISIONAL_BOM[p.id]) expect(getAllBOMItemsForPhase(p.id).some((i) => i.bomId === b.id)).toBe(true);
		}
	});
	it('every phase total is the sum of its items', () => {
		for (const p of PHASES.filter((x) => ['phase-1', 'phase-2'].includes(x.id))) expect(p.bom.reduce((s, b) => s + b.totalCost, 0)).toBe(p.totalCost);
		expect(PHASES.find((p) => p.id === 'phase-1')!.totalCost).toBe(150e9);
	});
	it('lunar supply is in Phase 2, with its documents, and links follow it', () => {
		for (const slug of ['mass-drivers', 'lunar-feedstock-plant', 'cargo-catcher']) {
			expect(phaseOfItem(slug)).toBe('phase-2');
			expect(PHASES.find((p) => p.id === 'phase-2')!.bom.some((b) => b.slug === slug)).toBe(true);
			expect(existsSync(`static/content/bom-specs/phase-2/${slug}`)).toBe(true);
			expect(readFileSync('static/_redirects', 'utf8')).toContain(`/plan/phase-1/bom/${slug} /plan/phase-2/bom/${slug} 301`);
		}
	});
	it('are marked, priced as low confidence, and have a proposal document', () => {
		for (const [phase, items] of Object.entries(PROVISIONAL_BOM))
			for (const b of items) {
				expect(b.provisional).toBe(true);
				expect(b.costConfidence).toBe('low');
				expect(b.costMin! < b.totalCost && b.totalCost < b.costMax!).toBe(true);
				expect(b.quantity * b.unitCost).toBe(b.totalCost);
				expect(existsSync(`static/content/bom-specs/${phase}/${b.slug}/proposal.md`), b.slug).toBe(true);
				expect(getBOMItemBySlug(b.slug)?.provisional).toBe(true);
			}
		expect(new Set(PROVISIONAL_ITEMS.map((b) => b.id)).size).toBe(PROVISIONAL_ITEMS.length);
	});
});
