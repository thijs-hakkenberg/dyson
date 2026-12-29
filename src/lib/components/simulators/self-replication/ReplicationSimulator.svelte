<script lang="ts">
	import { DEFAULT_GROWTH_CONFIG, runGrowth, type GrowthConfig, type GrowthResult, type Spread } from '$lib/services/simulation/self-replication';
	import { trackSimulatorRun } from '$lib/services/mixpanel';
	import GrowthChart from './GrowthChart.svelte';

	type NumberKey = { [K in keyof GrowthConfig]: GrowthConfig[K] extends number ? K : never }[keyof GrowthConfig];
	interface Slider {
		key: NumberKey;
		label: string;
		min: number;
		max: number;
		step: number;
		show: (v: number) => string;
		help: string;
	}
	const percent = (v: number) => `${Math.round(v * 1000) / 10}%`;

	const SLIDERS: Slider[] = [
		{ key: 'outputPerKg', label: 'Machinery made per kg of factory, a year', min: 0.1, max: 2, step: 0.02, show: (v) => `${v.toFixed(2)} kg`, help: 'Decides most. We assume 0.66 (0.34–1.25). No machine has shown any value.' },
		{ key: 'shareOnCopying', label: 'Time spent on copies and spares', min: 0.1, max: 1, step: 0.05, show: percent, help: 'The AI models recommend 30%, our bet needs 90%.' },
		{ key: 'madeOnSite', label: 'Share of a factory made on site', min: 0.8, max: 0.99, step: 0.01, show: percent, help: 'The rest comes from Earth.' },
		{ key: 'startUpMonths', label: 'From finished parts to a working machine', min: 0, max: 24, step: 1, show: (v) => `${v} months`, help: 'About 7 by weight, from a few real plants.' },
		{ key: 'factoryLifeYears', label: 'Life of a factory', min: 5, max: 40, step: 1, show: (v) => `${v} years`, help: 'The AI models say 20 to 25.' },
		{ key: 'failuresPerYear', label: 'Factories lost to faults, a year', min: 0, max: 0.2, step: 0.01, show: percent, help: 'Assumed.' },
		{ key: 'lossPerCopy', label: 'Quality lost in each copy', min: 0, max: 0.1, step: 0.005, show: percent, help: 'No measured value exists.' },
		{ key: 'faultsRepaired', label: 'Faults found and repaired in each copy', min: 0, max: 1, step: 0.05, show: percent, help: 'Finding a third to a half is enough to hold quality.' },
		{ key: 'startFactories', label: 'Factories at the start', min: 1, max: 20, step: 1, show: (v) => `${v}`, help: 'The parts list has 5.' },
		{ key: 'targetFactories', label: 'Target', min: 20, max: 2000, step: 20, show: (v) => v.toLocaleString('en-US'), help: 'The proposed bet is at most 320.' }
	];

	let config = $state<GrowthConfig>({ ...DEFAULT_GROWTH_CONFIG });
	let result = $state<GrowthResult>(runGrowth(DEFAULT_GROWTH_CONFIG));

	const never = (v: number, digits: number) => (Number.isFinite(v) ? v.toFixed(digits) : 'never');
	const range = (s: Spread, factor = 1, digits = 0) => `${never(s[0] * factor, digits)} to ${never(s[2] * factor, digits)}`;

	function update() {
		result = runGrowth($state.snapshot(config));
	}
	function run() {
		update();
		trackSimulatorRun('self-replication-closure-threshold', 'self-replication', { ...config });
	}
	function reset() {
		config = { ...DEFAULT_GROWTH_CONFIG };
		update();
	}
</script>

