<script lang="ts">
	import SimulatorNotice from '$lib/components/simulators/SimulatorNotice.svelte';
	import DepotSimulator from '$lib/components/simulators/depot-logistics/DepotSimulator.svelte';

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
			<li class="text-star-white">Simulator</li>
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

	<SimulatorNotice questionSlug={data.questionSlug}>
		It spreads depots over a flat disc around the whole Sun, while the swarm is a ring. It therefore asks for hundreds of thousands of depots where tens to hundreds are enough.
	</SimulatorNotice>

	<!-- Simulator -->
	<DepotSimulator />

	<!-- Context Link -->
	<div class="mt-12 text-center">
		<p class="text-star-dim mb-4">
			This simulator was built to investigate research question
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
