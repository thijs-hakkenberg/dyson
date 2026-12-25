import { describe, expect, it } from 'vitest';
import { binomialQuantile, computeTDMAFeasibility } from '../message-passing';

// Reference values: publications/data/paper02-model-check/ in the dyson-research repository, agreed with ns-3 runs
describe('coordination link timing', () => {
	it('leaves room for 16 repeats among 99 members', () => expect(binomialQuantile(99, 0.0909, 0.99)).toBe(16));
	it('fits the design point of 35 kbps and 100 units', () => {
		const f = computeTDMAFeasibility(100, 35, 0.1, 1);
		expect(f.testBPasses).toBe(true);
		expect(f.marginMs).toBeGreaterThan(570);
		expect(f.marginMs).toBeLessThan(620);
	});
	it('does not fit 30 kbps, and needs 32.7 kbps whatever the slider says', () => {
		expect(computeTDMAFeasibility(100, 30, 0.1, 1).testBPasses).toBe(false);
		for (const rate of [24, 30, 35, 50]) expect(computeTDMAFeasibility(100, rate, 0.1, 1).minPhyRateKbps).toBeCloseTo(32.7, 1);
	});
	it('needs about 16 kbps for 50 units and 73 for 200', () => {
		expect(Math.abs(computeTDMAFeasibility(50, 35, 0.1, 1).minPhyRateKbps - 16)).toBeLessThan(1);
		expect(Math.abs(computeTDMAFeasibility(200, 80, 0.1, 1).minPhyRateKbps - 73)).toBeLessThan(3);
	});
});
