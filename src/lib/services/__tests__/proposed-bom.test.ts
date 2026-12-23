import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { PHASES } from '../content';
import { PROPOSED_BOM, PROPOSED_ITEMS } from '../proposed-bom';
import { getAllBOMItemsForPhase, getBOMItemBySlug } from '../bom';

describe('proposed BOM items', () => {
	it('stay out of the agreed BOM and its totals', () => {
		for (const p of PHASES.filter((x) => x.id === 'phase-1' || x.id === 'phase-2')) {
			expect(p.proposedBom).toBe(PROPOSED_BOM[p.id]);
			expect(p.bom.some((b) => b.proposed)).toBe(false);
			expect(p.bom.reduce((s, b) => s + b.totalCost, 0)).toBe(p.totalCost);
			for (const b of p.proposedBom!) expect(getAllBOMItemsForPhase(p.id).some((i) => i.bomId === b.id)).toBe(false);
		}
	});
	it('are marked, priced as low confidence, and have a proposal document', () => {
		for (const [phase, items] of Object.entries(PROPOSED_BOM))
			for (const b of items) {
				expect(b.proposed).toBe(true);
				expect(b.costConfidence).toBe('low');
				expect(b.costMin! < b.totalCost && b.totalCost < b.costMax!).toBe(true);
				expect(b.quantity * b.unitCost).toBe(b.totalCost);
				expect(existsSync(`static/content/bom-specs/${phase}/${b.slug}/proposal.md`), b.slug).toBe(true);
				expect(getBOMItemBySlug(b.slug)?.proposed).toBe(true);
			}
		expect(new Set(PROPOSED_ITEMS.map((b) => b.id)).size).toBe(PROPOSED_ITEMS.length);
	});
});
