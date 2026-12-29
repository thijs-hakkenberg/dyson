/**
 * Simulation sandboxes: run the project's own Monte Carlo modules against a
 * BOM item's divergent positions, one series per model, inside the explorer.
 * Model values come from the item's consensus/divergent views; the full
 * interactive simulators remain at /questions/<slug>/simulator.
 */

import {
	DEFAULT_RADIATION_CONFIG,
	runRadiationDegradationMonteCarlo,
	type PVTechnology
} from '$lib/services/simulation/radiation-degradation';
import { DEFAULT_GROWTH_CONFIG, runGrowth } from '$lib/services/simulation/self-replication';
import { DEFAULT_SHKADOV_CONFIG, runShkadovTradeSweep } from '$lib/services/simulation/shkadov-mirror';
import type { ModelName } from '$lib/types/divergent-views';

export interface Series {
	label: string;
	model?: ModelName;
	points: [number, number][];
	/** Optional lower/upper band */
	band?: [number, number, number][];
}

export interface SandboxResult {
	series: Series[];
	xLabel: string;
	yLabel: string;
	logY?: boolean;
	/** Vertical markers (x, label, model) */
	markers?: { x: number; label: string; model?: ModelName }[];
	/** Short key results per series */
	facts: { label: string; model?: ModelName; text: string }[];
}

export interface SandboxParam {
	id: string;
	label: string;
	options: { value: string; label: string }[];
}

export interface Sandbox {
	id: string;
	title: string;
	question: string;
	bomIds: string[];
	simulatorHref: string;
	params: SandboxParam[];
	defaults: Record<string, string>;
	run: (p: Record<string, string>) => Promise<SandboxResult>;
	source: string;
}

const PV_OPTIONS: { value: PVTechnology; label: string }[] = [
	{ value: 'cdte', label: 'CdTe thin film' },
	{ value: 'perovskite', label: 'Perovskite' },
	{ value: 'iii-v', label: 'III-V multi-junction' },
	{ value: 'hybrid', label: 'Hybrid tandem' }
];

/** Orbital distance proposed by each model for swarm collectors. */
const COLLECTOR_ORBITS: { model: ModelName; au: number }[] = [
	{ model: 'Gemini', au: 0.3 },
	{ model: 'Claude', au: 0.5 },
	{ model: 'GPT', au: 1.0 }
];