<div class="space-y-8">
	<header class="text-center max-w-3xl mx-auto">
		<h1 class="text-3xl font-bold text-star-white mb-4">How fast do factories copy themselves?</h1>
		<p class="text-star-dim">
			A fleet of factories makes copies of itself while some fail and all wear out. This shows how long it takes to
			reach a target, and how often it never does.
		</p>
	</header>

	<div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
		<form class="card-glow p-6 space-y-5" onsubmit={(e) => { e.preventDefault(); run(); }}>
			{#each SLIDERS as s (s.key)}
				<div>
					<label for="growth-{s.key}" class="flex justify-between gap-3 text-sm text-star-dim">
						<span>{s.label}</span>
						<span class="text-star-white font-semibold whitespace-nowrap">{s.show(config[s.key])}</span>
					</label>
					<input id="growth-{s.key}" type="range" min={s.min} max={s.max} step={s.step} bind:value={config[s.key]} onchange={update}
						aria-describedby="growth-{s.key}-help" class="w-full h-2 my-2 bg-space-600 rounded-lg appearance-none cursor-pointer accent-cosmic-cyan" />
					<p id="growth-{s.key}-help" class="text-xs text-star-faint">{s.help}</p>
				</div>
			{/each}
			<label class="flex items-start gap-3 text-sm text-star-dim">
				<input type="checkbox" bind:checked={config.wholeCopies} onchange={update} class="mt-1 accent-cosmic-cyan" />
				<span>A copy works only when it is finished. Without the tick each new machine works at once, which is faster.</span>
			</label>
			<div class="flex gap-3">
				<button type="submit" class="btn-primary flex-1">Run again</button>
				<button type="button" class="btn-secondary" onclick={reset}>Reset</button>
			</div>
		</form>

		<div class="lg:col-span-2 space-y-6">
			<div class="card-glow p-6">
				<GrowthChart {result} />
			</div>
			<dl class="grid sm:grid-cols-2 gap-4" aria-live="polite">
				<div class="card-glow p-5">
					<dt class="text-sm text-star-dim">Years to {result.config.targetFactories.toLocaleString('en-US')} factories</dt>
					<dd class="text-2xl font-bold text-cosmic-cyan">{never(result.yearsToTarget[1], 0)}</dd>
					<dd class="text-xs text-star-faint">{range(result.yearsToTarget)} in 80% of runs</dd>
				</div>
				<div class="card-glow p-5">
					<dt class="text-sm text-star-dim">Months for the fleet to double, at the start</dt>
					<dd class="text-2xl font-bold text-star-white">{never(result.doublingYears[1] * 12, 0)}</dd>
					<dd class="text-xs text-star-faint">{range(result.doublingYears, 12)}</dd>
				</div>
				<div class="card-glow p-5">
					<dt class="text-sm text-star-dim">Runs that miss the target within 150 years</dt>
					<dd class="text-2xl font-bold text-star-white">{Math.round(result.missed * 100)}%</dd>
					<dd class="text-xs text-star-faint">in {Math.round(result.neverDoubles * 100)}% losses outpace copying from the start</dd>
				</div>
				<div class="card-glow p-5">
					<dt class="text-sm text-star-dim">Parts from Earth until then, tonnes</dt>
					<dd class="text-2xl font-bold text-star-white">{Math.round(result.importedTonnes[1]).toLocaleString('en-US')}</dd>
					<dd class="text-xs text-star-faint">without the first factories; one factory weighs 2,400 t</dd>
				</div>
			</dl>
		</div>
	</div>

	<section class="card-glow p-6 max-w-4xl mx-auto text-sm text-star-dim space-y-3">
		<h2 class="text-lg font-bold text-star-white">What this is, and what it leaves out</h2>
		<p>
			{result.config.runs} runs vary six of the inputs around your values, with the ranges of our research model. Without start-up
			time and copying errors it gives the same doubling time as that model, 30 months (13 to 134).
			Source: <code>publications/data/factory-fleet</code> in the dyson-research repository.
		</p>
		<p>
			Most ranges are judgement, so read the years as a test of the plan and not as a forecast. Ore supply, limits on launches,
			the collectors that the factories should also make, and a design fault shared by all copies are left out.
		</p>
		<p>
			The simulator that stood here until 29 December 2026 took the copy time as an input, and its factories never failed or wore out.
		</p>
	</section>
</div>
