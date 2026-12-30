/**
 * Factories that copy themselves: how fast does a fleet grow? (rq-3a-2, rq-2-34)
 *
 * Follows publications/scripts/factory_fleet_model.py in the dyson-research repository, without collectors and launch limits.
 * Added here: the months between finished parts and a working machine (A-070), and loss of quality from copy to copy.
 * The simulator of February 2026 took the copy time as an input and let factories neither fail nor wear out (A-015).
 */
import { SeededRandom, percentile } from '$lib/services/simulation-core';

/** Weight of one factory, tonnes (consensus, bom-2-3) */
export const FACTORY_TONNES = 2400;
const HORIZON_YEARS = 150;
const STEP = 0.25;

export interface GrowthConfig {
	/** Machinery one factory makes a year, kg per kg of itself. No machine has shown a value. */
	outputPerKg: number;
	/** Share of factory time spent on copies and spares (0-1) */
	shareOnCopying: number;
	/** Share of a factory's mass made on site (0-1) */
	madeOnSite: number;
	/** Months between finished parts and a machine at work */
	startUpMonths: number;
	factoryLifeYears: number;
	/** Factories lost to faults a year, share of the fleet */
	failuresPerYear: number;
	/** Spare parts a year, share of factory mass */
	sparesPerYear: number;
	/** Quality lost in each copy, share of what the parent had */
	lossPerCopy: number;
	/** Share of all faults found and repaired in each copy */
	faultsRepaired: number;
	/** true: a copy works only when it is finished. false: each new machine works at once. */
	wholeCopies: boolean;
	startFactories: number;
	targetFactories: number;
	runs: number;
	seed: number;
}

export const DEFAULT_GROWTH_CONFIG: GrowthConfig = {
	outputPerKg: 0.66,
	shareOnCopying: 0.9,
	madeOnSite: 0.94,
	startUpMonths: 7,
	factoryLifeYears: 20,
	failuresPerYear: 0.05,
	sparesPerYear: 0.06,
	lossPerCopy: 0.02,
	faultsRepaired: 0.5,
	wholeCopies: true,
	startFactories: 5,
	targetFactories: 320,
	runs: 400,
	seed: 3
};

/** Quality after a number of copies, each inspected before it starts work. 1 = like the first factory. */
export function qualityAfter(copies: number, lossPerCopy: number, faultsRepaired: number): number {
	let q = 1;
	for (let left = copies; left > 0; left--) {
		const next = 1 - (1 - q * (1 - lossPerCopy)) * (1 - faultsRepaired);
		q += (next - q) * Math.min(left, 1);
	}
	return q;
}

/** Years one factory needs to make the local part of a copy, with all its time */
export const buildYears = (c: GrowthConfig, quality = 1) => c.madeOnSite / (c.outputPerKg * quality);

/** Copies per factory a year, before losses. With a delay L the rate g solves g·exp(g·L) = rate without it. */
function grossRate(c: GrowthConfig, quality = 1): number {
	const build = buildYears(c, quality);
	const free = c.shareOnCopying - Math.min(c.sparesPerYear * build, 1);
	if (free <= 0) return 0;
	const delay = c.startUpMonths / 12;
	if (c.wholeCopies) return Math.LN2 / (build / free + delay);
	const rate = free / build;
	let low = 0, high = rate;
	for (let i = 0; i < 50; i++) {
		const g = (low + high) / 2;
		if (g * Math.exp(g * delay) < rate) low = g;
		else high = g;
	}
	return low;
}

const lossRate = (c: GrowthConfig) => c.failuresPerYear + 1 / c.factoryLifeYears;

/** Years in which the fleet doubles at the start, after failures, wear and spares. Infinity: it never does. */
export function doublingYears(c: GrowthConfig): number {
	const net = grossRate(c) - lossRate(c);
	return net > 0 ? Math.LN2 / net : Infinity;
}

export interface GrowthRun {
	/** Factories at each step of STEP years */
	factories: number[];
	/** Years until the target stands; Infinity if not within the horizon */
	yearsToTarget: number;
	doublingYears: number;
	/** Tonnes from Earth until the target stands (or until the horizon) */
	importedTonnes: number;
}

