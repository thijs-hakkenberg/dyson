/**
 * Seeded Random Number Generator
 *
 * Provides deterministic random number generation for reproducible simulations.
 * Uses a linear congruential generator (LCG) algorithm.
 */

/**
 * Spread a seed over the full 32-bit state (murmur3 finaliser on both halves).
 *
 * Monte Carlo loops seed run i with `seed + i`. Fed raw into the LCG, 100 such seeds gave first draws that all fell
 * in a band 4% wide, so the first input of every run was nearly the same number. Results published before
 * 2026-12-23 predate this fix.
 */
export function hashSeed(seed: number): number {
	const mix = (h: number) => {
		h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
		h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
		return (h ^ (h >>> 16)) >>> 0;
	};
	const whole = Math.floor(Math.abs(seed));
	const low = whole % 4294967296;
	const high = Math.floor(whole / 4294967296);
	return mix((mix(low + 0x9e3779b9) ^ high) >>> 0);
}

export class SeededRandom {
	private state: number;
	private readonly initialSeed: number;

	constructor(seed: number = Date.now()) {
		this.initialSeed = seed;
		this.state = hashSeed(seed);
	}

	/**
	 * Generate next random number in [0, 1)
	 * Uses linear congruential generator
	 */
	next(): number {
		this.state = (this.state * 1664525 + 1013904223) % 4294967296;
		return this.state / 4294967296;
	}

	/**
	 * Generate normally distributed random number using Box-Muller transform
	 */
	nextGaussian(mean: number, stdDev: number): number {
		const u1 = this.next();
		const u2 = this.next();
		const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
		return z0 * stdDev + mean;
	}

	/**
	 * Generate random number in range [min, max)
	 */
	nextRange(min: number, max: number): number {
		return min + this.next() * (max - min);
	}

	/**
	 * Generate random integer in range [min, max)
	 */
	nextInt(min: number, max: number): number {
		return Math.floor(this.nextRange(min, max));
	}

	/**
	 * Generate boolean with given probability of true
	 */
	nextBoolean(probability: number = 0.5): boolean {
		return this.next() < probability;
	}

	/**
	 * Generate exponentially distributed random number
	 * Used for modeling time between events
	 */
	nextExponential(rate: number): number {
		return -Math.log(1 - this.next()) / rate;
	}

	/**
	 * Get the initial seed used to create this generator
	 */
	getSeed(): number {
		return this.initialSeed;
	}
}
