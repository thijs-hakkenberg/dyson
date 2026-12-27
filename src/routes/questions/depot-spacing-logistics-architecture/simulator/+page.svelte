<script lang="ts">
	import SimulatorReplaced from '$lib/components/simulators/SimulatorReplaced.svelte';
	import { REPLACED_SIMULATORS } from '$lib/services/replaced-simulators';

	let { data } = $props();
</script>

<svelte:head>
	<title>{data.title} - Project Dyson</title>
	<meta name="description" content={data.description} />
</svelte:head>

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
	<!-- Breadcrumb -->
	<nav class="mb-8">
		<ol class="flex items-center gap-2 text-sm flex-wrap">
			<li><a href="/questions" class="text-star-dim hover:text-cosmic-cyan">Questions</a></li>
			<li class="text-star-faint">/</li>
			<li>
				<a href="/questions/{data.questionSlug}" class="text-star-dim hover:text-cosmic-cyan">
					Depot Spacing Logistics Architecture
				</a>
			</li>
			<li class="text-star-faint">/</li>
			<li class="text-star-white">Results</li>
		</ol>
	</nav>

	<!-- Back Link -->
	<div class="mb-8">
		<a
			href="/questions/{data.questionSlug}"
			class="inline-flex items-center gap-2 text-cosmic-cyan hover:underline"
		>
			<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M10 19l-7-7m0 0l7-7m-7 7h18"
				/>
			</svg>
			Back to Research Question
		</a>
	</div>

	<SimulatorReplaced questionSlug={data.questionSlug} result={REPLACED_SIMULATORS.depots} />

	<!-- Context Link -->
	<div class="mt-12 text-center">
		<p class="text-star-dim mb-4">
			These results bear on
			<a href="/questions/{data.questionSlug}" class="text-cosmic-cyan hover:underline">
				RQ-2-7: Optimal depot spacing and logistics architecture
			</a>
		</p>
		<a
			href="/plan/phase-2/bom/maintenance-drones"
			class="text-sm text-star-faint hover:text-cosmic-cyan transition-colors"
		>
			View Maintenance Drones BOM Item
		</a>
	</div>
</div>
