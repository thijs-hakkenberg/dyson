import { describe, expect, it } from 'vitest';
import { DEFAULT_GROWTH_CONFIG as D, buildYears, doublingYears, qualityAfter, runGrowth, simulateGrowth } from '..';

/** The research model has no start-up time and no copying errors in its headline case */
const research = { ...D, startUpMonths: 0, lossPerCopy: 0, runs: 2000 };

describe('growth of a fleet of factories', () => {
	it('matches the hand calculation for one copy', () => {
		// 0.94 / 0.66 = 1.42 years with all time, 19 months at 90%, 57 at 30%
		expect((buildYears(D) / 0.9) * 12).toBeCloseTo(19, 0);
		expect((buildYears(D) / 0.3) * 12).toBeCloseTo(57, 0);
	});

	it('reproduces the doubling time of the research model: 30 months (13-134), never in 3% of draws', () => {
		const r = runGrowth(research), months = r.doublingYears.map((y) => y * 12);
		expect(months[0]).toBeGreaterThan(11);
		expect(months[0]).toBeLessThan(15);
		expect(months[1]).toBeGreaterThan(26);
		expect(months[1]).toBeLessThan(34);
		expect(months[2]).toBeGreaterThan(80);
		expect(r.neverDoubles).toBeGreaterThan(0.01);
		expect(r.neverDoubles).toBeLessThan(0.08);
	});

	it('hardly doubles at 30% of the time, as in the research model: never in 57% of draws', () => {
		const never = runGrowth({ ...research, shareOnCopying: 0.3 }).neverDoubles;
		expect(never).toBeGreaterThan(0.47);
		expect(never).toBeLessThan(0.67);
	});

	it('reproduces the table of copying errors', () => {
		expect(qualityAfter(9, 0.02, 0)).toBeCloseTo(0.83, 2);
		expect(qualityAfter(25, 0.05, 0)).toBeCloseTo(0.28, 2);
		expect(qualityAfter(200, 0.05, 0.49)).toBeCloseTo(0.95, 2);
	});

	it('gives the closed form for growth without a target in the way', () => {
		const c = { ...research, targetFactories: 1e9 }, r = simulateGrowth(c);
		expect(r.factories[4 * 4] / r.factories[0]).toBeCloseTo(Math.pow(2, 4 / doublingYears(c)), 0);
	});

	it('is slower with failures, wear, start-up time and whole copies', () => {
		const base = doublingYears(D);
		expect(doublingYears({ ...D, failuresPerYear: 0.1 })).toBeGreaterThan(base);
		expect(doublingYears({ ...D, factoryLifeYears: 10 })).toBeGreaterThan(base);
		expect(doublingYears({ ...D, startUpMonths: 12 })).toBeGreaterThan(base);
		expect(doublingYears({ ...D, wholeCopies: false })).toBeLessThan(base);
	});

	it('says never when losses outpace copying, and holds the target once reached', () => {
		const dead = { ...D, outputPerKg: 0.1 };
		expect(doublingYears(dead)).toBe(Infinity);
		expect(simulateGrowth(dead).yearsToTarget).toBe(Infinity);
		const r = simulateGrowth(D);
		expect(Math.max(...r.factories)).toBeLessThanOrEqual(D.targetFactories + 1e-6);
		expect(r.factories.at(-1)!).toBeGreaterThan(0.98 * D.targetFactories);
	});

	it('gives the same result for the same seed', () => {
		expect(runGrowth({ ...D, runs: 50 })).toEqual(runGrowth({ ...D, runs: 50 }));
	});
});
