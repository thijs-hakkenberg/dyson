<script lang="ts">
	import type { GrowthResult } from '$lib/services/simulation/self-replication';

	let { result }: { result: GrowthResult } = $props();

	const W = 640, H = 360, LEFT = 56, RIGHT = 16, TOP = 16, BOTTOM = 44;
	const lastYear = $derived(result.years.at(-1) ?? 1);
	const top = $derived(Math.max(result.config.targetFactories, result.config.startFactories) * 1.4);
	const x = (year: number) => LEFT + (year / lastYear) * (W - LEFT - RIGHT);
	const y = (n: number) => H - BOTTOM - (Math.log10(Math.max(n, 1)) / Math.log10(top)) * (H - TOP - BOTTOM);
	const line = (key: 'low' | 'middle' | 'high') => result.curve.map((p, i) => `${x(result.years[i])},${y(p[key])}`);
	const band = $derived(`M${[...line('high'), ...line('low').reverse()].join('L')}Z`);
	const middle = $derived(`M${line('middle').join('L')}`);
	const yTicks = $derived([1, 10, 100, 1000, 10000].filter((t) => t <= top));
	const step = $derived([1, 2, 5, 10, 20, 50].find((s) => lastYear / s <= 8) ?? 50);
	const xTicks = $derived(Array.from({ length: Math.floor(lastYear / step) + 1 }, (_, i) => i * step));
</script>

<svg viewBox="0 0 {W} {H}" class="w-full" role="img" aria-label="Number of factories over time: middle run and the range that holds 80% of the runs">
	{#each yTicks as t (t)}
		<line x1={LEFT} x2={W - RIGHT} y1={y(t)} y2={y(t)} stroke="currentColor" class="text-space-600" />
		<text x={LEFT - 8} y={y(t) + 4} text-anchor="end" class="fill-star-faint text-xs">{t.toLocaleString('en-US')}</text>
	{/each}
	{#each xTicks as t (t)}
		<text x={x(t)} y={H - BOTTOM + 18} text-anchor="middle" class="fill-star-faint text-xs">{t}</text>
	{/each}
	<text x={(LEFT + W - RIGHT) / 2} y={H - 6} text-anchor="middle" class="fill-star-dim text-xs">Years</text>
	<path d={band} class="fill-cosmic-cyan/20" />
	<path d={middle} fill="none" stroke-width="2.5" class="stroke-cosmic-cyan" />
	<line x1={LEFT} x2={W - RIGHT} y1={y(result.config.targetFactories)} y2={y(result.config.targetFactories)} stroke-dasharray="5 4" class="stroke-sun-gold" />
	<text x={LEFT + 6} y={y(result.config.targetFactories) - 6} class="fill-sun-gold text-xs">target {result.config.targetFactories.toLocaleString('en-US')}</text>
</svg>
<p class="text-xs text-star-faint mt-2">Factories at work. Line: middle run. Band: 80% of the runs. The vertical scale grows tenfold per line.</p>