export const SANDBOXES: Sandbox[] = [
	{
		id: 'radiation',
		title: 'Radiation degradation by orbit',
		question: 'How fast do thin-film collectors lose power at each model’s proposed orbit?',
		bomIds: ['bom-1-1', 'bom-1-2', 'bom-2-1'],
		simulatorHref: '/questions/thin-film-pv-radiation-degradation',
		params: [
			{ id: 'pv', label: 'PV technology', options: PV_OPTIONS },
			{
				id: 'shield',
				label: 'Shielding',
				options: [
					{ value: '2', label: '2 g/m²' },
					{ value: '5', label: '5 g/m²' },
					{ value: '20', label: '20 g/m²' }
				]
			}
		],
		defaults: { pv: 'cdte', shield: '5' },
		source: 'radiation-degradation Monte Carlo, 60 runs per orbit, 15-year mission',
		async run(p) {
			const out = await Promise.all(
				COLLECTOR_ORBITS.map(async (o) => {
					const r = await runRadiationDegradationMonteCarlo(
						{
							...DEFAULT_RADIATION_CONFIG,
							orbitalDistance: o.au,
							pvTechnology: p.pv as PVTechnology,
							shieldingMass: Number(p.shield),
							seed: 7
						},
						60
					);
					return { o, r: r.result };
				})
			);
			return {
				xLabel: 'Mission year',
				yLabel: 'Power (W/m²)',
				series: out.map(({ o, r }) => ({
					label: `${o.au} AU`,
					model: o.model,
					points: r.powerCurve.map((pt) => [pt.year, pt.power] as [number, number]),
					band: r.powerCurve.map(
						(pt, i) =>
							[pt.year, pt.power - (r.powerCurveStdDev[i] ?? 0), pt.power + (r.powerCurveStdDev[i] ?? 0)] as [
								number,
								number,
								number
							]
					)
				})),
				facts: out.map(({ o, r }) => ({
					label: `${o.model} · ${o.au} AU`,
					model: o.model,
					text: `EOL efficiency ${r.endOfLifeEfficiency.toFixed(1)}% · half-life ${r.halfLifeYear >= 15 ? '>15' : r.halfLifeYear.toFixed(1)} yr · ${Math.round(r.survivalProbability)}% survive`
				}))
			};
		}
	},
	{
		id: 'replication',
		title: 'Factories that copy themselves',
		question: 'If each model’s copy time were true, how fast would the fleet grow once factories also fail and wear out?',
		bomIds: ['bom-2-3', 'bom-3a-4'],
		simulatorHref: '/questions/self-replication-closure-threshold/simulator',
		params: [
			{
				id: 'share',
				label: 'Time spent on copies',
				options: [
					{ value: '0.3', label: '30% (models)' },
					{ value: '0.6', label: '60%' },
					{ value: '0.9', label: '90% (our bet)' }
				]
			},
			{
				id: 'fail',
				label: 'Factories lost a year',
				options: [
					{ value: '0.02', label: '2%' },
					{ value: '0.05', label: '5%' },
					{ value: '0.1', label: '10%' }
				]
			}
		],
		defaults: { share: '0.9', fail: '0.05' },
		source:
			'growth model, 80 runs. Copy time/share made on site: Claude 18 mo / 94% (P2 nodes), Gemini 14 mo / 96%, GPT 12 mo / 96% (P3a foundries). Our own estimate of the copy time is 19 mo (10–37) at 90%.',
		async run(p) {
			const variants: { model: ModelName; copyMonths: number; madeOnSite: number }[] = [
				{ model: 'Claude', copyMonths: 18, madeOnSite: 0.94 },
				{ model: 'Gemini', copyMonths: 14, madeOnSite: 0.96 },
				{ model: 'GPT', copyMonths: 12, madeOnSite: 0.96 }
			];
			const out = variants.map((v) => ({
				v,
				r: runGrowth({
					...DEFAULT_GROWTH_CONFIG,
					// The output that gives the claimed copy time when all of a factory's time goes into it
					outputPerKg: v.madeOnSite / (v.copyMonths / 12),
					madeOnSite: v.madeOnSite,
					shareOnCopying: Number(p.share),
					failuresPerYear: Number(p.fail),
					runs: 80,
					seed: 11
				})
			}));
			return {
				xLabel: 'Years',
				yLabel: 'Factories',
				logY: true,
				series: out.map(({ v, r }) => ({
					label: `${v.copyMonths} mo · ${Math.round(v.madeOnSite * 100)}%`,
					model: v.model,
					points: r.curve.map((c, i) => [r.years[i], c.middle] as [number, number]),
					band: r.curve.map((c, i) => [r.years[i], c.low, c.high] as [number, number, number])
				})),
				markers: [],
				facts: out.map(({ v, r }) => ({
					label: `${v.model} · ${v.copyMonths} mo per copy`,
					model: v.model,
					text: Number.isFinite(r.yearsToTarget[1])
						? `320 factories in ~${r.yearsToTarget[1].toFixed(0)} yr; ${Math.round(r.missed * 100)}% of runs never get there`
						: `the middle run never reaches 320; ${Math.round(r.missed * 100)}% miss it`
				}))
			};
		}
	},
	{
		id: 'shkadov',
		title: 'Shkadov mirror standoff',
		question: 'What does each proposed standoff distance mean for thrust, temperature and mass?',
		bomIds: ['bom-3b-1'],
		simulatorHref: '/questions/shkadov-standoff-distance-optimization/simulator',
		params: [
			{
				id: 'density',
				label: 'Areal density',
				options: [
					{ value: '0.5', label: '0.5 g/m²' },
					{ value: '1', label: '1 g/m²' },
					{ value: '5', label: '5 g/m²' }
				]
			},
			{
				id: 'cover',
				label: 'Sky coverage',
				options: [
					{ value: '0.067', label: '6.7% (Claude α 60°)' },
					{ value: '0.12', label: '12% (Gemini)' },
					{ value: '0.25', label: '25%' }
				]
			}
		],
		defaults: { density: '1', cover: '0.067' },
		source: 'shkadov-mirror trade sweep 0.1–2 AU; standoffs: Claude/Gemini 0.1 AU, GPT 1.0 AU',
		async run(p) {
			const r = await runShkadovTradeSweep({
				...DEFAULT_SHKADOV_CONFIG,
				arealDensity: Number(p.density),
				coverageFraction: Number(p.cover)
			});
			const pts = r.tradePoints;
			const at = (au: number) => pts.reduce((a, b) => (Math.abs(b.distance - au) < Math.abs(a.distance - au) ? b : a));
			const near = at(0.1);
			const far = at(1.0);
			return {
				xLabel: 'Standoff (AU)',
				yLabel: 'Mirror mass (kg) — thrust is the same at every standoff for a fixed sky coverage',
				logY: true,
				series: [
					{ label: 'Mirror mass', points: pts.map((t) => [t.distance, t.mirrorMass] as [number, number]) },
					{
						label: 'Thermally feasible',
						points: pts.filter((t) => t.isThermallyFeasible).map((t) => [t.distance, t.mirrorMass] as [number, number])
					}
				],
				markers: [
					{ x: 0.1, label: 'Claude · Gemini', model: 'Claude' },
					{ x: 1.0, label: 'GPT', model: 'GPT' }
				],
				facts: [
					{
						label: '0.1 AU (Claude, Gemini)',
						model: 'Claude',
						text: `${near.thrust.toExponential(1)} N · ${Math.round(near.equilibriumTemp)} K · mass ${near.mirrorMass.toExponential(1)} kg · ${near.isThermallyFeasible ? 'feasible' : 'too hot'}`
					},
					{
						label: '1.0 AU (GPT)',
						model: 'GPT',
						text: `${far.thrust.toExponential(1)} N · ${Math.round(far.equilibriumTemp)} K · mass ${far.mirrorMass.toExponential(1)} kg`
					},
					{ label: 'Sweep optimum', text: `${r.optimalDistance.toFixed(2)} AU · ${r.analysis.materialRecommendation}` }
				]
			};
		}
	}
];

export function sandboxesFor(bomId: string): Sandbox[] {
	return SANDBOXES.filter((s) => s.bomIds.includes(bomId));
}