export function simulateGrowth(c: GrowthConfig): GrowthRun {
	const factories = [c.startFactories];
	const lost = lossRate(c), fromEarth = FACTORY_TONNES * (1 - c.madeOnSite);
	let n = c.startFactories, most = n, imported = 0, yearsToTarget = Infinity;
	for (let i = 1; i <= HORIZON_YEARS / STEP; i++) {
		const quality = qualityAfter(Math.log2(most / c.startFactories), c.lossPerCopy, c.faultsRepaired);
		const wanted = Math.max(c.targetFactories - n, 0) / STEP + lost * n;
		const built = Math.min(wanted, grossRate(c, quality) * n);
		if (yearsToTarget === Infinity) imported += STEP * (built + n * c.sparesPerYear) * fromEarth;
		n += STEP * (built - lost * n);
		most = Math.max(most, n);
		factories.push(n);
		if (n >= 0.99 * c.targetFactories && yearsToTarget === Infinity) yearsToTarget = i * STEP;
	}
	return { factories, yearsToTarget, doublingYears: doublingYears(c), importedTonnes: imported };
}

function triangular(rng: SeededRandom, low: number, mode: number, high: number): number {
	const u = rng.next(), cut = (mode - low) / (high - low);
	return u < cut ? low + Math.sqrt(u * (high - low) * (mode - low)) : high - Math.sqrt((1 - u) * (high - low) * (high - mode));
}

/** One draw around the chosen values. The widths are those of the research model. */
export function draw(c: GrowthConfig, rng: SeededRandom): GrowthConfig {
	return {
		...c,
		outputPerKg: c.outputPerKg * Math.exp(0.51 * rng.nextGaussian(0, 1)), // P10-P90 0.34-1.25 around 0.66
		madeOnSite: 1 - (1 - c.madeOnSite) * triangular(rng, 1 / 3, 1, 5 / 3),
		startUpMonths: c.startUpMonths * triangular(rng, 3 / 7, 1, 12 / 7),
		factoryLifeYears: c.factoryLifeYears * triangular(rng, 0.75, 1, 1.25),
		failuresPerYear: c.failuresPerYear * triangular(rng, 0.4, 1, 2),
		sparesPerYear: c.sparesPerYear * triangular(rng, 0.5, 1, 2.5)
	};
}

/** Low, middle and high value: P10, P50, P90. Infinity stands for "never". */
export type Spread = [number, number, number];

export interface GrowthResult {
	config: GrowthConfig;
	years: number[];
	curve: { low: number; middle: number; high: number }[];
	yearsToTarget: Spread;
	doublingYears: Spread;
	importedTonnes: Spread;
	/** Share of runs that miss the target within the horizon */
	missed: number;
	/** Share of runs in which losses outpace copying from the start */
	neverDoubles: number;
}

/** Percentiles by rank, so that Infinity never enters an average */
export function spread(values: number[]): Spread {
	const s = [...values].sort((a, b) => a - b);
	return [0.1, 0.5, 0.9].map((q) => s[Math.min(s.length - 1, Math.floor(q * s.length))]) as Spread;
}

export function runGrowth(config: GrowthConfig): GrowthResult {
	const rng = new SeededRandom(config.seed);
	const runs = Array.from({ length: config.runs }, () => simulateGrowth(draw(config, rng)));
	const yearsToTarget = spread(runs.map((r) => r.yearsToTarget));
	// Show the time that matters: until the slow end of the runs is there, at most the horizon
	const shown = Math.min(HORIZON_YEARS, Math.max(10, Math.ceil(Number.isFinite(yearsToTarget[2]) ? yearsToTarget[2] * 1.1 : Number.isFinite(yearsToTarget[1]) ? yearsToTarget[1] * 2 : 60)));
	const steps = Array.from({ length: Math.floor(shown / STEP) + 1 }, (_, i) => i);
	return {
		config,
		years: steps.map((i) => i * STEP),
		curve: steps.map((i) => {
			const at = runs.map((r) => r.factories[i]);
			return { low: percentile(at, 10), middle: percentile(at, 50), high: percentile(at, 90) };
		}),
		yearsToTarget,
		doublingYears: spread(runs.map((r) => r.doublingYears)),
		importedTonnes: spread(runs.map((r) => r.importedTonnes)),
		missed: runs.filter((r) => r.yearsToTarget === Infinity).length / runs.length,
		neverDoubles: runs.filter((r) => r.doublingYears === Infinity).length / runs.length
	};
}
